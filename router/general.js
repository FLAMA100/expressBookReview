const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
const { users } = require("./auth_users.js");

const public_users = express.Router();

// Register a new user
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

// Task 10: Get all books using async/await (Promise-based)
public_users.get('/', async (req, res) => {
  try {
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
    return res.status(500).json({ message: "Error fetching books.", error: error.message });
  }
});

// Task 11: Get book details based on ISBN using Promise callbacks
public_users.get('/isbn/:isbn', (req, res) => {
  const isbn = req.params.isbn;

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

  getBookByISBN(isbn)
    .then(book => res.status(200).json(book))
    .catch(err => res.status(404).json({ message: err.message }));
});

// Task 12: Get book details based on Author using async/await
public_users.get('/author/:author', async (req, res) => {
  try {
    const authorName = req.params.author;

    const getBooksByAuthor = async (author) => {
      const matchingBooks = {};
      const bookKeys = Object.keys(books);

      for (const key of bookKeys) {
        if (books[key].author.toLowerCase() === author.toLowerCase()) {
          matchingBooks[key] = books[key];
        }
      }

      if (Object.keys(matchingBooks).length === 0) {
        throw new Error("No books found for the given author.");
      }
      return matchingBooks;
    };

    const result = await getBooksByAuthor(authorName);
    return res.status(200).json(result);
  } catch (error) {
    return res.status(404).json({ message: error.message });
  }
});

// Task 13: Get book details based on Title using async/await
public_users.get('/title/:title', async (req, res) => {
  try {
    const titleName = req.params.title;

    const getBooksByTitle = async (title) => {
      const matchingBooks = {};
      const bookKeys = Object.keys(books);

      for (const key of bookKeys) {
        if (books[key].title.toLowerCase().includes(title.toLowerCase())) {
          matchingBooks[key] = books[key];
        }
      }

      if (Object.keys(matchingBooks).length === 0) {
        throw new Error("No books found for the given title.");
      }
      return matchingBooks;
    };

    const result = await getBooksByTitle(titleName);
    return res.status(200).json(result);
  } catch (error) {
    return res.status(404).json({ message: error.message });
  }
});

// Get book review
public_users.get('/review/:isbn', (req, res) => {
  const isbn = req.params.isbn;
  const book = books[isbn];

  if (!book) {
    return res.status(404).json({ message: "Book not found." });
  }

  return res.status(200).json(book.reviews);
});

module.exports.general = public_users;
