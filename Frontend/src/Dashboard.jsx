import { useEffect, useState } from "react";
import "./Dashboard.css";
import CareerTools from "./CareerTools";
// import {
//   LineChart,
//   Line,
//   XAxis,
//   YAxis,
//   Tooltip,
//   CartesianGrid,
//   ResponsiveContainer
// } from "recharts";

function Dashboard({ setShowDashboard, setIsLoggedIn, refreshDashboard }) {
  const [threads, setThreads] = useState([]);
  const [activeTool, setActiveTool] = useState(null);
  //const [analytics, setAnalytics] = useState([]);

  // 🔥 Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    setIsLoggedIn(false);
    // setShowDashboard("chat");
    localStorage.setItem("currentPage", "chat");
    setShowDashboard("chat");
  };

  const deleteThread = async (id) => {
    try {
      const res = await fetch(
        `http://localhost:8080/api/thread/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
          }
        }
      );

      if (!res.ok) return;

      // remove from UI immediately
      // setThreads(prev => prev.filter(thread => thread._id !== id));
      setThreads(prev => prev.filter(thread => thread.threadId !== id));

    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchThreads();
  }, [refreshDashboard]);


  const fetchThreads = async () => {
    const token = localStorage.getItem("token");

    const res = await fetch("http://localhost:8080/api/thread", {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    const data = await res.json();
    setThreads(data);
  };
  // useEffect(() => {
  //   const fetchAnalytics = async () => {
  //     const res = await fetch("http://localhost:8080/api/admin/analytics", {
  //       headers: {
  //         Authorization: `Bearer ${localStorage.getItem("token")}`
  //       }
  //     });

  //     const data = await res.json();
  //     //setAnalytics(data);
  //     setAnalytics(data.analytics || []);
  //   };

  //   fetchAnalytics();
  // }, []);

  return (
    <div className="dashboard-container">
      <div className="dashboard-content">

        {/* Logout Button */}
        {/* <button
          className="logout-btn"
          onClick={handleLogout}
          style={{ position: "fixed", top: "20px", right: "30px", zIndex: 100, width: "20px" }}
        >
          Logout
        </button> */}
        <div className="dashboard-header">
  <button className="logout-btn" onClick={handleLogout}>
    Logout
  </button>
</div>

        <h1>Hello, you 👋</h1>
        <p>
          Ready to ace your placement? Pick up where you left off or start a new session.
        </p>

        <button className="new-chat-btn" onClick={() => {
          localStorage.removeItem("currentThread");
          setShowDashboard("chat");
        }}>

          Start New Chat
        </button>

        <div className="recent-box">
          <h3>💬 Recent Conversations</h3>

          {/* ✅ PASTE THIS PART INSIDE RETURN */}
          {threads.length === 0 ? (
            <div className="empty-box">
              <div className="icon">🎓</div>
              <p>No conversations yet</p>
              <small>Start your first session to begin preparing!</small>
            </div>
          ) : (
            Array.isArray(threads) && threads.map(thread => (
              <div
                key={thread.threadId}
                className="thread-card"

                style={{
                  padding: "10px",
                  border: "1px solid #ccc",
                  marginBottom: "10px",
                  borderRadius: "6px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center"
                }}
              >

                {/* LEFT SIDE (Click to open) */}
                <div
                  onClick={() => {
                    localStorage.setItem("currentThread", thread.threadId);
                    setShowDashboard("chat");
                  }}
                  style={{ cursor: "pointer", flex: 1 }}
                >
                  <h4>{thread.title}</h4>
                  <small>
                    {new Date(thread.updatedAt).toLocaleString()}
                  </small>
                </div>
                {/* <h2 style={{ marginTop: "30px" }}>📈 Analytics</h2>

                <div style={{
                  width: "100%",
                  height: "300px",
                  background: "white",
                  padding: "20px",
                  borderRadius: "10px"
                }}>

                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={analytics}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />

                      <Line type="monotone" dataKey="users" />
                      <Line type="monotone" dataKey="threads" />
                    </LineChart>
                  </ResponsiveContainer>

                </div> */}


                <button
                  onClick={async (e) => {
                    e.stopPropagation();

                    const res = await fetch(
                      `http://localhost:8080/api/thread/share/${thread.threadId}`,
                      {
                        method: "PUT",
                        headers: {
                          Authorization: `Bearer ${localStorage.getItem("token")}`
                        }
                      }
                    );

                    const data = await res.json();

                    alert("Share link copied!");
                    navigator.clipboard.writeText(data.shareLink);
                  }}
                >
                  🔗
                </button>



                {/* RIGHT SIDE (Delete Button) */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();   // 🚀 VERY IMPORTANT
                    deleteThread(thread.threadId);
                  }}
                  style={{
                    background: "transparent",
                    border: "none",
                    color: "red",
                    fontSize: "16px",
                    cursor: "pointer"
                  }}
                >
                  ❌
                </button>

              </div>

            ))
          )}

        </div>
      </div>
      <div className="dashboard-sidebar">



        <CareerTools
          activeTool={activeTool}
          setActiveTool={setActiveTool}
          setShowDashboard={setShowDashboard}
        />

      </div>

    </div >
  );
}

export default Dashboard;



