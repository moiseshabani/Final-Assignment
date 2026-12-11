import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { pool } from '../db.js';
import { clearAuthCookie, requireAuth, setAuthCookie } from '../middleware/auth.js';
const router = Router();
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
router.post('/signup', async (req, res, next) => {
  try {
    const name = String(req.body.name || '').trim(); const email = String(req.body.email || '').trim().toLowerCase(); const password = String(req.body.password || '');
    const errors = {};
    if (name.length < 2 || name.length > 100) errors.name = 'Name must be between 2 and 100 characters.';
    if (!emailPattern.test(email) || email.length > 255) errors.email = 'Enter a valid email address.';
    if (password.length < 8) errors.password = 'Password must contain at least 8 characters.';
    if (Object.keys(errors).length) return res.status(400).json({ message: 'Please correct the form.', errors });
    const passwordHash = await bcrypt.hash(password, 12);
    const result = await pool.query('INSERT INTO users (name, email, password_hash) VALUES ($1,$2,$3) RETURNING id,name,email,role', [name,email,passwordHash]);
    setAuthCookie(res, result.rows[0]); res.status(201).json({ user: result.rows[0] });
  } catch (error) { if (error.code === '23505') return res.status(409).json({ message: 'An account with this email already exists.', errors: { email: 'Email already in use.' } }); next(error); }
});
router.post('/login', async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase(); const password = String(req.body.password || '');
    const result = await pool.query('SELECT id,name,email,role,password_hash FROM users WHERE email = $1', [email]);
    if (!result.rowCount || !(await bcrypt.compare(password, result.rows[0].password_hash))) return res.status(401).json({ message: 'Email or password is incorrect.' });
    const { password_hash, ...user } = result.rows[0]; setAuthCookie(res, user); res.json({ user });
  } catch (error) { next(error); }
});
router.post('/logout', (_req, res) => { clearAuthCookie(res); res.json({ message: 'Logged out.' }); });
router.get('/me', requireAuth, (req, res) => res.json({ user: req.user }));
export default router;
