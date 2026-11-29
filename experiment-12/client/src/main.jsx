import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

function App() {
  const [books, setBooks] = useState([]);
  const [form, setForm] = useState({ title: "", author: "", year: "" });
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("Loading your collection…");
  const [busy, setBusy] = useState(false);

  async function loadBooks() {
    try {
      const response = await fetch("/api/books");
      if (!response.ok) throw new Error("Could not load books.");
      const data = await response.json();
      setBooks(data);
      setMessage(data.length ? "" : "Your shelf is empty. Add the first book.");
    } catch (error) {
      setMessage(error.message + " Make sure the API and MongoDB connection are running.");
    }
  }

  useEffect(() => { loadBooks(); }, []);

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  function beginEdit(book) {
    setEditingId(book._id);
    setForm({ title: book.title, author: book.author, year: book.year || "" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setEditingId(null);
    setForm({ title: "", author: "", year: "" });
  }

  async function saveBook(event) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    const payload = { ...form, year: form.year ? Number(form.year) : null };
    try {
      const response = await fetch(editingId ? "/api/books/" + editingId : "/api/books", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const result = response.status === 204 ? null : await response.json();
      if (!response.ok) throw new Error(result.message || "Could not save the book.");
      resetForm();
      await loadBooks();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function removeBook(id) {
    if (!window.confirm("Remove this book from your collection?")) return;
    try {
      const response = await fetch("/api/books/" + id, { method: "DELETE" });
      if (!response.ok) throw new Error("Could not remove the book.");
      await loadBooks();
    } catch (error) {
      setMessage(error.message);
    }
  }

  return (
    <div className="page-shell">
      <header className="topbar">
        <a className="brand" href="/">BOOKSHELF <span> / EXPERIMENT 12</span></a>
        <span className="stack-label">MONGODB · EXPRESS · REACT · NODE</span>
      </header>

      <main>
        <section className="hero">
          <p className="eyebrow">A FULL-STACK COLLECTION</p>
          <h1>Stories worth<br /><em>keeping.</em></h1>
          <p className="hero-copy">A small digital bookshelf. Add a title, keep your collection in MongoDB, and manage every entry from one simple page.</p>
          <div className="hero-count"><strong>{String(books.length).padStart(2, "0")}</strong><span>BOOKS ON YOUR SHELF</span></div>
        </section>

        <section className="workspace">
          <form className="book-form" onSubmit={saveBook}>
            <p className="eyebrow">{editingId ? "EDIT A BOOK" : "ADD TO YOUR SHELF"}</p>
            <h2>{editingId ? "Update details" : "New entry"}</h2>
            <label>Book title<input name="title" value={form.title} onChange={updateField} placeholder="The name on the cover" maxLength="120" required /></label>
            <label>Author<input name="author" value={form.author} onChange={updateField} placeholder="Who wrote it?" maxLength="100" required /></label>
            <label>Year <span className="optional">(optional)</span><input name="year" type="number" min="1" max="2100" value={form.year} onChange={updateField} placeholder="e.g. 2024" /></label>
            <div className="form-actions">
              <button className="primary-button" disabled={busy}>{busy ? "Saving…" : editingId ? "Save changes" : "Add book"} <span aria-hidden="true">↗</span></button>
              {editingId && <button className="cancel-button" type="button" onClick={resetForm}>Cancel</button>}
            </div>
          </form>

          <section className="collection" aria-labelledby="collection-title">
            <div className="collection-heading"><div><p className="eyebrow">YOUR LIBRARY</p><h2 id="collection-title">The collection</h2></div><span>{books.length} {books.length === 1 ? "BOOK" : "BOOKS"}</span></div>
            {message && <p className="message" role="status">{message}</p>}
            <div className="book-list">
              {books.map((book, index) => (
                <article className="book-row" key={book._id}>
                  <span className="book-number">{String(index + 1).padStart(2, "0")}</span>
                  <div className="book-info"><h3>{book.title}</h3><p>{book.author}{book.year ? " · " + book.year : ""}</p></div>
                  <div className="book-actions"><button type="button" onClick={() => beginEdit(book)} aria-label={"Edit " + book.title}>Edit</button><button type="button" onClick={() => removeBook(book._id)} aria-label={"Delete " + book.title}>Delete</button></div>
                </article>
              ))}
            </div>
          </section>
        </section>
      </main>

      <footer><span>WEB DESIGNING LAB / EXPERIMENT 12</span><span>React interface · Express API · MongoDB database</span></footer>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
