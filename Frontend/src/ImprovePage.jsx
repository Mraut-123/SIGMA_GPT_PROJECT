import { useEffect, useState } from "react";

function ImprovePage({ setShowDashboard }) {

    const [data, setData] = useState([]);

    useEffect(() => {
        fetch("http://localhost:8080/api/improve", {
            headers: {
                Authorization: `Bearer ${localStorage.getItem("token")}`
            }
        })
            .then(res => res.json())
            .then(setData);
    }, []);

    return (
        <div style={{ padding: "20px" }}>

            <button onClick={() => {
                localStorage.setItem("currentPage", "dashboard");
                setShowDashboard("dashboard");
            }}>
                ← Back
            </button>

            <h2>📈 Areas to Improve</h2>
            <button onClick={() => {
                localStorage.setItem("autoPrompt",
                    "Suggest how to improve DSA, communication and projects for placement"
                );
                setShowDashboard("chat");
            }}>
                Ask AI Suggestions
            </button>

            {data.map((item, i) => (
                <div key={i} style={{
                    padding: "10px",
                    margin: "10px 0",
                    background: "#f5f5f5",
                    borderRadius: "8px"
                }}>
                    <b>{item.skill}</b> - {item.level}
                </div>
            ))}

        </div>
    );
}

export default ImprovePage;



// function ImprovePage({ setShowDashboard }) {

// const improvements = [
// { area:"DSA", message:"Practice Recursion and Sliding Window" },
// { area:"Aptitude", message:"Improve Time & Work problems" },
// { area:"Resume", message:"Add more project details" },
// { area:"Interview", message:"Practice mock interviews" }
// ];

// return(

// <div className="page-container">

// <button onClick={()=>setShowDashboard("dashboard")}>
// ← Back
// </button>

// <h2>Functional Areas to Improve</h2>

// <ul>

// {improvements.map((item,i)=>(

// <li key={i}>
// <strong>{item.area}</strong> : {item.message}
// </li>

// ))}

// </ul>

// </div>

// )

// }

// export default ImprovePage;