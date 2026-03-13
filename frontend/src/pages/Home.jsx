import React, { useState, useEffect } from "react";
import axios from "axios";
import { Search, MapPin, Sparkles, CheckCircle2, X, ArrowRight, BookOpen, Building2, Briefcase, Moon, Sun } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

/* ---------------- API ---------------- */
const API = axios.create({
  baseURL: "",
  headers: { "Content-Type": "application/json" }
});

/* ---------------- MAIN COMPONENT ---------------- */
export default function Home() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Journey States: 'SEARCH' -> 'COURSES' -> 'COLLEGES'
  const [stage, setStage] = useState("SEARCH");

  // Premium UI States
  const [bgIndex, setBgIndex] = useState(0);
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [theme, setTheme] = useState("dark"); // Default to dark for premium feel

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === "dark" ? "light" : "dark");
  };

  const backgrounds = ["/bg1.png", "/bg2.png", "/bg3.png"];
  const quotes = [
    "Education is the most powerful weapon which you can use to change the world. — Nelson Mandela",
    "An investment in knowledge pays the best interest. — Benjamin Franklin",
    "The beautiful thing about learning is that no one can take it away from you. — B.B. King",
    "Education is the passport to the future, for tomorrow belongs to those who prepare for it today. — Malcolm X",
    "The roots of education are bitter, but the fruit is sweet. — Aristotle"
  ];

  useEffect(() => {
    const bgInterval = setInterval(() => {
      setBgIndex((prev) => (prev + 1) % backgrounds.length);
    }, 3000); // 3 seconds per image transition per requirements

    const quoteInterval = setInterval(() => {
      setQuoteIndex((prev) => (prev + 1) % quotes.length);
    }, 8000); // 8 seconds per quote transition

    return () => {
      clearInterval(bgInterval);
      clearInterval(quoteInterval);
    };
  }, []);

  // Data State
  const [careerName, setCareerName] = useState("");
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [colleges, setColleges] = useState([]);

  // Modals & Compare State
  const [showCourseCompare, setShowCourseCompare] = useState(false);
  const [selectedCollege, setSelectedCollege] = useState(null);
  const [compareList, setCompareList] = useState([]);
  const [showCollegeCompare, setShowCollegeCompare] = useState(false);

  // Filters
  const [filterDistrict, setFilterDistrict] = useState("");
  const [filterType, setFilterType] = useState("All");

  /* ------------ SEARCH INTENT ------------ */
  const handleSearch = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setErrorMsg("");
    setStage("SEARCH");

    try {
      const res = await API.post("/api/search", { query });

      if (res.data.type === "error") {
        setErrorMsg(res.data.message);
      } else if (res.data.type === "career") {
        setCareerName(res.data.career);
        setCourses(res.data.courses || []);
        setStage("COURSES");
      }
    } catch (err) {
      console.error(err);
      setErrorMsg("An error occurred while connecting to the server.");
    }
    setLoading(false);
  };

  /* ------------ COURSE TO COLLEGE ------------ */
  const selectCourse = async (courseParams) => {
    setSelectedCourse(courseParams);
    setLoading(true);
    setStage("COLLEGES");
    setCompareList([]); // Reset college compare list

    await fetchColleges(courseParams.name, filterDistrict, filterType);
  };

  const fetchColleges = async (courseName, district, type) => {
    try {
      const res = await API.post("/api/search", {
        courseQuery: courseName,
        district,
        type
      });
      setColleges(res.data.colleges || []);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const applyFilters = () => {
    if (!selectedCourse) return;
    setLoading(true);
    fetchColleges(selectedCourse.name, filterDistrict, filterType); // Re-fetch with new filters
  };

  /* ------------ AI ANALYSIS ------------ */
  const openAnalysis = async (college) => {
    setSelectedCollege({ ...college, loadingAnalysis: true });

    try {
      const res = await API.post("/api/analysis", {
        college: college.name,
        course: selectedCourse ? selectedCourse.name : query
      });

      setSelectedCollege({
        ...college,
        analysis: res.data.analysis,
        loadingAnalysis: false
      });
    } catch (err) {
      console.error(err);
      setSelectedCollege({
        ...college,
        analysis: "Failed to load AI analysis. Please try again later.",
        loadingAnalysis: false
      });
    }
  };

  /* ------------ COMPARE LOGIC ------------ */
  const toggleCollegeCompare = (college) => {
    setCompareList((prev) => {
      if (prev.find((c) => c._id === college._id)) {
        return prev.filter((c) => c._id !== college._id);
      }
      if (prev.length >= 3) return prev;
      return [...prev, college];
    });
  };

  /* ------------ ANIMATION VARIANTS ------------ */
  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };
  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  return (
    <div className="app-container">
      {/* PREMIUM AUTO-SLIDING BACKGROUND */}
      <div className="background-slider">
        <AnimatePresence mode="wait">
          <motion.img
            key={bgIndex}
            src={backgrounds[bgIndex]}
            initial={bgIndex === 0 ? false : { opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5, ease: "easeInOut" }}
            className="bg-image"
            alt="Premium Background"
            loading={bgIndex === 0 ? "eager" : "lazy"}
          />
        </AnimatePresence>
        <div className="bg-overlay" />
      </div>

      <div className="content-wrapper">
        <header style={{ position: "relative" }}>
          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="theme-toggle glass-panel"
            style={{ position: "absolute", top: 0, right: 0, padding: "0.5rem", borderRadius: "50%", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--glass-bg)", border: "1px solid var(--glass-border)", color: "var(--text-primary)" }}
          >
            {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          <motion.h1 initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="hero-title">
            GYAANIKA
          </motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="hero-subtitle">
            Structured Career Intelligence
          </motion.p>

          {/* Quotes Fader */}
          <div className="quotes-container">
            <AnimatePresence mode="wait">
              <motion.p
                key={quoteIndex}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 1 }}
                className="premium-quote"
              >
                {quotes[quoteIndex]}
              </motion.p>
            </AnimatePresence>
          </div>
        </header>

        {/* TOP SEARCH BAR */}
        <motion.form
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="search-container glass-panel"
          onSubmit={handleSearch}
        >
          <input
            type="text"
            placeholder="E.g., I want to become a Software Engineer..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="search-input"
          />
          <button type="submit" disabled={loading || !query.trim()} className="search-button">
            {loading && stage === "SEARCH" ? <Sparkles className="loader" size={24} /> : <Search size={24} />}
          </button>
        </motion.form>

        {errorMsg && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="empty-state" style={{ color: "#ef4444" }}>
            {errorMsg}
          </motion.div>
        )}

        {/* =========================================================
            STAGE: COURSE RECOMMENDATIONS 
            ========================================================= */}
        {stage === "COURSES" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="stage-container">
            <div className="stage-header">
              <h2>Detected Career: <span style={{ color: "var(--accent)" }}>{careerName}</span></h2>
              <p className="stage-desc">Here are the most highly suited undergraduate courses for this career path.</p>

              <button className="compare-btn secondary-btn" onClick={() => setShowCourseCompare(true)}>
                <BookOpen size={16} /> Compare {courses.length} Courses
              </button>
            </div>

            <motion.div variants={containerVariants} initial="hidden" animate="show" className="results-grid">
              {courses.map(c => (
                <motion.div variants={itemVariants} key={c.course_id} className="course-card glass-panel">
                  <div className="card-header">
                    <span className="badge suitability-badge">{c.suitability_percentage}% Match</span>
                    <Briefcase size={20} style={{ color: "var(--text-secondary)" }} />
                  </div>
                  <h3 className="college-name">{c.name}</h3>
                  <div className="college-location" style={{ marginBottom: "0.5rem" }}>
                    Duration: {c.duration} | Difficulty: {c.difficulty}
                  </div>
                  <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginBottom: "1.5rem" }}>
                    Typical Roles: {c.typical_roles.join(", ")}
                  </p>

                  <button className="action-btn" onClick={() => selectCourse(c)}>
                    Find Colleges Offering This <ArrowRight size={16} />
                  </button>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        )}

        {/* =========================================================
            STAGE: COLLEGE DISCOVERY & FILTERING
            ========================================================= */}
        {stage === "COLLEGES" && selectedCourse && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="stage-container">
            <div className="stage-header">
              <h2>Top Colleges Across Kerala</h2>
              <p className="stage-desc">Offering <span style={{ color: "var(--accent)", fontWeight: 600 }}>{selectedCourse.name}</span></p>

              {/* FILTERS */}
              <div className="filters-container glass-panel">
                <div className="filter-group">
                  <label>District</label>
                  <select value={filterDistrict} onChange={(e) => setFilterDistrict(e.target.value)}>
                    <option value="">All Regions</option>
                    <option value="Thiruvananthapuram">Thiruvananthapuram</option>
                    <option value="Ernakulam">Ernakulam</option>
                    <option value="Thrissur">Thrissur</option>
                    {/* Extend as needed */}
                  </select>
                </div>
                <div className="filter-group">
                  <label>Type</label>
                  <select value={filterType} onChange={(e) => setFilterType(e.target.value)}>
                    <option value="All">All Types</option>
                    <option value="Government">Government</option>
                    <option value="Private">Private</option>
                    <option value="Aided">Aided</option>
                  </select>
                </div>
                <button className="search-button filter-btn" onClick={applyFilters}>
                  {loading ? <Sparkles className="loader" size={18} /> : "Apply Filters"}
                </button>
              </div>
            </div>

            {colleges.length === 0 && !loading && (
              <div className="empty-state">No colleges matched your filters.</div>
            )}

            <motion.div variants={containerVariants} initial="hidden" animate="show" className="results-grid">
              {colleges.map((c) => {
                const isSelected = compareList.find((i) => i._id === c._id);
                return (
                  <motion.div variants={itemVariants} key={c._id} className="college-card glass-panel">
                    <div className="card-header">
                      <span className="badge">NAAC {c.naac_grade || "A"}</span>
                      <div
                        role="button"
                        tabIndex={0}
                        className={`compare-toggle ${isSelected ? "active" : ""}`}
                        onClick={(e) => { e.stopPropagation(); toggleCollegeCompare(c); }}
                      >
                        <CheckCircle2 size={24} fill={isSelected ? "currentColor" : "none"} />
                      </div>
                    </div>

                    <h3 className="college-name">{c.name}</h3>

                    <div className="college-location">
                      <MapPin size={16} />
                      {c.district}
                    </div>

                    <div className="card-metrics">
                      <div className="metric"><span>Match</span> <strong>{c.career_match_score || 85}%</strong></div>
                      <div className="metric"><span>Fees</span> <strong>₹{(c.fees_per_year || 0).toLocaleString()}/yr</strong></div>
                    </div>

                    <button className="action-btn" onClick={() => openAnalysis(c)}>
                      Deep AI Insight <Sparkles size={16} />
                    </button>
                  </motion.div>
                );
              })}
            </motion.div>
          </motion.div>
        )}
      </div>

      {/* FLOAT BAR FOR COLLEGE COMPARISON */}
      <AnimatePresence>
        {compareList.length > 0 && stage === "COLLEGES" && !showCollegeCompare && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="compare-bar-container"
          >
            <div className="compare-bar">
              <span className="compare-count">{compareList.length} / 3 Colleges Selected</span>
              <button className="action-btn" onClick={() => setShowCollegeCompare(true)}>
                Compare Now
              </button>
              <button onClick={() => setCompareList([])} className="clear-btn">
                <X size={16} /> Clear
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* =========================================================
          MODALS
          ========================================================= */}

      {/* 1) COURSE COMPARISON MODAL */}
      <AnimatePresence>
        {showCourseCompare && (
          <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowCourseCompare(false)}>
            <motion.div className="modal-content wide-modal" initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} onClick={(e) => e.stopPropagation()}>
              <button onClick={() => setShowCourseCompare(false)} className="close-btn"><X size={20} /></button>
              <h2 className="modal-title">Compare Recommended Courses</h2>
              <div className="table-responsive">
                <table className="compare-table">
                  <thead>
                    <tr>
                      <th>Course Name</th>
                      <th>Duration</th>
                      <th>Difficulty</th>
                      <th>Career Suitability</th>
                    </tr>
                  </thead>
                  <tbody>
                    {courses.map(c => (
                      <tr key={c.course_id}>
                        <td style={{ fontWeight: 700 }}>{c.name}</td>
                        <td>{c.duration}</td>
                        <td>{c.difficulty}</td>
                        <td><span style={{ color: "var(--accent)" }}>{c.suitability_percentage}% Match</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2) COLLEGE COMPARISON MODAL */}
      <AnimatePresence>
        {showCollegeCompare && compareList.length > 0 && (
          <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowCollegeCompare(false)}>
            <motion.div className="modal-content wide-modal" initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} onClick={(e) => e.stopPropagation()}>
              <button onClick={() => setShowCollegeCompare(false)} className="close-btn"><X size={20} /></button>
              <h2 className="modal-title">Compare Selected Colleges</h2>
              <div className="table-responsive">
                <table className="compare-table">
                  <thead>
                    <tr>
                      <th>Metric</th>
                      {compareList.map(c => <th key={c._id}>{c.name}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    <tr><td className="metric-label">District</td>{compareList.map(c => <td key={c._id}>{c.district}</td>)}</tr>
                    <tr><td className="metric-label">NAAC Grade</td>{compareList.map(c => <td key={c._id}><span className="badge">{c.naac_grade}</span></td>)}</tr>
                    <tr><td className="metric-label">Career Match</td>{compareList.map(c => <td key={c._id}><strong>{c.career_match_score}%</strong></td>)}</tr>
                    <tr><td className="metric-label">Placement Score</td>{compareList.map(c => <td key={c._id}>{c.placement_score}/100</td>)}</tr>
                    <tr><td className="metric-label">Faculty Score</td>{compareList.map(c => <td key={c._id}>{c.faculty_score}/100</td>)}</tr>
                    <tr><td className="metric-label">Fees / Year</td>{compareList.map(c => <td key={c._id}>₹{(c.fees_per_year || 0).toLocaleString()}</td>)}</tr>
                    <tr><td className="metric-label">Website</td>{compareList.map(c => <td key={c._id}><a href={c.website} target="_blank" rel="noreferrer">Visit Site</a></td>)}</tr>
                    <tr><td className="metric-label">Phone</td>{compareList.map(c => <td key={c._id}>{c.phone}</td>)}</tr>
                  </tbody>
                </table>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3) DEEP AI ANALYSIS FULLSCREEN DASHBOARD */}
      <AnimatePresence>
        {selectedCollege && (
          <motion.div
            className="dashboard-fullscreen"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
          >
            <div className="dashboard-header">
              <button onClick={() => setSelectedCollege(null)} className="back-btn">
                <ArrowRight size={24} style={{ transform: "rotate(180deg)" }} />
              </button>
              <div className="dashboard-title">
                <h2>{selectedCollege.name}</h2>
                <div className="dashboard-subtitle">
                  <MapPin size={20} style={{ color: "var(--accent)" }} />
                  {selectedCollege.district} • {selectedCollege.type} Institution
                </div>
              </div>
            </div>

            <div className="dashboard-body">
              {/* LEFT SIDEBAR: Stats & Contact */}
              <div className="dashboard-sidebar">
                <div className="details-grid">
                  <div className="detail-item"><span>NAAC Grade</span><strong>{selectedCollege.naac_grade}</strong></div>
                  <div className="detail-item"><span>Placement Score</span><strong>{selectedCollege.placement_score}/100</strong></div>
                  <div className="detail-item"><span>Cost Per Year</span><strong>₹{(selectedCollege.fees_per_year || 0).toLocaleString()}</strong></div>
                  <div className="detail-item"><span>Match Score</span><strong style={{ color: "var(--accent)" }}>{selectedCollege.career_match_score}%</strong></div>
                </div>

                <div className="contact-info">
                  <p><strong>Address:</strong> {selectedCollege.address}</p>
                  <p><strong>Phone:</strong> {selectedCollege.phone}</p>
                  <p><strong>Website:</strong> <a href={selectedCollege.website} target="_blank" rel="noreferrer">Visit Official Site</a></p>
                </div>
              </div>

              {/* RIGHT MAIN PANEL: AI Insight */}
              <div className="dashboard-main">
                <div className="ai-analysis-box">
                  <div className="ai-header"><Sparkles className="ai-icon" /> AI Deep Analysis</div>
                  <div className="ai-content">
                    {selectedCollege.loadingAnalysis ? (
                      <div style={{ display: "flex", gap: "0.8rem", alignItems: "center", color: "var(--accent)", fontStyle: "italic" }}>
                        <Sparkles className="loader" size={20} /> Generating premium insights specifically for {selectedCourse?.name || query}...
                      </div>
                    ) : (
                      selectedCollege.analysis
                    )}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
