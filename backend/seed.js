const mongoose = require('mongoose');

const MONGO_URI = "mongodb+srv://mahe:mahe@cluster0.h0bjhjt.mongodb.net/?appName=Cluster0";

mongoose.connect(MONGO_URI).then(async () => {
    console.log("Connected. Seeding careers, courses, and full colleges...");

    // Models matching server.js schema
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
            type: String,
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

    // Mock Data
    const mockCareers = [
        {
            career_id: "CAR001",
            name: "Software Engineer",
            recommended_courses: [
                { course_id: "CRS001", suitability_percentage: 95 },
                { course_id: "CRS002", suitability_percentage: 88 },
                { course_id: "CRS005", suitability_percentage: 82 }
            ]
        },
        {
            career_id: "CAR002",
            name: "Data Analyst",
            recommended_courses: [
                { course_id: "CRS003", suitability_percentage: 95 },
                { course_id: "CRS004", suitability_percentage: 92 },
                { course_id: "CRS006", suitability_percentage: 88 }
            ]
        },
        {
            career_id: "CAR003",
            name: "Cyber Security Analyst",
            recommended_courses: [
                { course_id: "CRS001", suitability_percentage: 90 },
                { course_id: "CRS004", suitability_percentage: 85 }
            ]
        }
    ];

    const mockCourses = [
        { course_id: "CRS001", name: "BTech Computer Science", duration: "4 years", difficulty: "High", typical_roles: ["Software Engineer", "Systems Architect"] },
        { course_id: "CRS002", name: "BTech Software Engineering", duration: "4 years", difficulty: "High", typical_roles: ["Software Developer", "QA Engineer"] },
        { course_id: "CRS003", name: "BSc Data Science", duration: "3 years", difficulty: "Medium", typical_roles: ["Data Analyst", "Data Scientist"] },
        { course_id: "CRS004", name: "BTech AI & Data Science", duration: "4 years", difficulty: "High", typical_roles: ["Machine Learning Engineer", "Data Analyst"] },
        { course_id: "CRS005", name: "BCA Computer Applications", duration: "3 years", difficulty: "Medium", typical_roles: ["Frontend Developer", "Support Engineer"] },
        { course_id: "CRS006", name: "BSc Statistics", duration: "3 years", difficulty: "High", typical_roles: ["Data Analyst", "Statistician"] }
    ];

    const mockColleges = [
        {
            college_id: "C001",
            name: "College of Engineering Trivandrum",
            district: "Thiruvananthapuram",
            type: "Government",
            naac_grade: "A",
            courses_offered: ["BTech Computer Science", "BTech AI & Data Science"],
            placement_score: 94,
            faculty_score: 95,
            reputation_score: 98,
            fees_per_year: 85000,
            website: "https://www.cet.ac.in",
            phone: "+91-471-2515500",
            address: "Engineering College P.O, Sreekaryam, Thiruvananthapuram, Kerala 695016"
        },
        {
            college_id: "C002",
            name: "Model Engineering College",
            district: "Ernakulam",
            type: "Government",
            naac_grade: "A+",
            courses_offered: ["BTech Computer Science", "BTech Software Engineering"],
            placement_score: 96,
            faculty_score: 92,
            reputation_score: 95,
            fees_per_year: 95000,
            website: "https://www.mec.ac.in",
            phone: "+91-484-2758000",
            address: "Thrikkakara, Kochi, Kerala 682021"
        },
        {
            college_id: "C003",
            name: "Government Engineering College Thrissur",
            district: "Thrissur",
            type: "Government",
            naac_grade: "A",
            courses_offered: ["BTech Computer Science", "BSc Statistics"],
            placement_score: 85,
            faculty_score: 84,
            reputation_score: 90,
            fees_per_year: 75000,
            website: "https://www.gectcr.ac.in",
            phone: "+91-487-2334144",
            address: "Ramavarmapuram, Thrissur, Kerala 680009"
        },
        {
            college_id: "C004",
            name: "Rajagiri School of Engineering & Technology",
            district: "Ernakulam",
            type: "Private",
            naac_grade: "A++",
            courses_offered: ["BTech Computer Science", "BTech AI & Data Science", "BCA Computer Applications"],
            placement_score: 90,
            faculty_score: 88,
            reputation_score: 92,
            fees_per_year: 150000,
            website: "https://www.rajagiritech.ac.in",
            phone: "+91-484-2660999",
            address: "Rajagiri Valley, Kakkanad, Kochi, Kerala 682039"
        },
        {
            college_id: "C005",
            name: "Mar Athanasius College",
            district: "Ernakulam",
            type: "Aided",
            naac_grade: "A+",
            courses_offered: ["BSc Data Science", "BCA Computer Applications"],
            placement_score: 88,
            faculty_score: 85,
            reputation_score: 89,
            fees_per_year: 45000,
            website: "https://www.macollege.in",
            phone: "+91-485-2822378",
            address: "Kothamangalam, Ernakulam, Kerala 686666"
        }
    ];

    await Career.deleteMany({});
    await Career.insertMany(mockCareers);
    console.log("Inserted mock careers.");

    await Course.deleteMany({});
    await Course.insertMany(mockCourses);
    console.log("Inserted mock courses.");

    await College.deleteMany({});
    await College.insertMany(mockColleges);
    console.log("Inserted mock colleges.");

    process.exit(0);
}).catch(console.error);
