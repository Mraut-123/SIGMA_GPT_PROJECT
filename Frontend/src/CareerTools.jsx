import "./CareerTools.css";

function CareerTools({ activeTool, setActiveTool, setShowDashboard }) {

  const tools = [
    {
      id: "placement",
      icon: "📊",
      title: "Placement Tracker",
      desc: "Track applications & offers",
    },
    {
      id: "dsa",
      icon: "💻",
      title: "Daily DSA Challenge",
      desc: "Solve today's problem",
    },
    {
      id: "resume",
      icon: "📄",
      title: "Resume Analyzer",
      desc: "AI-powered resume review",
    },
    {
      id: "improve",
      icon: "📈",
      title: "Areas to Improve",
      desc: "Personalized weak spots",
    },
    {
      id: "drives",
      icon: "📅",
      title: "Upcoming Drives",
      desc: "Campus drive schedule",
    },
  ];

  /* ---------------- DSA QUESTION LIST ---------------- */

  const dsaQuestions = [
    {
      title: "Two Sum",
      difficulty: "Easy",
      description:
        "Given an array of integers nums and a target, return indices of the two numbers such that they add up to target.",
      testCases: [
        { input: [[2, 7, 11, 15], 9], output: [0, 1] },
        { input: [[3, 2, 4], 6], output: [1, 2] },
        { input: [[3, 3], 6], output: [0, 1] }
      ]
    },
    {
      title: "Valid Parentheses",
      difficulty: "Easy",
      description:
        "Given a string containing just the characters () {} [], determine if the input string is valid.",
      testCases: [
        { input: ["()"], output: true },
        { input: ["()[]{}"], output: true },
        { input: ["(]"], output: false },
        { input: ["([)]"], output: false },
        { input: ["{[]}"], output: true }
      ]
    },
    {
      title: "Merge Sorted Array",
      difficulty: "Easy",
      description: "Merge two sorted arrays into one sorted array.",
      testCases: [
        { input: [[1, 2, 3], [2, 5, 6]], output: [1, 2, 2, 3, 5, 6] },
        { input: [[1], []], output: [1] },
        { input: [[], [1]], output: [1] },
        { input: [[4, 5], [1, 2, 3]], output: [1, 2, 3, 4, 5] }
      ]
    },
    {
      title: "Longest Substring Without Repeating Characters",
      difficulty: "Medium",
      description:
        "Find the length of the longest substring without repeating characters.",
      testCases: [
        { input: ["abcabcbb"], output: 3 },
        { input: ["bbbbb"], output: 1 },
        { input: ["pwwkew"], output: 3 },
        { input: [""], output: 0 },
        { input: ["abcdef"], output: 6 }
      ]
    },
    {
      title: "Reverse Linked List",
      difficulty: "Easy",
      description: "Reverse a singly linked list.",
      testCases: [
        { input: [[1, 2, 3, 4, 5]], output: [5, 4, 3, 2, 1] },
        { input: [[1, 2]], output: [2, 1] },
        { input: [[1]], output: [1] },
        { input: [[]], output: [] }
      ]
    },
  ];

  /* ---------------- SELECT QUESTION BASED ON DATE ---------------- */

  const todayIndex = new Date().getDate() % dsaQuestions.length;
  const todaysQuestion = dsaQuestions[todayIndex];

  /* ---------------- ASK SIGMAGPT ---------------- */

  const askAI = () => {

    const prompt = `
Explain the DSA problem "${todaysQuestion.title}"

Problem:
${todaysQuestion.description}

Include:
1. Problem intuition
2. Optimal approach
3. Time complexity
4. JavaScript solution
5. Example walkthrough
`;

    localStorage.setItem("autoPrompt", prompt);

    localStorage.removeItem("currentThread");

    setShowDashboard("chat");
  };

  return (
    <div className="career-tools">

      <p className="career-hub">CAREER HUB</p>

      <h3 className="career-title">Career Tools</h3>

      {tools.map((tool) => (
        <div key={tool.id}>

          {/* TOOL ITEM */}

          <div
            className="tool-item"
            onClick={() => {

              /* DSA DROPDOWN */
              if (tool.id === "dsa") {
                setActiveTool(activeTool === tool.id ? null : tool.id);
                return;
              }

              /* RESUME ANALYZER PAGE */
              if (tool.id === "resume") {
                // setShowDashboard("resume");
                localStorage.setItem("currentPage", "resume");
                setShowDashboard("resume");
                return;
              }
              /* PLACEMENT TRACKER */
              if (tool.id === "placement") {
                localStorage.setItem("currentPage", "placement");
                setShowDashboard("placement");
                return;
              }

              /* AREAS TO IMPROVE */
              if (tool.id === "improve") {
                localStorage.setItem("currentPage", "improve");
                setShowDashboard("improve");
                return;
              }

              /* UPCOMING DRIVES */
              if (tool.id === "drives") {
                localStorage.setItem("currentPage", "drives");
                setShowDashboard("drives");
                return;
              }

              /* DEFAULT */
              //setActiveTool(activeTool === tool.id ? null : tool.id);
              /* OTHER TOOLS (future use) */
              setActiveTool(activeTool === tool.id ? null : tool.id);

            }}
          >

            <span className="tool-icon">{tool.icon}</span>

            <div>
              <p className="tool-name">{tool.title}</p>
              <small>{tool.desc}</small>
            </div>

          </div>

          {/* ---------------- DSA DROPDOWN ---------------- */}

          {activeTool === "dsa" && tool.id === "dsa" && (

            <div className="dsa-dropdown">

              <h4>Today's Challenge</h4>

              <p>
                <b>{todaysQuestion.title}</b> ({todaysQuestion.difficulty})
              </p>

              <p className="dsa-desc">{todaysQuestion.description}</p>

              <div className="dsa-buttons">

                <button
                  className="solve-btn"
                  onClick={() => {

                    localStorage.setItem(
                      "currentQuestion",
                      JSON.stringify(todaysQuestion)
                    );

                    //setShowDashboard("solve");
                    localStorage.setItem("currentPage", "solve");
                    setShowDashboard("solve");
                  }}
                >
                  Solve Challenge
                </button>

                <button
                  className="ai-btn"
                  onClick={askAI}
                >
                  Ask SigmaGPT
                </button>

              </div>

            </div>

          )}

        </div>
      ))}

    </div>
  );
}

export default CareerTools;