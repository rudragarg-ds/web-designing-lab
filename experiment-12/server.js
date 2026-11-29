import "dotenv/config";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import mongoose from "mongoose";
import Book from "./models/Book.js";

const app = express();
const port = Number(process.env.PORT) || 8080;
const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const clientBuild = path.join(currentDirectory, "dist");

app.disable("x-powered-by");
app.use(express.json({ limit: "20kb" }));

app.get("/api/health", (request, response) => {
  response.json({ status: "ok", database: mongoose.connection.readyState === 1 ? "connected" : "disconnected" });
});

app.get("/api/books", async (request, response) => {
  const books = await Book.find().sort({ createdAt: -1 }).lean();
  response.json(books);
});

app.post("/api/books", async (request, response) => {
  const book = await Book.create({
    title: request.body.title,
    author: request.body.author,
    year: request.body.year || null
  });
  response.status(201).json(book);
});

app.patch("/api/books/:id", async (request, response) => {
  const book = await Book.findByIdAndUpdate(
    request.params.id,
    {
      title: request.body.title,
      author: request.body.author,
      year: request.body.year || null
    },
    { new: true, runValidators: true }
  );
  if (!book) return response.status(404).json({ message: "Book not found." });
  response.json(book);
});

app.delete("/api/books/:id", async (request, response) => {
  const book = await Book.findByIdAndDelete(request.params.id);
  if (!book) return response.status(404).json({ message: "Book not found." });
  response.status(204).end();
});

app.use("/api", (request, response) => {
  response.status(404).json({ message: "API route not found." });
});

app.use(express.static(clientBuild));
app.get(/.*/, (request, response) => {
  response.sendFile(path.join(clientBuild, "index.html"));
});

app.use((error, request, response, next) => {
  if (error.name === "ValidationError" || error.name === "CastError" || error instanceof SyntaxError) {
    return response.status(400).json({ message: error.message });
  }
  console.error(error);
  response.status(500).json({ message: "The server could not complete the request." });
});

async function start() {
  if (!process.env.MONGODB_URI) {
    throw new Error("Set MONGODB_URI in your environment or local .env file.");
  }
  await mongoose.connect(process.env.MONGODB_URI);
  app.listen(port, "0.0.0.0", () => {
    console.log("MERN Books is running on port " + port);
  });
}

start().catch((error) => {
  console.error("Could not start Experiment 12:", error.message);
  process.exit(1);
});
