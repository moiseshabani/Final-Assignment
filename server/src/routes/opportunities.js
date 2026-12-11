import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { pool } from '../db.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';

const router = Router();
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const applicationLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
});

function validateOpportunity(body) {
  const title = String(body.title || '').trim();
  const summary = String(body.summary || '').trim();
  const description = String(body.description || '').trim();
  const eligibility = String(body.eligibility || '').trim();
  const location = String(body.location || '').trim();
  const deadline = String(body.deadline || '').trim();
  const status = String(body.status || 'open');
  const errors = {};
  const parsedDeadline = /^\d{4}-\d{2}-\d{2}$/.test(deadline)
    ? new Date(`${deadline}T00:00:00.000Z`)
    : null;

  if (!title || title.length > 180) errors.title = 'Title is required and must be 180 characters or fewer.';
  if (summary.length > 300) errors.summary = 'Summary must be 300 characters or fewer.';
  if (description.length < 10 || description.length > 10000) {
    errors.description = 'Description must be between 10 and 10,000 characters.';
  }
  if (eligibility.length > 5000) errors.eligibility = 'Eligibility must be 5,000 characters or fewer.';
  if (location.length > 180) errors.location = 'Location must be 180 characters or fewer.';
  if (
    deadline
    && (!parsedDeadline
      || Number.isNaN(parsedDeadline.getTime())
      || parsedDeadline.toISOString().slice(0, 10) !== deadline)
  ) {
    errors.deadline = 'Enter a valid deadline.';
  }
  if (!['open', 'closed'].includes(status)) errors.status = 'Choose open or closed.';

  return {
    values: { title, summary, description, eligibility, location, deadline: deadline || null, status },
    errors,
  };
}

function validateApplication(body) {
  const name = String(body.name || '').trim();
  const email = String(body.email || '').trim().toLowerCase();
  const phone = String(body.phone || '').trim();
  const message = String(body.message || '').trim();
  const errors = {};

  if (name.length < 2 || name.length > 100) errors.name = 'Name must be between 2 and 100 characters.';
  if (!emailPattern.test(email) || email.length > 255) errors.email = 'Enter a valid email address.';
  if (phone.length > 30) errors.phone = 'Phone number must be 30 characters or fewer.';
  if (message.length < 10 || message.length > 5000) {
    errors.message = 'Application message must be between 10 and 5,000 characters.';
  }

  return { values: { name, email, phone, message }, errors };
}

router.get('/admin', requireAuth, requireAdmin, async (_req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT o.*,
        (SELECT COUNT(*)::int FROM applications a WHERE a.opportunity_id = o.id) AS application_count
       FROM opportunities o
       ORDER BY o.created_at DESC`,
    );
    res.json({ opportunities: result.rows });
  } catch (error) {
    next(error);
  }
});

router.post('/admin', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const { values, errors } = validateOpportunity(req.body || {});
    if (Object.keys(errors).length) {
      return res.status(400).json({ message: 'Please correct the opportunity.', errors });
    }

    const result = await pool.query(
      `INSERT INTO opportunities
        (title, summary, description, eligibility, location, deadline, status, author_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [
        values.title,
        values.summary,
        values.description,
        values.eligibility,
        values.location,
        values.deadline,
        values.status,
        req.user.id,
      ],
    );
    res.status(201).json({ opportunity: { ...result.rows[0], application_count: 0 } });
  } catch (error) {
    next(error);
  }
});

router.put('/admin/:id', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    if (!/^\d+$/.test(req.params.id)) return res.status(400).json({ message: 'Invalid opportunity ID.' });
    const { values, errors } = validateOpportunity(req.body || {});
    if (Object.keys(errors).length) {
      return res.status(400).json({ message: 'Please correct the opportunity.', errors });
    }

    const result = await pool.query(
      `UPDATE opportunities
       SET title=$1, summary=$2, description=$3, eligibility=$4, location=$5,
           deadline=$6, status=$7, updated_at=NOW()
       WHERE id=$8
       RETURNING *`,
      [
        values.title,
        values.summary,
        values.description,
        values.eligibility,
        values.location,
        values.deadline,
        values.status,
        req.params.id,
      ],
    );
    if (!result.rowCount) return res.status(404).json({ message: 'Opportunity not found.' });

    const countResult = await pool.query(
      'SELECT COUNT(*)::int AS application_count FROM applications WHERE opportunity_id=$1',
      [req.params.id],
    );
    res.json({ opportunity: { ...result.rows[0], application_count: countResult.rows[0].application_count } });
  } catch (error) {
    next(error);
  }
});

