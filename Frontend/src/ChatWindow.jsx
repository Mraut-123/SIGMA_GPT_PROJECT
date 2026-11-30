import "./ChatWindow.css";
import { useState, useEffect, useRef, useContext } from "react";
import { MyContext } from "./MyContext";
import ReactMarkdown from "react-markdown";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import { useNavigate } from "react-router-dom";
import { FaMicrophone } from "react-icons/fa";
import { FaMicrophoneSlash } from "react-icons/fa";
import { io } from "socket.io-client";

function ChatWindow({ setShowDashboard, setIsLoggedIn, setRefreshDashboard }) {

  const copyCode = (code) => {
    navigator.clipboard.writeText(code);
    alert("Code copied!");
  };
  const copyImage = async (url) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();

      await navigator.clipboard.write([
        new ClipboardItem({ [blob.type]: blob })
      ]);

      alert("Image copied!");
    } catch (err) {
      alert("Copy failed");
      console.log(err);
    }
  };

  const navigate = useNavigate();
  const bottomRef = useRef(null);

  const {
    prompt,
    setPrompt,
    prevChats,
    setPrevChats,
    currentThreadId,
    setCurrentThreadId
  } = useContext(MyContext);

  const [loading, setLoading] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [socket, setSocket] = useState(null);
  const [isTyping, setIsTyping] = useState(false);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const user = JSON.parse(localStorage.getItem("user"));


  const safeChats = Array.isArray(prevChats) ? prevChats : [];
  //const isEmpty = safeChats.length === 0;
  const isEmpty = safeChats.length === 0 && !loading;

  const toggleMic = () => {

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Speech recognition not supported in this browser");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";

    if (!isListening) {

      recognition.start();
      setIsListening(true);

      recognition.onresult = (event) => {
        const voiceText = event.results[0][0].transcript;
        setPrompt(voiceText);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

    } else {
      recognition.stop();
      setIsListening(false);
    }
  };


  /* ---------------- RESTORE THREAD AFTER REFRESH ---------------- */
  useEffect(() => {
    const savedThread = localStorage.getItem("currentThread");
    if (savedThread) {
      setCurrentThreadId(savedThread);
    }
  }, []);

  useEffect(() => {

    const autoPrompt = localStorage.getItem("autoPrompt");

    if (autoPrompt) {

      setPrompt(autoPrompt);

      // AI ला message send कर
      getReply(autoPrompt);

      // duplicate होऊ नये म्हणून remove
      localStorage.removeItem("autoPrompt");

    }

  }, []);


  /* ---------------- LOGOUT ---------------- */
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("currentThread");
    setIsLoggedIn(false);
    setShowDashboard("dashboard");
  };

  /* ---------------- NEW CHAT ---------------- */
  const handleNewChat = () => {
    //setPrevChats([]);
    setCurrentThreadId(null);
    localStorage.removeItem("currentThread");
    setPrevChats([]);
  };

  /* ---------------- CLOSE PROFILE IF CLICK OUTSIDE ---------------- */
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        !e.target.closest(".profile-wrapper") &&
        !e.target.closest(".notification-dropdown") &&
        !e.target.closest(".notification-bell")
      ) {
        setShowProfile(false);
        setShowNotifications(false);
      }
    };

    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  /* ---------------- AUTO SCROLL ---------------- */
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [prevChats]);

  useEffect(() => {
    fetchNotifications();
  }, []);

  /* ---------------- FETCH THREAD ---------------- */
  useEffect(() => {
    if (!currentThreadId) return;

    const fetchMessages = async () => {
      try {
        const res = await fetch(
          `http://localhost:8080/api/thread/${currentThreadId}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`
            }
          }
        );

        const data = await res.json();
        setPrevChats(data.messages || []);
      } catch (err) {
        console.log(err);
        setPrevChats([]);
      }
    };

    fetchMessages();
  }, [currentThreadId]);

  useEffect(() => {
    const newSocket = io("http://localhost:8080");
    setSocket(newSocket);

    newSocket.on("newMessage", (data) => {
      if (data.threadId === currentThreadId) {
        setPrevChats(prev => [...prev, data.message]);
      }
    });

    // 🔥 TYPING EVENT
    newSocket.on("typing", (data) => {
      if (data.threadId === currentThreadId) {
        setIsTyping(true);

        setTimeout(() => setIsTyping(false), 1500);
      }
    });

    return () => newSocket.disconnect();
  }, [currentThreadId]);
  //console.log("THREAD ID:", currentThreadId);

  /* ---------------- SEND MESSAGE ---------------- */
  const getReply = async (customPrompt = null) => {
    const finalPrompt = customPrompt || prompt;
    if (!finalPrompt.trim() || loading) return;

    setLoading(true);

    // const isImagePrompt = finalPrompt.toLowerCase().startsWith("image:");

    // 🔥 Detect image prompt
    const isImagePrompt =
      finalPrompt.toLowerCase().includes("image") ||
      finalPrompt.toLowerCase().includes("generate") ||
      finalPrompt.toLowerCase().includes("draw") ||
      finalPrompt.toLowerCase().includes("create");
    try {

      // 🖼️ IMAGE GENERATION
      if (isImagePrompt) {


        // ✅ AUTO CREATE THREAD (NEW FIX)
        let threadIdToUse = currentThreadId;

        if (!threadIdToUse) {
          const threadRes = await fetch("http://localhost:8080/api/thread/chat", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${localStorage.getItem("token")}`
            },
            body: JSON.stringify({
              threadId: null,
              message: finalPrompt
            })
          });

          const threadData = await threadRes.json();

          threadIdToUse = threadData.threadId;

          setCurrentThreadId(threadIdToUse);
          localStorage.setItem("currentThread", threadIdToUse);
        }

        setPrevChats(prev => [
          ...prev,
          { role: "user", content: finalPrompt },
          { role: "assistant", content: "Generating image..." }
        ]);

        const res = await fetch("http://localhost:8080/api/image/generate", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}` // 🔥 ADD THIS
          },
          body: JSON.stringify({
            prompt: finalPrompt,
            threadId: threadIdToUse
          })
        });

        const data = await res.json();

        // replace loading with actual image
        setPrevChats(prev => {
          const updated = [...prev];
          updated[updated.length - 1] = {
            role: "assistant",
            content: data.imageUrl
          };
          return updated;
        });

        setPrompt("");
        setLoading(false);
        return;
      }

      // 💬 NORMAL CHAT (same as before)
      const response = await fetch("http://localhost:8080/api/thread/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`
        },
        body: JSON.stringify({
          threadId: currentThreadId,
          message: finalPrompt
        })
      });

      const data = await response.json();

      if (!response.ok) {
        console.log("Server error:", data);
        setLoading(false);
        return;
      }


      if (!currentThreadId && data.threadId) {
        setCurrentThreadId(data.threadId);
        localStorage.setItem("currentThread", data.threadId);
      }
      //else {
      //   const res = await fetch(
      //     `http://localhost:8080/api/thread/${currentThreadId}`,
      //     {
      //       headers: {
      //         Authorization: `Bearer ${localStorage.getItem("token")}`
      //       }
      //     }
      //   );

      //   const threadData = await res.json();
      //   setPrevChats(threadData.messages || []);
      // }

      setPrompt("");
      setRefreshDashboard(prev => !prev);

    } catch (err) {
      console.log("Fetch error:", err);
    }

    setLoading(false);
  };

  /* ---------------- SUGGESTION CLICK ---------------- */
  const handleSuggestionClick = (text) => {
    setPrompt(text);
    getReply(text);
  };

  const handleDeleteAccount = async () => {
    const confirmDelete = window.confirm("Are you sure?");
    if (!confirmDelete) return;

    await fetch("http://localhost:8080/api/auth/delete-account", {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`
      }
    });

    localStorage.clear();
    setIsLoggedIn(false);
    setShowDashboard("dashboard");
  };

  /* ---------------- FETCH NOTIFICATIONS ---------------- */
  const fetchNotifications = async () => {
    try {
      const res = await fetch("http://localhost:8080/api/user/notifications", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`
        }
      });

      // ❌ जर error असेल तर json parse करू नको
      if (!res.ok) {
        console.log("API error:", res.status);
        return;
      }

      const data = await res.json();
      setNotifications(Array.isArray(data) ? data : []);

    } catch (err) {
      console.log("Fetch error:", err);
    }
  };

  /* ---------------- FILE UPLOAD ---------------- */
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // show loading message
    setPrevChats(prev => [
      ...prev,
      { role: "assistant", content: "Uploading file..." }
    ]);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("http://localhost:8080/api/upload", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`
        },
        body: formData
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error("Upload failed");
      }

      // replace loading message
      setPrevChats(prev => {
        const updated = [...prev];
        updated.pop();

        updated.push(
          { role: "user", content: data.fileUrl },
          { role: "assistant", content: data.aiResponse }
        );

        return updated;
      });

    } catch (err) {
      console.log(err);
    }
  };



  // const handleFileUpload = async (e) => {
  //   const file = e.target.files[0];
  //   if (!file) return;

  //   setPrevChats(prev => [
  //     ...prev,
  //     { role: "user", content: "Uploading file..." }
  //   ]);



  //   const formData = new FormData();
  //   formData.append("file", file);

  //   try {
  //     const res = await fetch("http://localhost:8080/api/upload", {
  //       method: "POST",
  //       headers: {
  //         Authorization: `Bearer ${localStorage.getItem("token")}`
  //       },
  //       body: formData
  //     });

  //     const data = await res.json();

  //     if (!res.ok) {
  //       alert("Upload failed");
  //       return;
  //     }

  //     setPrevChats(prev => [
  //       ...prev,
  //       { role: "user", content: data.fileUrl || "File uploaded" },
  //       { role: "assistant", content: data.aiResponse || "No AI response" }
  //     ]);

  //   } catch (err) {
  //     console.log(err);
  //   }
  // };
  /* ---------------- SHARE THREAD ---------------- */
  const handleShare = async () => {
    if (!currentThreadId) {
      alert("Start a chat first");
      return;
    }

    try {
      const res = await fetch(
        `http://localhost:8080/api/thread/share/${currentThreadId}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
          }
        }
      );

      const data = await res.json();

      if (!res.ok) {
        alert("Failed to create share link");
        return;
      }

      navigator.clipboard.writeText(data.shareLink);
      alert("Share link copied!");
    } catch (err) {
      console.log(err);
      alert("Error sharing thread");
    }
  };

  // newSocket.on("typing", () => {
  //   setIsTyping(true);

  //   setTimeout(() => setIsTyping(false), 1500);
  // });

  return (
    <div className="chat-window">

      {/* ---------------- HEADER ---------------- */}
      <div className="chat-header">


        <button onClick={() => {
          localStorage.setItem("currentPage", "dashboard");
          setShowDashboard("dashboard");
        }}>
          ← Back
        </button>

        <button onClick={handleNewChat}>
          New Chat
        </button>

        <button onClick={handleShare}>
          🔗 Share
        </button>


        {user?.role === "admin" && (
          <button onClick={() => navigate("/admin")}>
            🛠 Admin
          </button>
        )}


        <div className="notification-bell"
          style={{
            position: "relative",
            marginLeft: "10px",
            cursor: "pointer",
            fontSize: "20px"
          }}
          onClick={(e) => {
            e.stopPropagation(); // 🔥 IMPORTANT
            setShowNotifications(prev => !prev);
          }}
        >
          {/* onClick={() => setShowNotifications(!showNotifications)}
        > */}
          🔔

          {unreadCount > 0 && (
            <span style={{
              position: "absolute",
              top: "-5px",
              right: "-10px",
              background: "red",
              color: "white",
              borderRadius: "50%",
              padding: "2px 6px",
              fontSize: "12px"
            }}>
              {unreadCount}
            </span>
          )}

          {/* 🔥 DROPDOWN */}
          {showNotifications && (
            <div className="notification-dropdown">

              <h4>Notifications</h4>

              {notifications.length === 0 ? (
                <p>No notifications</p>
              ) : (
                notifications.map(n => (
                  <div
                    key={n._id}
                    className={`notification-item ${n.isRead ? "read" : "unread"}`}
                    onClick={async () => {
                      await fetch(
                        `http://localhost:8080/api/user/notification/read/${n._id}`,
                        {
                          method: "PUT",
                          headers: {
                            Authorization: `Bearer ${localStorage.getItem("token")}`
                          }
                        }
                      );
                      fetchNotifications();
                    }}
                  >
                    <p>{n.message}</p>
                    <small>{new Date(n.createdAt).toLocaleString()}</small>
                  </div>
                ))
              )}

            </div>
          )}
        </div>



        <div className="profile-wrapper">
          <div
            className="avatar"
            onClick={() => setShowProfile(!showProfile)}
          >
            {user?.name?.charAt(0).toUpperCase()}
          </div>

          {showProfile && (
            <div className="profile-dropdown">
              <div className="profile-info">
                <strong>{user?.name}</strong>
                <p>{user?.email}</p>
              </div>

              <div
                className="dropdown-item"
                onClick={() => {
                  localStorage.setItem("currentPage", "profile");
                  setShowDashboard("profile");
                }}
              >
                Edit Profile
              </div>
              <div
                className="dropdown-item logout"
                onClick={handleLogout}
              >
                Logout
              </div>
              <div
                className="dropdown-item"
                style={{ color: "red" }}
                onClick={handleDeleteAccount}
              >
                Delete Account
              </div>

            </div>
          )}
        </div>

      </div>

      {/* ---------------- MESSAGES ---------------- */}
      <div className="chat-messages">

        {safeChats.map((chat, index) => (
          <div key={index} className={`message ${chat.role}`}>

            {/* USER / AI LABEL */}
            <div className="message-header">
              {chat.role === "user" ? "You" : "SigmaGPT"}
              <span className="time">
                {new Date().toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit"
                })}
              </span>


            </div>
            {isTyping && (
              <div className="message assistant">
                <div className="typing">💬 SigmaGPT is typing...</div>
              </div>
            )}

            {/* CONTENT */}
            {chat.content === "Generating image..." ? (
              <div className="typing">⏳ Generating image...</div>

            ) : chat.content?.startsWith("http") ||
              chat.content?.startsWith("data:image") ? (

              <div className="image-box">
                <img src={chat.content} alt="generated" />

                <div className="image-actions">
                  <a href={chat.content} download="image.png">⬇ Download</a>
                  <button onClick={() => copyImage(chat.content)}>📋 Copy</button>
                </div>
              </div>

            ) : (
              <ReactMarkdown
                components={{
                  code({ inline, className, children }) {
                    const match = /language-(\w+)/.exec(className || "");
                    const codeString = String(children).replace(/\n$/, "");

                    if (!inline) {
                      return (
                        <div className="code-block">
                          <button onClick={() => copyCode(codeString)}>Copy</button>

                          <SyntaxHighlighter
                            style={oneDark}
                            language={match ? match[1] : "javascript"}
                            PreTag="div"
                          >
                            {codeString}
                          </SyntaxHighlighter>
                        </div>
                      );
                    }

                    return <code>{children}</code>;
                  }
                }}
              >
                {chat.content}
              </ReactMarkdown>
            )}
          </div>
        ))}
      </div>


      {isEmpty && (
        <>
          <div className="chat-empty">
            <div className="chat-icon">🎓</div>
            <h2>How can I help you today?</h2>
            <p>
              Ask about interview prep, DSA, aptitude, resume tips and more.
            </p>
          </div>

          <div className="suggestions">
            <button onClick={() => handleSuggestionClick("Mock interview question for TCS")}>
              Mock interview question
            </button>

            <button onClick={() => handleSuggestionClick("Explain recursion in DSA")}>
              Explain DSA concept
            </button>

            <button onClick={() => handleSuggestionClick("Give placement preparation roadmap")}>
              Placement preparation tips
            </button>
          </div>
        </>
      )}


      <div ref={bottomRef}></div>


      <div className="chat-input">
        {/* Hidden File Input */}
        <input
          type="file"
          id="fileInput"
          style={{ display: "none" }}
          onChange={handleFileUpload}
        />

        {/* Upload Button */}
        <button
          onClick={() => document.getElementById("fileInput").click()}
        >
          📎
        </button>


        <button
          className={`mic-btn ${isListening ? "listening" : ""}`}
          onClick={toggleMic}
          title="Dictate"
        >
          {isListening ? <FaMicrophoneSlash /> : <FaMicrophone />}
        </button>


        <input
          type="text"
          placeholder="Ask about placements, DSA, interviews..."
          value={prompt}
          disabled={loading}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && getReply()}
        />
        <button onClick={() => getReply()}>
          {loading ? "..." : "➤"}
        </button>
      </div>

      <div className="disclaimer">
        SigmaGPT may produce inaccurate information. Verify important details.
      </div>

    </div >
  );
}

export default ChatWindow;










