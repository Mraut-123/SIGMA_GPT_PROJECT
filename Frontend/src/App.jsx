import './App.css';
import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { v1 as uuidv1 } from "uuid";
import Profile from "./Profile";
import "@fortawesome/fontawesome-free/css/all.min.css";
import Login from "./Login";
import Register from "./Register";
import Dashboard from "./Dashboard";
import ChatWindow from "./ChatWindow";
import Sidebar from "./Sidebar";
import ForgotPassword from "./ForgotPassword";
import ResetPassword from "./ResetPassword";
import { MyContext } from "./MyContext";
import SolveChallenge from "./SolveChallenge";
import ResumeAnalyzer from "./ResumeAnalyzer";
import PlacementTracker from "./PlacementTracker";
import ImprovePage from "./ImprovePage";
import DrivesPage from "./DrivesPage";
import Admin from "./pages/Admin";


function App() {

  // 🔹 Chat States
  const [prompt, setPrompt] = useState("");
  const [reply, setReply] = useState(null);
  // const [currentThreadId, setCurrentThreadId] = useState(uuidv1);
  const [currentThreadId, setCurrentThreadId] = useState(() => {
    return localStorage.getItem("currentThread") || null;
  });
  const [prevChats, setPrevChats] = useState([]);
  const [newChat, setNewChat] = useState(true);
  const [allThreads, setAllThreads] = useState([]);

  // 🔹 Auth + Navigation
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [refreshDashboard, setRefreshDashboard] = useState(false);
  //const [showDashboard, setShowDashboard] = useState("dashboard");
  const [showDashboard, setShowDashboard] = useState(() => {
    return localStorage.getItem("currentPage") || "dashboard";
  });
  //const [showDashboard, setShowDashboard] = useState(true);
  const [isRegistering, setIsRegistering] = useState(false);




  // check token on refresh
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      setIsLoggedIn(true);
      // setShowDashboard(true);
      // setShowDashboard("dashboard");
    }
  }, []);


  useEffect(() => {
    localStorage.setItem("currentPage", showDashboard);
  }, [showDashboard]);

  useEffect(() => {

    const checkUser = async () => {

      const token = localStorage.getItem("token");

      if (!token) return;

      const res = await fetch("http://localhost:8080/api/auth/me", {
        headers: { Authorization: `Bearer ${token}` }
      });

      const data = await res.json();

      if (data.isBlocked) {
        alert("You are blocked by admin");
        localStorage.clear();
        window.location.href = "/";
      }
    };

    checkUser();

  }, []);


  // 🔹 Context values
  const providerValues = {
    prompt, setPrompt,
    reply, setReply,
    currentThreadId, setCurrentThreadId,
    prevChats, setPrevChats,
    newChat, setNewChat,
    allThreads, setAllThreads
  };


  return (
    <BrowserRouter>
      <div className="app">
        <Routes>
          {/* AUTH ROUTES */}
          <Route path="/forgot-password" element={<ForgotPassword />} />

          <Route path="/reset-password/:token" element={<ResetPassword />} />

          <Route
            path="/admin"
            element={
              localStorage.getItem("token") ? (
                <Admin />
              ) : (
                <Login
                  setIsLoggedIn={setIsLoggedIn}
                  setIsRegistering={setIsRegistering}
                />
              )
            }
          />
          {/* ✅ PROFILE ROUTE ADDED (No existing logic changed) */}
          <Route
            path="/profile"
            element={
              isLoggedIn ? (
                <Profile />
              ) : (
                <Login
                  setIsLoggedIn={setIsLoggedIn}
                  setIsRegistering={setIsRegistering}
                />
              )
            }
          />

          {/* MAIN APP */}
          <Route
            path="/"
            element={
              <>
                {!isLoggedIn && !isRegistering && (
                  <Login
                    setIsLoggedIn={setIsLoggedIn}
                    setIsRegistering={setIsRegistering}
                  />
                )}

                {!isLoggedIn && isRegistering && (
                  <Register
                    setIsLoggedIn={setIsLoggedIn}
                    setIsRegistering={setIsRegistering}
                  />
                )}

                {isLoggedIn && showDashboard == "dashboard" && (
                  <Dashboard
                    setShowDashboard={setShowDashboard}
                    setIsLoggedIn={setIsLoggedIn}
                    refreshDashboard={refreshDashboard}
                  />
                )}
                {isLoggedIn && showDashboard === "solve" && (
                  <SolveChallenge
                    question={JSON.parse(
                      localStorage.getItem("currentQuestion"),
                    )}
                    setShowDashboard={setShowDashboard}
                  />
                )}

                {isLoggedIn && showDashboard === "chat" && (
                  <MyContext.Provider value={providerValues}>
                    <div className="main-layout">
                      <Sidebar />
                      <ChatWindow
                        setIsLoggedIn={setIsLoggedIn}
                        setShowDashboard={setShowDashboard}
                        setRefreshDashboard={setRefreshDashboard}
                      />
                    </div>
                  </MyContext.Provider>
                )}
                {isLoggedIn && showDashboard === "resume" && (
                  <ResumeAnalyzer setShowDashboard={setShowDashboard} />
                )}
                {showDashboard === "placement" && (
                  <PlacementTracker setShowDashboard={setShowDashboard} />
                )}

                {showDashboard === "improve" && (
                  <ImprovePage setShowDashboard={setShowDashboard} />
                )}

                {showDashboard === "drives" && (
                  <DrivesPage setShowDashboard={setShowDashboard} />
                )}
                {isLoggedIn && showDashboard === "profile" && (
                  <Profile setShowDashboard={setShowDashboard} />
                )}
              </>
            }
          />

        </Routes>
      </div>
    </BrowserRouter>
  );

}

export default App;


