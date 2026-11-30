import { useEffect, useState } from "react";
import "./Admin.css";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer
} from "recharts";

function Admin() {

  const [users, setUsers] = useState([]);
  const [threads, setThreads] = useState([]);
  const [stats, setStats] = useState({});
  const [search, setSearch] = useState("");
  const [analytics, setAnalytics] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [message, setMessage] = useState("");
  const [selectedUserId, setSelectedUserId] = useState("");


  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchUsers();
    fetchThreads();
    fetchStats();
    fetchAnalytics();
  }, []);

  const fetchUsers = async () => {
    const res = await fetch("http://localhost:8080/api/admin/users", {
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();
    setUsers(data);
  };

  const fetchThreads = async () => {
    const res = await fetch("http://localhost:8080/api/admin/threads", {
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();
    setThreads(data);
  };

  const fetchStats = async () => {
    const res = await fetch("http://localhost:8080/api/admin/stats", {
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();
    setStats(data);
  };

  const fetchAnalytics = async () => {
    try {
      const res = await fetch("http://localhost:8080/api/admin/analytics", {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!res.ok) throw new Error("API error");

      const data = await res.json();
      setAnalytics(data);
    } catch {
      // fallback data
      setAnalytics([
        { date: "Mon", users: 2, threads: 5 },
        { date: "Tue", users: 4, threads: 8 },
        { date: "Wed", users: 6, threads: 10 }
      ]);
    }
  };

  const deleteUser = async (id) => {
    if (!window.confirm("Delete this user?")) return;

    await fetch(`http://localhost:8080/api/admin/user/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` }
    });

    fetchUsers();
  };

  const deleteThread = async (id) => {
    await fetch(`http://localhost:8080/api/admin/thread/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` }
    });
    fetchThreads();
  };

  const blockUser = async (id) => {
    if (!window.confirm("Block this user?")) return;

    await fetch(`http://localhost:8080/api/admin/user/block/${id}`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${token}` }
    });

    fetchUsers();
  };

  const unblockUser = async (id) => {
    await fetch(`http://localhost:8080/api/admin/user/unblock/${id}`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${token}` }
    });
    fetchUsers();
  };

  const filteredUsers = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase())
  );

  const sendNotification = async () => {

    if (!selectedUserId || !message) {
      alert("Select user and enter message");
      return;
    }

    await fetch("http://localhost:8080/api/admin/notify", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        userId: selectedUserId,
        message
      })
    });

    alert("Notification sent");
    setMessage("");
  };


  const sendToAll = async () => {
    await fetch("http://localhost:8080/api/admin/notify-all", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`
      },
      body: JSON.stringify({ message })
    });

    alert("Notification sent!");
  };


  return (
    <div className="admin-container">

      {/* Sidebar */}
      <div className="sidebar">
        <h2>Admin</h2>

        <button>Dashboard</button>
        <button>Users</button>
        <button>Threads</button>

        <button className="logout"
          onClick={() => {
            localStorage.removeItem("token");
            window.location.href = "/";
          }}>
          Logout
        </button>
      </div>

      {/* Main */}
      <div className="main-content">

        <h1>Admin Dashboard</h1>

        {/* Stats */}
        <div className="stats">
          <div className="card">
            <h4>Total Users</h4>
            <h1>{stats.totalUsers || 0}</h1>
          </div>

          <div className="card">
            <h4>Total Threads</h4>
            <h1>{stats.totalThreads || 0}</h1>
          </div>
        </div>

        {/* Analytics */}
        <h2 style={{ marginTop: "30px" }}>Analytics</h2>

        <div style={{ height: "300px", background: "white", padding: "20px", borderRadius: "10px" }}>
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
        </div>

        {/* Search */}
        <input
          className="search"
          placeholder="Search user..."
          onChange={(e) => setSearch(e.target.value)}
        />
        <h2>Send Notification</h2>

        <select onChange={(e) => setSelectedUserId(e.target.value)}>
          <option value="">Select User</option>
          {users.map(u => (
            <option key={u._id} value={u._id}>
              {u.name}
            </option>
          ))}
        </select>

        <input
          type="text"
          placeholder="Enter message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />

        <button onClick={sendNotification}>
          Send
        </button>
        <div style={{ marginTop: "20px" }}>
          <h3>Send Notification</h3>

          <input
            type="text"
            placeholder="Enter message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />

          <button onClick={sendToAll}>
            Send to All Users
          </button>
        </div>

        {/* Users */}
        <h2>Users</h2>

        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {filteredUsers.map(user => (
              <tr
                key={user._id}
                onClick={() => setSelectedUser(user)}
                style={{ cursor: "pointer" }}
              >
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>{user.isBlocked ? "🚫 Blocked" : "✅ Active"}</td>

                <td>
                  {user.isBlocked ? (
                    <button onClick={(e) => { e.stopPropagation(); unblockUser(user._id); }}>
                      Unblock
                    </button>
                  ) : (
                    <button onClick={(e) => { e.stopPropagation(); blockUser(user._id); }}>
                      Block
                    </button>
                  )}

                  <button onClick={(e) => { e.stopPropagation(); deleteUser(user._id); }}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Threads */}
        <h2 style={{ marginTop: "40px" }}>Threads</h2>

        <div className="threads">
          {threads.map(thread => (
            <div className="thread-card" key={thread._id}>
              <p>{thread._id}</p>
              <button onClick={() => deleteThread(thread._id)}>Delete</button>
            </div>
          ))}
        </div>

      </div>

      {/* 🔥 MODAL (Correct place) */}
      {selectedUser && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>User Details</h2>
            <p><b>Name:</b> {selectedUser.name}</p>
            <p><b>Email:</b> {selectedUser.email}</p>
            <p><b>Status:</b> {selectedUser.isBlocked ? "Blocked 🚫" : "Active ✅"}</p>
            <p>
              <b>Joined:</b>{" "}
              {selectedUser.createdAt
                ? new Date(selectedUser.createdAt).toLocaleDateString()
                : "N/A"}
            </p>

            <button onClick={() => setSelectedUser(null)}>Close</button>
          </div>
        </div>
      )}

    </div>
  );
}

export default Admin;

