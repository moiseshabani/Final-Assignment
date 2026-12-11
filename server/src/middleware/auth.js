import process from 'node:process';
import { URL } from 'node:url';
import jwt from 'jsonwebtoken';
import { pool } from '../db.js';
const cookieOptions = () => ({ httpOnly: true, secure: process.env.COOKIE_SECURE === 'true', sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax', path: '/', maxAge: 7 * 24 * 60 * 60 * 1000 });
export function setAuthCookie(res, user) {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) throw new Error('JWT_SECRET must be at least 32 characters.');
  const token = jwt.sign({ sub: String(user.id) }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.cookie('skills_session', token, cookieOptions());
}
export function clearAuthCookie(res) { res.clearCookie('skills_session', { httpOnly: true, secure: process.env.COOKIE_SECURE === 'true', sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax', path: '/' }); }

function isLoopback(hostname) {
  return ['localhost', '127.0.0.1', '[::1]'].includes(hostname);
}

export function isAllowedFrontendOrigin(origin) {
  const expectedOrigin = process.env.CLIENT_URL || 'http://localhost:5173';
  if (!origin) return false;
  if (origin === expectedOrigin) return true;
  if (process.env.NODE_ENV === 'production') return false;

  try {
    const expectedUrl = new URL(expectedOrigin);
    const requestUrl = new URL(origin);
    const samePort = requestUrl.port === expectedUrl.port;
    const viteFallbackPort = expectedUrl.protocol === 'http:'
      && expectedUrl.port === '5173'
      && Number(requestUrl.port) >= 5174
      && Number(requestUrl.port) <= 5192;
    return expectedUrl.protocol === requestUrl.protocol
      && (samePort || viteFallbackPort)
      && isLoopback(expectedUrl.hostname)
      && isLoopback(requestUrl.hostname);
  } catch {
    return false;
  }
}

export async function requireAuth(req, res, next) {
  try {
    const token = req.cookies?.skills_session;
    if (!token) return res.status(401).json({ message: 'Please log in to continue.' });
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const result = await pool.query('SELECT id, name, email, role FROM users WHERE id = $1', [payload.sub]);
    if (!result.rowCount) return res.status(401).json({ message: 'Your session is no longer valid.' });
    req.user = result.rows[0];
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') return res.status(401).json({ message: 'Please log in again.' });
    next(error);
  }
}
export function requireAdmin(req, res, next) { if (req.user?.role !== 'admin') return res.status(403).json({ message: 'Administrator access is required.' }); next(); }

export function requireSameOrigin(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();

  if (
    !isAllowedFrontendOrigin(req.get('origin'))
    || req.get('x-requested-with') !== 'skills-for-hope'
  ) {
    return res.status(403).json({ message: 'Request could not be verified. Reload the website and try again.' });
  }
  next();
}
