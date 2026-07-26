import { useState, useEffect } from "react"
import axiosInstance from "../api/axios.jsx"

function UserList({onSelectUser, selectedUserId}){
    const [users, setUsers] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchUsers = async () => {
            try{
                const res = await axiosInstance.get("/users")
                setUsers(res.data.data)
            }
            catch(err){
                console.error("Failed to fetch users : ", err)
            }
            finally{
                setLoading(false)
            }
        }

        fetchUsers()
    }, [] )

    if(loading) return <p>Loading Users . . . </p>

    return (
        <div style={{ width: "250px", borderRight: "1px solid #ccc", padding: "10px" }}>
      <h3>Users</h3>
      {users.length === 0 && <p>No other users yet.</p>}
      {users.map((u) => (
        <div
          key={u._id}
          onClick={() => onSelectUser(u)}
          style={{
            padding: "10px",
            cursor: "pointer",
            backgroundColor: selectedUserId === u._id ? "#eee" : "transparent",
          }}
        >
          {u.username}
        </div>
      ))}
    </div>
    )
}

export default UserList