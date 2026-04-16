const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getDb } = require('../database/db');

const JWT_SECRET  = process.env.JWT_SECRET || 'yss_dev_secret_change_in_prod';
const JWT_EXPIRES = '7d';

async function register(req, res) {
  try {
    const { email, phone, password, first_name, last_name, nid, llg_id, ward } = req.body;

    if (!email || !password || !first_name || !last_name) {
      return res.status(400).json({ error: 'email, password, first_name and last_name are required' });
    }
    if (password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters' });
    }

    const db = getDb();

    if (db.prepare('SELECT id FROM users WHERE email = ?').get(email.toLowerCase())) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    const password_hash = await bcrypt.hash(password, 12);

    const result = db.prepare(`
      INSERT INTO users (email, phone, password_hash, role, first_name, last_name, nid, llg_id, ward)
      VALUES (?, ?, ?, 'student', ?, ?, ?, ?, ?)
    `).run(email.toLowerCase(), phone || null, password_hash, first_name, last_name, nid || null, llg_id || null, ward || null);

    const user = db.prepare(
      'SELECT id, email, role, first_name, last_name, llg_id, ward FROM users WHERE id = ?'
    ).get(result.lastInsertRowid);

    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: JWT_EXPIRES });

    res.status(201).json({ user, token });
  } catch (err) {
    console.error('Register error:', err.message);
    res.status(500).json({ error: 'Registration failed' });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const db = getDb();
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase());

    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: JWT_EXPIRES });
    const { password_hash, ...safeUser } = user;

    res.json({ user: safeUser, token });
  } catch (err) {
    console.error('Login error:', err.message);
    res.status(500).json({ error: 'Login failed' });
  }
}

function getMe(req, res) {
  const db = getDb();
  const user = db.prepare(`
    SELECT u.id, u.email, u.phone, u.role, u.first_name, u.last_name,
           u.nid, u.llg_id, u.ward, u.is_verified, u.created_at,
           l.name AS llg_name
    FROM users u
    LEFT JOIN llgs l ON u.llg_id = l.id
    WHERE u.id = ?
  `).get(req.user.id);

  res.json(user);
}

module.exports = { register, login, getMe };
