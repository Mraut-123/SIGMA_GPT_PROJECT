import "./SolveChallenge.css";
import { useState } from "react";
import Editor from "@monaco-editor/react";

function SolveChallenge({ question, setShowDashboard }) {

  const [language, setLanguage] = useState("javascript");
  const [running, setRunning] = useState(false);
  const [code, setCode] = useState(
    `function solution(nums, target){

  // Write your code here

}`
  );

  const [output, setOutput] = useState("");

  const runCode = () => {

    if (!question?.testCases?.length) {
      setOutput("No test cases available.");
      return;
    }
    setRunning(true);

    try {

      const userFunction = new Function(`
      ${code}
      return solution;
    `)();

      let results = [];
      let passedCount = 0;

      question.testCases.forEach((test, index) => {

        let result;

        try {
          result = userFunction(...test.input);
        } catch (err) {
          result = "Runtime Error: " + err.message;
        }

        const passed =
          JSON.stringify(result) === JSON.stringify(test.output);

        if (passed) passedCount++;

        results.push(
          `Test Case ${index + 1}
Input: ${JSON.stringify(test.input)}
Expected: ${JSON.stringify(test.output)}
Your Output: ${JSON.stringify(result)}
${passed ? "✅ Passed" : "❌ Failed"}`
        );

      });

      results.push(
        `\nPassed ${passedCount}/${question.testCases.length} Test Cases`
      );

      setOutput(results.join("\n\n"));

    } catch (err) {

      setOutput("Compilation Error: " + err.message);

    }
    setRunning(false);
  };
  if (!question) {
    return (
      <div style={{ padding: "40px" }}>
        <h2>No Question Loaded</h2>

        <button
          onClick={() => {
            setShowDashboard("dashboard");
          }}
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (

    <div className="solve-container">

      {/* HEADER */}

      <div className="solve-header">

        {/* <button
          className="back-btn"
          onClick={() => setShowDashboard(true)}
        >
          ← Back
        </button> */}
        <button
          className="back-btn"
          onClick={() => {
            localStorage.removeItem("currentQuestion");
            setShowDashboard("dashboard");
          }}
        >
          ← Back
        </button>

        <h2>{question.title}</h2>

        <span className={`difficulty ${question.difficulty.toLowerCase()}`}>
          {question.difficulty}
        </span>

        <select
          className="language-select"
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
        >
          <option value="javascript">JavaScript</option>
          <option value="python">Python</option>
          <option value="java">Java</option>
          <option value="cpp">C++</option>
        </select>

      </div>


      <div className="solve-body">

        {/* PROBLEM SECTION */}

        <div className="problem-section">

          <h3>Problem</h3>

          <p>{question.description}</p>

          <h4>Example</h4>

          {question.testCases?.slice(0, 2).map((test, index) => (
            <pre key={index}>
              Input: {JSON.stringify(test.input)}

              Output: {JSON.stringify(test.output)}
            </pre>
          ))}
        </div>


        {/* EDITOR SECTION */}

        <div className="editor-section">


          <Editor
            height="420px"
            theme="vs-dark"
            language={language}
            value={code}
            onChange={(value) => setCode(value)}
            options={{
              fontSize: 14,
              minimap: { enabled: false },
              scrollBeyondLastLine: false
            }}
          />

          <div className="editor-buttons">

            <button
              className="run-btn"
              onClick={runCode}
              disabled={running}
            >
              {running ? "Running..." : "Run Code"}
            </button>

            <button className="submit-btn">
              Submit
            </button>
            <button
              onClick={() => {
                setCode(
                  `function solution(nums, target){

  // Write your code here

}`
                );
              }}
            >
              Reset Code
            </button>

          </div>

          <div className="output-box">
            {output || "Console Output"}
          </div>

        </div>

      </div>

    </div>

  );

}

export default SolveChallenge;