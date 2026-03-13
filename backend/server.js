require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const Groq = require("groq-sdk");

const app = express();

app.use(cors());
app.use(express.json());

/* ===============================
   Groq Setup
================================ */

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

/* ===============================
   MongoDB Connection
================================ */

const MONGO_URI =
  "mongodb+srv://mahe:mahe@cluster0.h0bjhjt.mongodb.net/?appName=Cluster0";

mongoose
  .connect(MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.error(err));

/* ===============================
   Models
================================ */

const Career = mongoose.model(
  "Career",
  new mongoose.Schema({
    career_id: String,
    name: String,
    recommended_courses: [{
      course_id: String,
      suitability_percentage: Number
    }]
  })
);

const Course = mongoose.model(
  "Course",
  new mongoose.Schema({
    course_id: String,
    name: String,
    duration: String,
    difficulty: String,
    typical_roles: [String]
  })
);

const College = mongoose.model(
  "College",
  new mongoose.Schema({
    college_id: String,
    name: String,
    district: String,
    type: String, // Government, Private, Aided
    naac_grade: String,
    courses_offered: [String],
    placement_score: Number,
    faculty_score: Number,
    reputation_score: Number,
    fees_per_year: Number,
    website: String,
    phone: String,
    address: String
  })
);

const AnalysisCache = mongoose.model(
  "AnalysisCache",
  new mongoose.Schema({
    college: String,
    course: String,
    analysis_text: String
  })
);

/* ===============================
   SEARCH API (AI Intent Detection)
================================ */

app.post("/api/search", async (req, res) => {
  const { query, district, compare, type } = req.body;

  try {
    /* Handle Compare Colleges array */
    if (compare && compare.length > 0) {
      const colleges = await College.find({
        name: { $in: compare }
      });
      return res.json({ type: "compare", colleges });
    }

    /* Handle Course to College query explicitly */
    if (req.body.courseQuery) {
      let filter = { courses_offered: { $regex: req.body.courseQuery, $options: "i" } };
      if (district) filter.district = district;
      if (type && type !== "All") filter.type = type;

      const colleges = await College.find(filter);

      // Map career_match_score estimation
      const mappedColleges = colleges.map(c => {
        let matchScore = Math.round((c.placement_score * 0.4) + (c.faculty_score * 0.3) + (c.reputation_score * 0.3));
        return { ...c.toObject(), career_match_score: matchScore };
      });

      // Sort by Career Match Percentage descending
      mappedColleges.sort((a, b) => b.career_match_score - a.career_match_score);

      return res.json({
        type: "colleges",
        course: req.body.courseQuery,
        colleges: mappedColleges
      });
    }

    /* 1) Career Detection (Groq) */
    const intentPrompt = `
You are an academic career counselor AI.
Extract the core career the user wants from the following sentence.
Sentence: "${query}"

Rules:
- If the user is asking about a career (e.g., "I want to become a data analyst", "career in cloud engineering", "software engineer"), respond ONLY with the standard career name (e.g., "Data Analyst", "Cloud Engineer", "Software Engineer"). Do NOT use punctuation or extra words.
- If the input is random text, food, or completely unrelated to academics/careers, respond EXACTLY with the word "UNRELATED".

Career Name or UNRELATED:`;

    const completion = await groq.chat.completions.create({
      messages: [{ role: "user", content: intentPrompt }],
      model: "llama-3.1-8b-instant",
      temperature: 0
    });

    const detectedCareer = completion.choices[0].message.content.trim();

    if (detectedCareer === "UNRELATED") {
      return res.json({
        type: "error",
        message: "This query does not appear to be related to academic career guidance."
      });
    }

    /* 2) Career to Course Lookup */
    const career = await Career.findOne({
      name: { $regex: detectedCareer, $options: "i" }
    });

    if (!career) {
      return res.json({
        type: "error",
        message: `Career '${detectedCareer}' recognized, but we don't have course data for it yet.`
      });
    }

    /* 3) Fetch Course Details for the recommended courses */
    const courseIds = career.recommended_courses.map(rc => rc.course_id);
    const courses = await Course.find({ course_id: { $in: courseIds } });

    // Map the suitability percentages into the rich course objects
    const recommendedCourses = courses.map(courseDoc => {
      const match = career.recommended_courses.find(rc => rc.course_id === courseDoc.course_id);
      return {
        ...courseDoc.toObject(),
        suitability_percentage: match ? match.suitability_percentage : 0
      };
    }).sort((a, b) => b.suitability_percentage - a.suitability_percentage);

    return res.json({
      type: "career",
      career: career.name,
      courses: recommendedCourses
    });

  } catch (error) {
    console.error("Search error:", error);
    res.status(500).json({ error: "Search request failed" });
  }
});

/* ===============================
   DEEP ANALYSIS API (Groq)
================================ */

app.post("/api/analysis", async (req, res) => {

  const { college, course } = req.body;

  try {

    /* Check Cache */

    const cached = await AnalysisCache.findOne({
      college,
      course
    });

    if (cached) {

      return res.json({
        college,
        analysis: cached.analysis_text,
        cached: true
      });

    }

    /* Fetch College (case-insensitive) */

    const collegeData = await College.findOne({
      name: { $regex: `^${college}$`, $options: "i" }
    });

    if (!collegeData) {

      return res.status(404).json({
        error: "College not found"
      });

    }

    /* Prompt */

    const prompt = `
Explain why ${collegeData.name} is suitable for studying ${course}.

College Details:
NAAC Grade: ${collegeData.naac_grade}
District: ${collegeData.district}
Placement Score: ${collegeData.placement_score}
Faculty Score: ${collegeData.faculty_score}

Write a short helpful analysis for students choosing a college.
`;

    /* Groq AI */

    const completion = await groq.chat.completions.create({

      messages: [
        {
          role: "user",
          content: prompt
        }
      ],

      model: "llama-3.1-8b-instant"

    });

    const analysis = completion.choices[0].message.content;

    /* Save Cache */

    await AnalysisCache.create({
      college,
      course,
      analysis_text: analysis
    });

    res.json({
      college,
      analysis,
      cached: false
    });

  } catch (error) {

    console.error("Groq error:", error);

    res.status(500).json({
      error: "AI analysis failed"
    });

  }

});

/* ===============================
   HEALTH CHECK
================================ */

app.get("/", (req, res) => {

  res.send("Gyaanika API Running");

});

/* ===============================
   START SERVER
================================ */


const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {

  console.log(`Server running on port ${PORT}`);

});
