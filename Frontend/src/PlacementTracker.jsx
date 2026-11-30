import { useState, useEffect } from "react";
import "./PlacementTracker.css";
import { io } from "socket.io-client";
import { useRef } from "react";

function PlacementTracker({ setShowDashboard }) {

    const [applications, setApplications] = useState([]);
    const [search, setSearch] = useState("");
    const socketRef = useRef(null);

    const addApplication = async () => {
        const company = prompt("Enter Company Name");
        if (!company) return;

        const res = await fetch("http://localhost:8080/api/placement", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${localStorage.getItem("token")}`
            },
            body: JSON.stringify({ company })
        });

        // const data = await res.json();

        // setApplications(prev => [data, ...prev]);
    };


    const updateStatus = async (id, status) => {

        const res = await fetch(
            `http://localhost:8080/api/placement/${id}`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("token")}`
                },
                body: JSON.stringify({ status })
            }
        );

        //const updated = await res.json();

        // setApplications(prev =>
        //     prev.map(p => (p._id === id ? updated : p))
        // );
    };

    // 🔍 Filter
    const filtered = applications.filter(app =>
        app.company.toLowerCase().includes(search.toLowerCase())
    );

    // 📊 Stats
    const total = applications.length;
    const applied = applications.filter(a => a.status === "Applied").length;
    const interview = applications.filter(a => a.status === "Interview").length;
    const offer = applications.filter(a => a.status === "Offer").length;
    useEffect(() => {

        // 🔌 connect socket
        socketRef.current = io("http://localhost:8080");

        // 📥 fetch initial data
        const fetchData = async () => {
            const res = await fetch("http://localhost:8080/api/placement", {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("token")}`
                }
            });

            const data = await res.json();
            setApplications(data);
        };

        fetchData();

        // 🟢 NEW placement
        socketRef.current.on("newPlacement", (data) => {
            setApplications(prev => {
                const exists = prev.find(p => p._id === data._id);
                if (exists) return prev;
                return [data, ...prev];
            });
        });

        // 🟡 UPDATE
        socketRef.current.on("updatePlacement", (data) => {
            setApplications(prev =>
                prev.map(p => (p._id === data._id ? data : p))
            );
        });

        // 🔴 DELETE
        socketRef.current.on("deletePlacement", (id) => {
            setApplications(prev =>
                prev.filter(p => p._id !== id)
            );
        });

        // cleanup
        return () => {
            socketRef.current.disconnect();
        };

    }, []);

    return (
        <div className="placement-container">

            <button onClick={() => {
                localStorage.setItem("currentPage", "dashboard");
                setShowDashboard("dashboard");
            }}>
                ← Back
            </button>

            <h2>📊 Placement Tracker</h2>

            {/* 🔍 Search */}
            <input
                type="text"
                placeholder="Search company..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="search-box"
            />

            {/* 📊 Cards */}
            <div className="cards">
                <div className="card">Total: {total}</div>
                <div className="card">Applied: {applied}</div>
                <div className="card">Interview: {interview}</div>
                <div className="card">Offer: {offer}</div>
            </div>

            {/* ➕ Add */}
            <button onClick={addApplication} className="add-btn">
                + Add Application
            </button>

            {/* 📋 Table */}
            <table className="placement-table">
                <thead>
                    <tr>
                        <th>Company</th>
                        <th>Status</th>
                        <th>Date</th>
                    </tr>
                </thead>

                <tbody>
                    {filtered.map((app, i) => (
                        <tr key={i}>
                            <td>{app.company}</td>

                            <td>
                                <select
                                    value={app.status}
                                    onChange={(e) => updateStatus(app._id, e.target.value)}
                                    className={`status ${app.status}`}
                                >
                                    <option>Applied</option>
                                    <option>Interview</option>
                                    <option>Offer</option>
                                    <option>Rejected</option>
                                </select>
                            </td>

                            <td>{app.date}</td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {/* 📈 Progress */}
            <div className="progress">
                <p>Offers Progress</p>
                <progress value={offer} max={total}></progress>
            </div>

        </div>
    );
}

export default PlacementTracker;

