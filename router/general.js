const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
const { users } = require("./auth_users.js");

const public_users = express.Router();
const BASE_URL = "http://localhost:5000";

// Register a new user - POST /customer/register
public_users.post("/register", (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required." });
  }
  const userExists = users.find(u => u.username === username);
  if (userExists) {
    return res.status(409).json({ message: "User already exists." });
  }
  users.push({ username, password });
  return res.status(201).json({ message: "User successfully registered. Now you can login." });
});

// Task 10: Get all books using async/await with Promise
// GET /customer/
public_users.get('/', async (req, res) => {
  try {
    const getAllBooks = new Promise((resolve, reject) => {
      if (books) { resolve(books); }
      else { reject(new Error("No books found.")); }
    });
    const allBooks = await getAllBooks;
    return res.status(200).json(allBooks);
  } catch (error) {
    return res.status(500).json({ message: "Error retrieving books.", error: error.message });
  }
});

// Task 11: Get book details based on ISBN
// Uses Axios with Promise callbacks (.then/.catch)
// GET /customer/isbn/:isbn
public_users.get('/isbn/:isbn', (req, res) => {
  const isbn = req.params.isbn;
  // Axios GET request using Promise .then/.catch callbacks
  axios.get(`${BASE_URL}/customer/`)
    .then((response) => {
      const bookList = response.data;
      const book = bookList[isbn];
      if (book) {
        return res.status(200).json(book);
      } else {
        return res.status(404).json({ message: "Book not found for the given ISBN." });
      }
    })
    .catch((error) => {
      return res.status(500).json({ message: "Error retrieving book by ISBN.", error: error.message });
    });
});

// Task 12: Get book details based on Author
// Uses Axios with async/await
// GET /customer/author/:author
public_users.get('/author/:author', async (req, res) => {
  try {
    const authorName = req.params.author;
    // Axios GET request using async/await
    const response = await axios.get(`${BASE_URL}/customer/`);
    const bookList = response.data;
    const matchingBooks = {};
    Object.keys(bookList).forEach((key) => {
      if (bookList[key].author.toLowerCase() === authorName.toLowerCase()) {
        matchingBooks[key] = bookList[key];
      }
    });
    if (Object.keys(matchingBooks).length === 0) {
      return res.status(404).json({ message: "No books found for the given author." });
    }
    return res.status(200).json(matchingBooks);
  } catch (error) {
    return res.status(500).json({ message: "Error retrieving books by author.", error: error.message });
  }
});

// Task 13: Get book details based on Title
// Uses Axios with async/await
// GET /customer/title/:title
public_users.get('/title/:title', async (req, res) => {
  try {
    const titleName = req.params.title;
    // Axios GET request using async/await
    const response = await axios.get(`${BASE_URL}/customer/`);
    const bookList = response.data;
    const matchingBooks = {};
    Object.keys(bookList).forEach((key) => {
      if (bookList[key].title.toLowerCase().includes(titleName.toLowerCase())) {
        matchingBooks[key] = bookList[key];
      }
    });
    if (Object.keys(matchingBooks).length === 0) {
      return res.status(404).json({ message: "No books found for the given title." });
    }
    return res.status(200).json(matchingBooks);
  } catch (error) {
    return res.status(500).json({ message: "Error retrieving books by title.", error: error.message });
  }
});

// Get book review by ISBN - GET /customer/review/:isbn
public_users.get('/review/:isbn', (req, res) => {
  const isbn = req.params.isbn;
  const book = books[isbn];
  if (!book) {
    return res.status(404).json({ message: "Book not found." });
  }
  return res.status(200).json(book.reviews);
});

module.exports.general = public_users;
