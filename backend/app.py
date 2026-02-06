from flask import Flask, jsonify, request
from flask_cors import CORS
import sqlite3




app = Flask(__name__)
CORS(app)

DATABASE = "database.db"
def get_db_connection():
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS notes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        title TEXT,
        content TEXT
    )
    """)

    conn.commit()
    conn.close()

init_db()


@app.route("/")
def home():
    return jsonify({"message": "Notes App Backend is Running"})

@app.route("/register", methods=["POST"])
def register():
    data = request.json
    email = data["email"]
    password = data["password"]

    conn = get_db_connection()
    cursor = conn.cursor()

    try:
        cursor.execute(
            "INSERT INTO users (email, password) VALUES (?, ?)",
            (email, password)
        )
        conn.commit()
        return jsonify({"message": "User registered successfully"})
    except:
        return jsonify({"error": "User already exists"}), 400

@app.route("/login", methods=["POST"])
def login():
    data = request.json
    email = data["email"]
    password = data["password"]

    conn = get_db_connection()
    user = conn.execute(
        "SELECT * FROM users WHERE email = ? AND password = ?",
        (email, password)
    ).fetchone()

    conn.close()

    if user:
        return jsonify({"user_id": user["id"]})
    else:
        return jsonify({"error": "Invalid credentials"}), 401

@app.route("/add-note", methods=["POST"])
def add_note():
    data = request.json
    user_id = data["user_id"]
    title = data["title"]
    content = data["content"]

    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute(
        "INSERT INTO notes (user_id, title, content) VALUES (?, ?, ?)",
        (user_id, title, content)
    )

    conn.commit()
    conn.close()

    return jsonify({"message": "Note added successfully"})

@app.route("/notes/<int:user_id>", methods=["GET"])
def get_notes(user_id):
    conn = get_db_connection()
    notes = conn.execute(
        "SELECT id, title, content FROM notes WHERE user_id = ?",
        (user_id,)
    ).fetchall()

    conn.close()

    notes_list = []
    for note in notes:
        notes_list.append({
            "id": note["id"],
            "title": note["title"],
            "content": note["content"]
        })

    return jsonify(notes_list)

@app.route("/update-note/<int:note_id>", methods=["PUT"])
def update_note(note_id):
    data = request.json
    title = data["title"]
    content = data["content"]

    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute(
        "UPDATE notes SET title = ?, content = ? WHERE id = ?",
        (title, content, note_id)
    )

    conn.commit()
    conn.close()

    return jsonify({"message": "Note updated successfully"})

@app.route("/delete-note/<int:note_id>", methods=["DELETE"])
def delete_note(note_id):
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("DELETE FROM notes WHERE id = ?", (note_id,))

    conn.commit()
    conn.close()

    return jsonify({"message": "Note deleted successfully"})


if __name__ == "__main__":
    app.run(debug=True)
