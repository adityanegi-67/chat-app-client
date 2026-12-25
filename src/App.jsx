import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/Home.jsx";
import Login from "./pages/login.jsx";
import SetUsername from "./pages/setUsername.jsx";
import Chat from "./pages/chat.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import RequireAuth from "./components/RequireAuth.jsx";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route
          path="/set-username"
          element={
            <RequireAuth>
              <SetUsername />
            </RequireAuth>
          }
        />
        <Route
          path="/chat"
          element={
            <ProtectedRoute>
              <Chat />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
