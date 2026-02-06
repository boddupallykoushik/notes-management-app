import { useState, useEffect } from "react";


function App() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [notes, setNotes] = useState([]);

  const handleLogin = () => {
    fetch("http://localhost:5000/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        email: email,
        password: password
      })
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.user_id) {
          localStorage.setItem("user_id", data.user_id);
          setIsLoggedIn(true);
        } else {
          alert("Login failed");
        }
      });
  };
  const handleLogout = () => {
  localStorage.removeItem("user_id");
  setIsLoggedIn(false);
  setNotes([]);
  setEmail("");
  setPassword("");
};

  const handleAddNote = () => {
  const userId = localStorage.getItem("user_id");

  fetch("http://localhost:5000/add-note", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      user_id: userId,
      title: title,
      content: content
    })
  })

  
    .then((response) => response.json())
    .then(() => {
  setTitle("");
  setContent("");

  const userId = localStorage.getItem("user_id");
  fetch(`http://localhost:5000/notes/${userId}`)
    .then((response) => response.json())
    .then((data) => setNotes(data));
});

};

  const handleDeleteNote = (noteId) => {
  fetch(`http://localhost:5000/delete-note/${noteId}`, {
    method: "DELETE"
  })
    .then((response) => response.json())
    .then(() => {
      const userId = localStorage.getItem("user_id");
      fetch(`http://localhost:5000/notes/${userId}`)
        .then((response) => response.json())
        .then((data) => setNotes(data));
    });
};


  useEffect(() => {
  if (isLoggedIn) {
    const userId = localStorage.getItem("user_id");

    fetch(`http://localhost:5000/notes/${userId}`)
      .then((response) => response.json())
      .then((data) => {
        setNotes(data);
      });
  }
}, [isLoggedIn]);


  return (
    <div style={{ padding: "40px" }}>
      {!isLoggedIn ? (
        <>
          <h2>Login</h2>

          <div>
            <label>Email</label><br />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <br />

          <div>
            <label>Password</label><br />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <br />

          <button onClick={handleLogin}>Login</button>
        </>
      ) : (
  <>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
  <h2>My Notes</h2>
  <button
    onClick={handleLogout}
    style={{
      padding: "6px 10px",
      backgroundColor: "#555",
      color: "white",
      border: "none",
      cursor: "pointer"
    }}
  >
    Logout
  </button>
</div>


    <div>
      <input
  type="text"
  placeholder="Note title"
  value={title}
  onChange={(e) => setTitle(e.target.value)}
      />

    </div>

    <br />

    <div>
      <textarea
  placeholder="Note content"
  rows="4"
  cols="40"
  value={content}
  onChange={(e) => setContent(e.target.value)}
/>

    </div>

    <br />

    <button onClick={handleAddNote}>Add Note</button>
    <hr />

<h3>Your Notes</h3>

{notes.length === 0 ? (
  <p>No notes yet</p>
) : (
  <ul>
    {notes.map((note) => (
  <li key={note.id} style={{ marginBottom: "10px" }}>
    <strong>{note.title}</strong>
    <br />
    {note.content}
    <br />
    <button onClick={() => handleDeleteNote(note.id)}>
      Delete
    </button>
  </li>
))}

  </ul>
)}

  </>
  
)}

    </div>
  );
}

export default App;
