import "./ResumeAnalyzer.css";
import { useState } from "react";

function ResumeAnalyzer({ setShowDashboard }) {

  const [resumeText, setResumeText] = useState("");
  const [file, setFile] = useState(null);
  const [analysis, setAnalysis] = useState("");
  const [loading, setLoading] = useState(false);

  const analyzeResume = async () => {

    if (!file && !resumeText) {
      alert("Upload or paste resume first");
      return;
    }

    setLoading(true);

    try {

      let response;

      if (file) {

        const formData = new FormData();
        formData.append("resume", file);

        response = await fetch(
          "http://localhost:8080/upload-resume",
          {
            method: "POST",
            body: formData,
          }
        );

      } else {

        response = await fetch(
          "http://localhost:8080/analyze-resume",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              resume: resumeText,
            }),
          }
        );

      }

      const data = await response.json();

      setAnalysis(data.analysis);

    } catch (err) {

      setAnalysis("Error analyzing resume");

    }

    setLoading(false);
  };

  return (
    <div className="resume-container">

      <div className="resume-header">
        <button onClick={() => {
          localStorage.setItem("currentPage", "dashboard");
          setShowDashboard("dashboard");
        }}>
          ← Back
        </button>


        <h2>Resume Analyzer</h2>
      </div>

      <div className="resume-body">

        <div className="resume-input">

          <h3>Upload Resume</h3>

          <input
            type="file"
            accept=".pdf,.docx"
            onChange={(e) => setFile(e.target.files[0])}
          />

          <p>OR</p>

          <textarea
            placeholder="Paste resume text here..."
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
          />

          <button onClick={analyzeResume}>
            {loading ? "Analyzing..." : "Analyze Resume"}
          </button>

        </div>

        <div className="resume-output">

          <h3>AI Feedback</h3>

          <pre>
            {analysis || "Resume analysis will appear here"}
          </pre>

        </div>

      </div>

    </div>
  );
}

export default ResumeAnalyzer;