import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../api/axios.jsx";
import { useAuth } from "../context/authContext.jsx";
console.log("rendering set username")

function SetUsername() {
  const [username, setUsernameInput] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { user, login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const res = await axiosInstance.patch("/users/username", { username });
      const updatedUser = res.data.data.user;

      const token = localStorage.getItem("token");
      login(token, updatedUser);

      navigate("/chat");
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    }
  };
  console.log("set username before return render")
  return (
    <div style={{ display: "flex", justifyContent: "center", marginTop: "100px" }}>
      <form onSubmit={handleSubmit}>
        <h2>Choose a username</h2>
        <input
          type="text"
          value={username}
          onChange={(e) => setUsernameInput(e.target.value)}
          placeholder="Enter a username"
          required
        />
        <button type="submit">Continue</button>
        {error && <p style={{ color: "red" }}>{error}</p>}
      </form>
    </div>
  );
}

export default SetUsername;