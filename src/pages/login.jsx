import { GoogleLogin } from "@react-oauth/google";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../api/axios.jsx";
import { useAuth } from "../context/authContext.jsx";

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSuccess = async (credentialResponse) => {
    try {
      const res = await axiosInstance.post("/auth/google", {
        idToken: credentialResponse.credential,
      });

      const { token, user, needsUsername } = res.data.data;
      login(token, user);

      navigate(needsUsername ? "/set-username" : "/chat");
    } catch (err) {
      console.error("Login failed:", err);
    }
  };

  return (
    <div style={{ display: "flex", justifyContent: "center", marginTop: "100px" }}>
      <GoogleLogin
        onSuccess={handleSuccess}
        onError={() => console.log("Google Login Failed")}
      />
    </div>
  );
}

export default Login;