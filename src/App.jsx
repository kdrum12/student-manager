import { useEffect, useState } from "react";
import "./App.css";

const API = "https://jsonplaceholder.typicode.com/posts";

function App() {
  const [students, setStudents] = useState([]);
  const [name, setName] = useState("");
  const [course, setCourse] = useState("");
  const [email, setEmail] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  // READ: Fetch students
  useEffect(() => {
    fetch(`${API}?_limit=10`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch students");
        return res.json();
      })
      .then((data) => {
        setStudents(
          data.map((item) => ({
            id: item.id,
            name: item.title,
            course: item.body,
            email: `student${item.id}@example.com`,
          }))
        );
      })
      .catch((error) => setMessage(error.message))
      .finally(() => setLoading(false));
  }, []);

  // CREATE AND UPDATE
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    const student = { name, course, email };

    try {
      if (editingId !== null) {
        const res = await fetch(`${API}/${editingId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title: name,
            body: course,
            userId: 1,
          }),
        });

        if (!res.ok) throw new Error("Update failed");

        setStudents((prev) =>
          prev.map((item) =>
            item.id === editingId
              ? { ...item, ...student }
              : item
          )
        );

        setMessage("Student updated successfully!");
      } else {
        const res = await fetch(API, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title: name,
            body: course,
            userId: 1,
          }),
        });

        if (!res.ok) throw new Error("Creation failed");

        const data = await res.json();

        setStudents((prev) => [
          { id: data.id, ...student },
          ...prev,
        ]);

        setMessage("Student added successfully!");
      }

      resetForm();
    } catch (error) {
      setMessage(error.message);
    }
  };

  // EDIT
  const handleEdit = (student) => {
    setName(student.name);
    setCourse(student.course);
    setEmail(student.email);
    setEditingId(student.id);
    setMessage("");
  };

  // DELETE
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this student?")) return;

    try {
      const res = await fetch(`${API}/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Delete failed");

      setStudents((prev) =>
        prev.filter((student) => student.id !== id)
      );

      setMessage("Student deleted successfully!");
    } catch (error) {
      setMessage(error.message);
    }
  };

  // RESET FORM
  const resetForm = () => {
    setName("");
    setCourse("");
    setEmail("");
    setEditingId(null);
  };

  // SEARCH
  const filteredStudents = students.filter((student) =>
    `${student.name} ${student.course} ${student.email}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="app">
      <header>
        <h1>Student Manager</h1>
        <p>Manage your students with React CRUD</p>
      </header>

      <main>
        <section className="form-card">
          <h2>
            {editingId !== null ? "Edit Student" : "Add New Student"}
          </h2>

          <form onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Student name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <input
              type="text"
              placeholder="Course"
              value={course}
              onChange={(e) => setCourse(e.target.value)}
              required
            />

            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <button className="submit-btn" type="submit">
              {editingId !== null ? "Update Student" : "Add Student"}
            </button>

            {editingId !== null && (
              <button
                className="cancel-btn"
                type="button"
                onClick={resetForm}
              >
                Cancel
              </button>
            )}
          </form>

          {message && <p className="message">{message}</p>}
        </section>

        <section className="list-card">
          <div className="list-heading">
            <h2>Student Records</h2>
            <span>{students.length} Students</span>
          </div>

          <input
            className="search"
            type="search"
            placeholder="Search students..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {loading ? (
            <p>Loading students...</p>
          ) : filteredStudents.length === 0 ? (
            <p>No students found.</p>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Course</th>
                    <th>Email</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredStudents.map((student) => (
                    <tr key={student.id}>
                      <td>{student.id}</td>
                      <td>{student.name}</td>
                      <td>{student.course}</td>
                      <td>{student.email}</td>

                      <td>
                        <div className="actions">
                          <button
                            className="edit-btn"
                            onClick={() => handleEdit(student)}
                          >
                            Edit
                          </button>

                          <button
                            className="delete-btn"
                            onClick={() => handleDelete(student.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      <footer>
        Student Manager | React CRUD Application
      </footer>
    </div>
  );
}

export default App;