router.delete('/admin/:id', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    if (!/^\d+$/.test(req.params.id)) return res.status(400).json({ message: 'Invalid opportunity ID.' });

    const result = await pool.query(
      `DELETE FROM opportunities o
       WHERE o.id=$1
         AND NOT EXISTS (SELECT 1 FROM applications a WHERE a.opportunity_id=o.id)
       RETURNING o.id`,
      [req.params.id],
    );
    if (result.rowCount) return res.status(204).end();

    const existing = await pool.query('SELECT id FROM opportunities WHERE id=$1', [req.params.id]);
    if (!existing.rowCount) return res.status(404).json({ message: 'Opportunity not found.' });
    return res.status(409).json({
      message: 'This opportunity has applications and cannot be deleted. Close it to preserve its application records.',
    });
  } catch (error) {
    next(error);
  }
});

router.get('/admin/applications', requireAuth, requireAdmin, async (_req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT a.id, a.opportunity_id, a.applicant_name, a.applicant_email, a.phone,
              a.message, a.status, a.created_at, a.updated_at, o.title AS opportunity_title
       FROM applications a
       JOIN opportunities o ON o.id=a.opportunity_id
       ORDER BY a.created_at DESC`,
    );
    res.json({ applications: result.rows });
  } catch (error) {
    next(error);
  }
});

router.patch('/admin/applications/:id', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    if (!/^\d+$/.test(req.params.id)) return res.status(400).json({ message: 'Invalid application ID.' });
    const status = String(req.body?.status || '');
    if (!['received', 'reviewing', 'accepted', 'rejected'].includes(status)) {
      return res.status(400).json({
        message: 'Choose a valid application status.',
        errors: { status: 'Choose received, reviewing, accepted, or rejected.' },
      });
    }

    const result = await pool.query(
      `UPDATE applications SET status=$1, updated_at=NOW()
       WHERE id=$2 RETURNING id, status, updated_at`,
      [status, req.params.id],
    );
    if (!result.rowCount) return res.status(404).json({ message: 'Application not found.' });
    res.json({ application: result.rows[0] });
  } catch (error) {
    next(error);
  }
});

router.get('/', async (_req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT id, title, summary, description, eligibility, location, deadline, created_at
       FROM opportunities
       WHERE status='open' AND (deadline IS NULL OR deadline >= CURRENT_DATE)
       ORDER BY deadline ASC NULLS LAST, created_at DESC`,
    );
    res.json({ opportunities: result.rows });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    if (!/^\d+$/.test(req.params.id)) return res.status(400).json({ message: 'Invalid opportunity ID.' });
    const result = await pool.query(
      `SELECT id, title, summary, description, eligibility, location, deadline, created_at
       FROM opportunities
       WHERE id=$1 AND status='open' AND (deadline IS NULL OR deadline >= CURRENT_DATE)`,
      [req.params.id],
    );
    if (!result.rowCount) return res.status(404).json({ message: 'Opportunity not found or no longer accepting applications.' });
    res.json({ opportunity: result.rows[0] });
  } catch (error) {
    next(error);
  }
});

router.post('/:id/applications', applicationLimiter, async (req, res, next) => {
  try {
    if (!/^\d+$/.test(req.params.id)) return res.status(400).json({ message: 'Invalid opportunity ID.' });
    const { values, errors } = validateApplication(req.body || {});
    if (Object.keys(errors).length) {
      return res.status(400).json({ message: 'Please correct the application.', errors });
    }

    const result = await pool.query(
      `INSERT INTO applications (opportunity_id, applicant_name, applicant_email, phone, message)
       SELECT o.id, $2, $3, $4, $5
       FROM opportunities o
       WHERE o.id=$1 AND o.status='open' AND (o.deadline IS NULL OR o.deadline >= CURRENT_DATE)
       RETURNING id, opportunity_id, status, created_at`,
      [req.params.id, values.name, values.email, values.phone, values.message],
    );
    if (!result.rowCount) {
      return res.status(404).json({ message: 'Opportunity not found or no longer accepting applications.' });
    }
    res.status(201).json({ application: result.rows[0] });
  } catch (error) {
    next(error);
  }
});

export default router;
