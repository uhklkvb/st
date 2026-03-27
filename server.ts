import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import fs from 'fs';
import Database from 'better-sqlite3';
import multer from 'multer';
import cors from 'cors';
import session from 'express-session';

const __dirname = path.resolve();
const PORT = 3002;

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'public', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Database setup
const db = new Database('products.db');
db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    price REAL NOT NULL,
    image_path TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

async function startServer() {
  const app = express();

  app.use(cors());
  app.use(express.json());
  app.use(session({
    secret: 'vogue-vault-secret',
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false } // Set to true if using https
  }));

  // Multer setup for image uploads
  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, 'public/uploads');
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      cb(null, uniqueSuffix + path.extname(file.originalname));
    }
  });
  const upload = multer({ storage });

  // API Routes
  app.get('/api/products', (req, res) => {
    try {
      const products = db.prepare('SELECT * FROM products ORDER BY created_at DESC').all();
      res.json(products);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch products' });
    }
  });

  app.post('/api/products', upload.single('image'), (req, res) => {
    const { name, description, price } = req.body;
    const imagePath = req.file ? `/uploads/${req.file.filename}` : '';

    if (!name || !price || !imagePath) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    try {
      const stmt = db.prepare('INSERT INTO products (name, description, price, image_path) VALUES (?, ?, ?, ?)');
      const info = stmt.run(name, description, price, imagePath);
      res.json({ id: info.lastInsertRowid, name, description, price, image_path: imagePath });
    } catch (error) {
      res.status(500).json({ error: 'Failed to add product' });
    }
  });

  app.delete('/api/products/:id', (req, res) => {
    // @ts-ignore
    if (!req.session.isAdmin) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    const { id } = req.params;
    try {
      const stmt = db.prepare('DELETE FROM products WHERE id = ?');
      stmt.run(id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: 'Failed to delete product' });
    }
  });

  // Simple Auth for Admin
  app.post('/api/login', (req, res) => {
    const { email } = req.body;
    if (email === 'amahhee1020e@gmail.com') {
      // @ts-ignore
      req.session.isAdmin = true;
      res.json({ success: true, email });
    } else {
      res.status(401).json({ success: false, message: 'Unauthorized' });
    }
  });

  app.get('/api/auth/status', (req, res) => {
    // @ts-ignore
    res.json({ isAdmin: !!req.session.isAdmin });
  });

  app.post('/api/logout', (req, res) => {
    req.session.destroy(() => {
      res.json({ success: true });
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
