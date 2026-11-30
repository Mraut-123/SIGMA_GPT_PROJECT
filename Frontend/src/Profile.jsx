import { useEffect, useState } from "react";

function Profile(setShowDashboard) {

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    if (storedUser) {
      setName(storedUser.name);
      setEmail(storedUser.email);
    }
  }, []);

  const handleUpdate = async () => {
    const res = await fetch("http://localhost:8080/api/auth/update-profile", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`
      },
      body: JSON.stringify({ name })
    });

    const data = await res.json();

    if (res.ok) {
      localStorage.setItem("user", JSON.stringify(data.user));
      alert("Profile updated successfully");
    }
  };

  return (
    <div style={{ padding: "40px" }}>
<button
        onClick={()=>{
          localStorage.setItem("currentPage","dashboard");
          setShowDashboard("dashboard");
        }}
      >
        ← Back
      </button>


      <h2>Edit Profile</h2>

      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <input value={email} disabled />

      <button onClick={handleUpdate}>
        Save Changes
      </button>
    </div>
  );
}

export default Profile;
