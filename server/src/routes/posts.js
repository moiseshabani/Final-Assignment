import { Buffer } from 'node:buffer';
import { Router } from 'express';
import { pool } from '../db.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';

const router = Router();

const IMAGE_PREFIX = '<!--skills-for-hope-image:v1:';
const IMAGE_SUFFIX = '-->';
const IMAGE_PATTERN = /^data:image\/(?:png|jpeg|webp|gif);base64,([A-Za-z0-9+/]+={0,2})$/;
const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

function splitStoredContent(storedContent) {
  if (!storedContent.startsWith(IMAGE_PREFIX)) {
    return { content: storedContent, image: '' };
  }

  const end = storedContent.indexOf(IMAGE_SUFFIX, IMAGE_PREFIX.length);
  if (end === -1) return { content: storedContent, image: '' };

  const image = storedContent.slice(IMAGE_PREFIX.length, end);
  const content = storedContent.slice(end + IMAGE_SUFFIX.length).replace(/^\r?\n/, '');
  return { content, image };
}

function storeContent(content, image) {
  return image ? `${IMAGE_PREFIX}${image}${IMAGE_SUFFIX}\n${content}` : content;
}

function presentPost(post) {
  const { content, image } = splitStoredContent(post.content);
  return { ...post, content, image };
}

function validate(body) {
  const title = String(body.title || '').trim();
  const excerpt = String(body.excerpt || '').trim();
  const content = String(body.content || '').trim();
  const errors = {};
  const hasImage = Object.prototype.hasOwnProperty.call(body, 'image');
  let image = '';

  if (!title || title.length > 180) errors.title = 'Title is required and must be 180 characters or fewer.';
  if (excerpt.length > 300) errors.excerpt = 'Summary must be 300 characters or fewer.';
  if (content.length < 10) errors.content = 'Content must be at least 10 characters.';

  if (hasImage) {
    if (typeof body.image !== 'string') {
      errors.image = 'Choose a valid image file.';
    } else if (body.image) {
      const match = IMAGE_PATTERN.exec(body.image);
      if (!match || match[1].length % 4 === 1) {
        errors.image = 'Use a PNG, JPEG, WebP, or GIF image.';
      } else {
        const imageBytes = Buffer.from(match[1], 'base64');
        if (imageBytes.length > MAX_IMAGE_BYTES) {
          errors.image = 'Image must be 2 MB or smaller.';
        } else {
          image = body.image;
        }
      }
    }
  }

  return { values: { title, excerpt, content, image, hasImage }, errors };
}

router.get('/', async (_req, res, next) => {
  try {
    const result = await pool.query(
      'SELECT p.id,p.title,p.excerpt,p.content,p.created_at,p.updated_at,u.name AS author_name FROM posts p LEFT JOIN users u ON u.id=p.author_id ORDER BY p.created_at DESC'
    );
    res.json({ posts: result.rows.map(presentPost) });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    if (!/^\d+$/.test(req.params.id)) return res.status(400).json({ message: 'Invalid post ID.' });
    const result = await pool.query(
      'SELECT p.id,p.title,p.excerpt,p.content,p.created_at,p.updated_at,u.name AS author_name FROM posts p LEFT JOIN users u ON u.id=p.author_id WHERE p.id=$1',
      [req.params.id]
    );
    if (!result.rowCount) return res.status(404).json({ message: 'Post not found.' });
    res.json({ post: presentPost(result.rows[0]) });
  } catch (error) {
    next(error);
  }
});

router.post('/', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const { values, errors } = validate(req.body);
    if (Object.keys(errors).length) return res.status(400).json({ message: 'Please correct the post.', errors });

    const result = await pool.query(
      'INSERT INTO posts(title,excerpt,content,author_id) VALUES($1,$2,$3,$4) RETURNING *',
      [values.title, values.excerpt, storeContent(values.content, values.image), req.user.id]
    );
    res.status(201).json({ post: presentPost(result.rows[0]) });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    if (!/^\d+$/.test(req.params.id)) return res.status(400).json({ message: 'Invalid post ID.' });
    const { values, errors } = validate(req.body);
    if (Object.keys(errors).length) return res.status(400).json({ message: 'Please correct the post.', errors });

    const current = await pool.query('SELECT content FROM posts WHERE id=$1', [req.params.id]);
    if (!current.rowCount) return res.status(404).json({ message: 'Post not found.' });

    const currentImage = splitStoredContent(current.rows[0].content).image;
    const image = values.hasImage ? values.image : currentImage;
    const result = await pool.query(
      'UPDATE posts SET title=$1,excerpt=$2,content=$3,updated_at=NOW() WHERE id=$4 RETURNING *',
      [values.title, values.excerpt, storeContent(values.content, image), req.params.id]
    );
    res.json({ post: presentPost(result.rows[0]) });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    if (!/^\d+$/.test(req.params.id)) return res.status(400).json({ message: 'Invalid post ID.' });
    const result = await pool.query('DELETE FROM posts WHERE id=$1 RETURNING id', [req.params.id]);
    if (!result.rowCount) return res.status(404).json({ message: 'Post not found.' });
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

export default router;
