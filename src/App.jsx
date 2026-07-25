import { BrowserRouter, Routes, Route } from "react-router-dom"
import Login from "./pages/login.jsx"
import SetUsername from "./pages/setUsername.jsx"
import Chat from "./pages/chat.jsx"
import ProtectedRoute from "./components/ProtectedRoute.jsx"
import RequireAuth from "./components/RequireAuth.jsx"

function App(){
  console.log("render check 1....2.....3")
  return(
    <BrowserRouter>
      <Routes>
        <Route path='/login' element={<Login />} />
        <Route
          path="/set-username"
          element={
            <RequireAuth>
              <SetUsername />
            </RequireAuth>
            }
        />
        <Route path='/chat' element={
          <ProtectedRoute>
            <Chat />
          </ProtectedRoute>} />
      </Routes>
    </BrowserRouter>
  )
}
export default App