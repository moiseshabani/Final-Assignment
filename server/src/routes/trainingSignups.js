import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { pool } from '../db.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';

const router = Router();
const programs = new Map([
  ['carpentry', 'Carpentry & Woodworking'],
  ['repair', 'Phone & Computer Repair'],
  ['sandals', 'Sandals & Leather Crafts'],
]);
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const signupLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
});

function validate(body) {
  const programSlug = String(body.program || '').trim();
  const name = String(body.name || '').trim();
  const email = String(body.email || '').trim().toLowerCase();
  const phone = String(body.phone || '').trim();
  const errors = {};

  if (!programs.has(programSlug)) errors.program = 'Choose one of the available training programmes.';
  if (name.length < 2 || name.length > 100) errors.name = 'Name must be between 2 and 100 characters.';
  if (!emailPattern.test(email) || email.length > 255) errors.email = 'Enter a valid email address.';
  if (phone.length > 30) errors.phone = 'Phone number must be 30 characters or fewer.';

  return { values: { programSlug, name, email, phone }, errors };
}

router.post('/', signupLimiter, async (req, res, next) => {
  try {
    const { values, errors } = validate(req.body || {});
    if (Object.keys(errors).length) {
      return res.status(400).json({ message: 'Please correct the sign-up form.', errors });
    }

    const result = await pool.query(
      `INSERT INTO training_signups (program_slug, name, email, phone)
       VALUES ($1, $2, $3, $4)
       RETURNING id, program_slug, created_at`,
      [values.programSlug, values.name, values.email, values.phone],
    );
    res.status(201).json({
      message: 'Your training sign-up has been received. The team will contact you to confirm eligibility and discuss availability.',
      signup: result.rows[0],
    });
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({ message: 'This email is already signed up for that training programme.' });
    }
    next(error);
  }
});

router.get('/admin', requireAuth, requireAdmin, async (_req, res, next) => {
  try {
    const [countsResult, signupsResult] = await Promise.all([
      pool.query(
        `SELECT programs.program_slug, programs.program_name, COUNT(signups.id)::int AS signup_count
         FROM (VALUES
           ('carpentry', 'Carpentry & Woodworking'),
           ('repair', 'Phone & Computer Repair'),
           ('sandals', 'Sandals & Leather Crafts')
         ) AS programs(program_slug, program_name)
         LEFT JOIN training_signups signups ON signups.program_slug=programs.program_slug
         GROUP BY programs.program_slug, programs.program_name
         ORDER BY programs.program_name`,
      ),
      pool.query(
        `SELECT id, program_slug, name, email, phone, created_at
         FROM training_signups
         ORDER BY created_at DESC`,
      ),
    ]);
    res.json({ programs: countsResult.rows, signups: signupsResult.rows });
  } catch (error) {
    next(error);
  }
});

export default router;
