const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
const { users } = require("./auth_users.js");

const public_users = express.Router();

/*
 * Register a new user
 * POST /customer/register
 */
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

/*
 * Task 10: Get all books
 * Uses async/await with a Promise to retrieve the full book list
 * GET /customer/
 */
public_users.get('/', async (req, res) => {
  try {
    // Wrap book retrieval in a Promise and await it
    const getAllBooks = () => {
      return new Promise((resolve, reject) => {
        if (books) {
          resolve(books);
        } else {
          reject(new Error("No books found."));
        }
      });
    };

    const allBooks = await getAllBooks();
    return res.status(200).json(allBooks);
  } catch (error) {
    return res.status(500).json({ message: "Error retrieving books.", error: error.message });
  }
});

/*
 * Task 11: Get book details based on ISBN
 * Uses Promise callbacks (.then / .catch) — not async/await
 * GET /customer/isbn/:isbn
 */
public_users.get('/isbn/:isbn', (req, res) => {
  const isbn = req.params.isbn;

  // Promise-based callback approach
  const getBookByISBN = (isbn) => {
    return new Promise((resolve, reject) => {
      const book = books[isbn];
      if (book) {
        resolve(book);
      } else {
        reject(new Error("Book not found for the given ISBN."));
      }
    });
  };

  // Use Axios-style .then/.catch promise callbacks
  getBookByISBN(isbn)
    .then((book) => {
      return res.status(200).json(book);
    })
    .catch((err) => {
      return res.status(404).json({ message: err.message });
    });
});

/*
 * Task 12: Get book details based on Author
 * Uses async/await with Axios to make an internal HTTP request
 * GET /customer/author/:author
 */
public_users.get('/author/:author', async (req, res) => {
  try {
    const authorName = req.params.author;

    // Use Axios to fetch all books from our own endpoint, then filter by author
    const response = await axios.get('http://localhost:5000/customer/');
    const allBooks = response.data;

    const matchingBooks = {};
    Object.keys(allBooks).forEach((key) => {
      if (allBooks[key].author.toLowerCase() === authorName.toLowerCase()) {
        matchingBooks[key] = allBooks[key];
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

/*
 * Task 13: Get book details based on Title
 * Uses async/await with Axios to make an internal HTTP request
 * GET /customer/title/:title
 */
public_users.get('/title/:title', async (req, res) => {
  try {
    const titleName = req.params.title;

    // Use Axios to fetch all books from our own endpoint, then filter by title
    const response = await axios.get('http://localhost:5000/customer/');
    const allBooks = response.data;

    const matchingBooks = {};
    Object.keys(allBooks).forEach((key) => {
      if (allBooks[key].title.toLowerCase().includes(titleName.toLowerCase())) {
        matchingBooks[key] = allBooks[key];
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

/*
 * Get book review by ISBN
 * GET /customer/review/:isbn
 */
public_users.get('/review/:isbn', (req, res) => {
  const isbn = req.params.isbn;
  const book = books[isbn];

  if (!book) {
    return res.status(404).json({ message: "Book not found." });
  }

  return res.status(200).json(book.reviews);
});

module.exports.general = public_users;
