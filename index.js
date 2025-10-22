const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.json());

const FILE_PATH = path.join(__dirname, 'books.json');

// Helper: read books from file
function readBooks() {
  try {
    const data = fs.readFileSync(FILE_PATH, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    // If file missing or invalid JSON, return empty array
    return [];
  }
}

// Helper: write books to file
function writeBooks(books) {
  fs.writeFileSync(FILE_PATH, JSON.stringify(books, null, 2));
}

// GET /books → return all books
app.get('/books', (req, res) => {
  const books = readBooks();
  res.json(books);
});

// GET /books/available → return only books with available=true
app.get('/books/available', (req, res) => {
  const books = readBooks();
  const availableBooks = books.filter(book => book.available === true);
  res.json(availableBooks);
});

// POST /books → add new book with auto-increment id
app.post('/books', (req, res) => {
  const { title, author, available } = req.body;
  if (typeof title !== 'string' || typeof author !== 'string' || typeof available !== 'boolean') {
    return res.status(400).json({ error: 'Invalid book data' });
  }

  const books = readBooks();
  const maxId = books.reduce((max, book) => (book.id > max ? book.id : max), 0);
  const newBook = {
    id: maxId + 1,
    title,
    author,
    available
  };

  books.push(newBook);
  writeBooks(books);
  res.status(201).json(newBook);
});

// PUT /books/:id → update book by id
app.put('/books/:id', (req, res) => {
  const bookId = parseInt(req.params.id, 10);
  if (isNaN(bookId)) return res.status(400).json({ error: 'Invalid book ID' });

  const { title, author, available } = req.body;
  const books = readBooks();
  const bookIndex = books.findIndex(b => b.id === bookId);

  if (bookIndex === -1) return res.status(404).json({ error: 'Book not found' });

  // Update only provided fields
  if (title !== undefined) {
    if (typeof title !== 'string') return res.status(400).json({ error: 'Invalid title' });
    books[bookIndex].title = title;
  }
  if (author !== undefined) {
    if (typeof author !== 'string') return res.status(400).json({ error: 'Invalid author' });
    books[bookIndex].author = author;
  }
  if (available !== undefined) {
    if (typeof available !== 'boolean') return res.status(400).json({ error: 'Invalid available value' });
    books[bookIndex].available = available;
  }

  writeBooks(books);
  res.json(books[bookIndex]);
});

// DELETE /books/:id → delete book by id
app.delete('/books/:id', (req, res) => {
  const bookId = parseInt(req.params.id, 10);
  if (isNaN(bookId)) return res.status(400).json({ error: 'Invalid book ID' });

  const books = readBooks();
  const newBooks = books.filter(b => b.id !== bookId);

  if (newBooks.length === books.length) {
    return res.status(404).json({ error: 'Book not found' });
  }

  writeBooks(newBooks);
  res.json({ message: 'Book deleted successfully' });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
