import { useEffect, useState } from "react";



function DrivesPage({ setShowDashboard }) {

    const [drives, setDrives] = useState([]);
    const [applied, setApplied] = useState([]);
    const [search, setSearch] = useState("");


    const applyDrive = (id) => {
        setApplied(prev => [...prev, id]);
    };
    const filtered = drives.filter(d =>
        d.company?.toLowerCase().includes(search.toLowerCase())
    );

    useEffect(() => {
        const fetchDrives = async () => {
            // const res = await fetch("http://localhost:8080/api/drives");
            const data = await res.json();

            console.log("DRIVES:", data); // 👈 ADD THIS
            setDrives(data);
        };

        fetchDrives();
    }, []);
    useEffect(() => {
        setDrives([
            { _id: "1", company: "TCS", date: "20 Aug", package: "7 LPA" }
        ]);
    }, []);

    return (

        <div className="page-container">
            {/* 
            <button onClick={() => setShowDashboard("currentPage","dashboard")}>
                ← Back
            </button> */}
            <button onClick={() => {
                localStorage.setItem("currentPage", "dashboard");
                setShowDashboard("dashboard");
            }}>
                ← Back
            </button>

            <h2>Upcoming Campus Drives</h2>
            <input
                type="text"
                placeholder="Search company..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
            />
            <table>

                <thead>
                    <tr >
                        <th>Company</th>
                        <th>Date</th>
                        <th>Package</th>
                        <th>Action</th>
                    </tr>
                </thead>

                <tbody>
                    {filtered.map((d, i) => (

                        <tr key={d._id || i}>
                            <td>{d.company}</td>
                            <td>{d.date}</td>
                            <td>{d.package}</td>

                            <td>
                                <button
                                    onClick={() => applyDrive(d._id)}
                                    disabled={applied.includes(d._id)}
                                >
                                    {applied.includes(d._id) ? "Applied ✅" : "Apply"}
                                </button>
                            </td>
                        </tr>

                    ))}
                </tbody>

            </table>
        </div>

    );

}

export default DrivesPage;