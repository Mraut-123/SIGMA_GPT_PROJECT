
import illustration from "./assets/coding.svg.svg";
import "./Login.css";
import { useState } from "react";
//import ForgotPassword from "./ForgotPassword";

import { useNavigate } from "react-router-dom";

function Login({ setIsLoggedIn, setIsRegistering }) {
const [email, setEmail] = useState("");
const [password, setPassword] = useState("");
const [isForgot, setIsForgot] = useState(false);
const navigate = useNavigate();


  const quotes = [
    "Success doesn’t come to you, you go to it.",
    "Dream big. Start small. Act now.",
    "Your placement is closer than you think.",
    "Consistency beats talent every time.",
    "Prepare like your future depends on it — because it does.",
    "Every interview is one step closer to success."
  ];

  const [currentQuote, setCurrentQuote] = useState(quotes[0]);
  const changeQuote = () => {
    const randomIndex = Math.floor(Math.random() * quotes.length);
    setCurrentQuote(quotes[randomIndex]);
  };

const handleLogin = async () => {

    if (!email || !password) {
      alert("Please enter email and password");
      return;
    }

    try {
      const res = await fetch("http://localhost:8080/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email: email,
          password: password
        })
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.error || "Login failed");
        return;
      }

      // localStorage.setItem("token", data.token);
      // setIsLoggedIn(true);
      localStorage.setItem("token", data.token);
localStorage.setItem("user", JSON.stringify(data.user)); // ADD THIS
setIsLoggedIn(true);


      //navigate("/dashboard");

    } catch (err) {
      console.log(err);
      alert("Server error");
    }
  };


   return(
    <div className="login-container">
      <div className="left-panel">
        <div className="logo-section">
          <div className="logo-icon">🎓</div>
          <div>
            <h3>SigmaGPT</h3>
            <span>STUDENT PLACEMENT PREPARATION</span>
          </div>
        </div>
        <h2>Welcome back !</h2>
        <p>Sign in to continue your preparation journey</p>
        <input type="email" placeholder="you@college.edu" value={email}
  onChange={(e) => setEmail(e.target.value)} />
        <input type="password" placeholder="********" value={password}
  onChange={(e) => setPassword(e.target.value)}/>
<button onClick={handleLogin}>Sign In</button>

<p
  style={{ cursor: "pointer", color: "#2563eb", marginTop: "8px" }}
 // onClick={() => setIsForgot(true)}
 onClick={() => {
    console.log("Navigating to forgot password");
    navigate("/forgot-password");
  }}
>

  Forgot Password?
</p>



        <p style={{ marginTop: "10px" }}>
          Don’t have an account?{" "}
          <span style={{ color: "blue", cursor: "pointer" }} onClick={() => setIsRegistering(true)}>
            Register
          </span>
        </p>
      </div>
      <div className="right-panel">
        <div className="right-content">
          <img src={illustration} alt="placement illustration" />
          <h1>FOR PLACEMENT PREP</h1>
          <div className="quote-box" onClick={changeQuote}>
            <p>"{currentQuote}"</p>
            <span>Tap here to inspire yourself ✨</span>
          </div>
        </div>
      </div>
    </div>
   );
}

export default Login;


