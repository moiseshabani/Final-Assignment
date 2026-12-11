import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Alert from 'react-bootstrap/Alert';
import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';
import Col from 'react-bootstrap/Col';
import Container from 'react-bootstrap/Container';
import Form from 'react-bootstrap/Form';
import Row from 'react-bootstrap/Row';
import Spinner from 'react-bootstrap/Spinner';
import { useAuth } from '../context/AuthContext.jsx';
import { ApiError } from '../services/api.js';
import { contentService } from '../services/contentService.js';

const EMPTY_FORM = { title: '', excerpt: '', content: '', image: '' };
const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];

function readImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.readAsDataURL(file);
  });
}

export default function AdminPostsPage() {
  const { user, initializing } = useAuth();
  const imageInput = useRef(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (user?.role !== 'admin') return;

    let active = true;
    contentService.getPosts()
      .then((data) => active && setPosts(data.posts))
      .catch((loadError) => active && setError(loadError.message || 'Could not load blog posts.'))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [user?.role]);

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setFieldErrors((current) => ({ ...current, [name]: undefined }));
    setError('');
    setNotice('');
  };

  const chooseImage = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setError('');
    setNotice('');
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      setFieldErrors((current) => ({ ...current, image: 'Choose a PNG, JPEG, WebP, or GIF image.' }));
      event.target.value = '';
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setFieldErrors((current) => ({ ...current, image: 'Image must be 2 MB or smaller.' }));
      event.target.value = '';
      return;
    }

    try {
      const image = await readImage(file);
      setForm((current) => ({ ...current, image }));
      setFieldErrors((current) => ({ ...current, image: undefined }));
    } catch (imageError) {
      setError(imageError.message);
    }
  };

  const resetForm = () => {
    setForm(EMPTY_FORM);
    if (imageInput.current) imageInput.current.value = '';
    setEditingId(null);
    setFieldErrors({});
    setError('');
    setNotice('');
  };

  const startEditing = (post) => {
    if (imageInput.current) imageInput.current.value = '';
    setEditingId(post.id);
    setForm({
      title: post.title,
      excerpt: post.excerpt || '',
      content: post.content,
      image: post.image || '',
    });
    setFieldErrors({});
    setError('');
    setNotice('');
    document.getElementById('admin-post-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  const submitPost = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');
    setFieldErrors({});

    try {
      const values = {
        title: form.title,
        excerpt: form.excerpt,
        content: form.content,
        image: form.image,
      };
      if (editingId) {
        const data = await contentService.updatePost(editingId, values);
        setPosts((current) => current.map((post) => (
          String(post.id) === String(data.post.id) ? data.post : post
        )));
        setNotice('Post updated.');
      } else {
        const data = await contentService.createPost(values);
        setPosts((current) => [data.post, ...current]);
        setNotice('Post published.');
      }
      setForm(EMPTY_FORM);
      if (imageInput.current) imageInput.current.value = '';
      setEditingId(null);
    } catch (submitError) {
      if (submitError instanceof ApiError) setFieldErrors(submitError.fieldErrors);
      setError(submitError.message || 'Could not save this post.');
    } finally {
      setBusy(false);
    }
  };

  const deletePost = async (post) => {
    if (!window.confirm(`Delete "${post.title}"? This cannot be undone.`)) return;

    setBusy(true);
    setError('');
    setNotice('');
    try {
      await contentService.deletePost(post.id);
      setPosts((current) => current.filter((item) => item.id !== post.id));
      if (editingId === post.id) resetForm();
      setNotice('Post deleted.');
    } catch (deleteError) {
      setError(deleteError.message || 'Could not delete this post.');
    } finally {
      setBusy(false);
    }
  };

  if (initializing) {
    return <Container className="py-5 text-center"><Spinner animation="border" role="status" /></Container>;
  }

  if (!user || user.role !== 'admin') {
    return (
      <Container className="py-5">
        <Alert variant="warning">
          {user
            ? `This account (${user.email}) does not have the administrator role. An administrator must grant this account access in the database, then you can log out and back in.`
            : 'Administrator access is required. Log in with an administrator account to manage posts.'}
        </Alert>
        <Button as={Link} to="/blog" variant="outline-success">Return to the blog</Button>
      </Container>
    );
  }

  const inputError = (name) => fieldErrors[name] && (
    <Form.Control.Feedback type="invalid">{fieldErrors[name]}</Form.Control.Feedback>
  );

  return (
    <Container className="py-5">
      <div className="mb-4">
        <h1 className="fw-bold">Manage blog posts</h1>
        <p>Create, update, and remove posts shown on the public blog.</p>
      </div>

      {error && <Alert variant="danger" role="alert">{error}</Alert>}
      {notice && <Alert variant="success" role="status">{notice}</Alert>}

      <Card className="form-panel mb-5" id="admin-post-form">
        <Card.Body>
          <h2 className="h4 fw-bold mb-4">{editingId ? 'Edit post' : 'Create a post'}</h2>
          <Form onSubmit={submitPost} noValidate>
            <Form.Group className="mb-3" controlId="post-title">
              <Form.Label>Title</Form.Label>
              <Form.Control name="title" value={form.title} onChange={updateField} maxLength={180} required isInvalid={!!fieldErrors.title} />
              {inputError('title')}
            </Form.Group>

            <Form.Group className="mb-3" controlId="post-excerpt">
              <Form.Label>Summary</Form.Label>
              <Form.Control as="textarea" rows={2} name="excerpt" value={form.excerpt} onChange={updateField} maxLength={300} isInvalid={!!fieldErrors.excerpt} />
              <Form.Text>Up to 300 characters; shown on blog cards.</Form.Text>
              {inputError('excerpt')}
            </Form.Group>

            <Form.Group className="mb-3" controlId="post-content">
              <Form.Label>Post content</Form.Label>
              <Form.Control as="textarea" rows={8} name="content" value={form.content} onChange={updateField} required isInvalid={!!fieldErrors.content} />
              {inputError('content')}
            </Form.Group>

            <Form.Group className="mb-3" controlId="post-image">
              <Form.Label>Picture (optional)</Form.Label>
              <Form.Control ref={imageInput} type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={chooseImage} isInvalid={!!fieldErrors.image} />
              <Form.Text>PNG, JPEG, WebP, or GIF; maximum size 2 MB.</Form.Text>
              {inputError('image')}
              {form.image && (
                <div className="mt-3">
                  <img src={form.image} alt={form.title ? `Preview for ${form.title}` : 'Post image preview'} style={{ maxWidth: '100%', maxHeight: '280px', objectFit: 'contain' }} />
                  <div>
                    <Button type="button" variant="outline-secondary" size="sm" className="mt-2" onClick={() => {
                      setForm((current) => ({ ...current, image: '' }));
                      setFieldErrors((current) => ({ ...current, image: undefined }));
                      if (imageInput.current) imageInput.current.value = '';
                    }}>
                      Remove picture
                    </Button>
                  </div>
                </div>
              )}
            </Form.Group>

            <div className="d-flex flex-wrap gap-2">
              <Button type="submit" variant="success" disabled={busy}>
                {busy ? 'Saving…' : editingId ? 'Save changes' : 'Publish post'}
              </Button>
              {editingId && <Button type="button" variant="outline-secondary" onClick={resetForm} disabled={busy}>Cancel edit</Button>}
            </div>
          </Form>
        </Card.Body>
      </Card>

      <h2 className="h4 fw-bold mb-3">Existing posts</h2>
      {loading ? (
        <div className="text-center py-4"><Spinner animation="border" role="status" /></div>
      ) : posts.length === 0 ? (
        <p className="empty-state">There are no posts yet. Create your first post above.</p>
      ) : (
        <Row className="g-3">
          {posts.map((post) => (
            <Col key={post.id} xs={12}>
              <Card>
                <Card.Body className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
                  <div>
                    <Card.Title className="fw-bold">{post.title}</Card.Title>
                    <Card.Text className="mb-0">{post.excerpt || post.content.slice(0, 140)}</Card.Text>
                  </div>
                  <div className="d-flex gap-2 flex-shrink-0">
                    <Button as={Link} to={`/blog/${post.id}`} variant="outline-success" size="sm">View</Button>
                    <Button variant="outline-secondary" size="sm" onClick={() => startEditing(post)} disabled={busy}>Edit</Button>
                    <Button variant="outline-danger" size="sm" onClick={() => deletePost(post)} disabled={busy}>Delete</Button>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </Container>
  );
}
