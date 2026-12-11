import { useState } from 'react';
import Offcanvas from 'react-bootstrap/Offcanvas';
import Button from 'react-bootstrap/Button';
import Form from 'react-bootstrap/Form';
import Alert from 'react-bootstrap/Alert';
import Nav from 'react-bootstrap/Nav';
import Spinner from 'react-bootstrap/Spinner';
import { useAuth } from '../context/AuthContext.jsx';
import { ApiError } from '../services/api.js';

const EMPTY = { name: '', email: '', password: '', confirm: '' };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(mode, f) {
  const errors = {};
  if (mode === 'signup' && f.name.trim().length < 2) errors.name = 'Enter your full name.';
  if (!EMAIL_RE.test(f.email.trim())) errors.email = 'Enter a valid email address.';
  if (mode === 'signup') {
    if (f.password.length < 8) errors.password = 'Use at least 8 characters.';
    if (f.confirm !== f.password) errors.confirm = 'Passwords do not match.';
  } else if (!f.password) {
    errors.password = 'Enter your password.';
  }
  return errors;
}

function AuthOffcanvas({ show, onHide }) {
  const { user, initializing, signup, login, logout } = useAuth();
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [form, setForm] = useState(EMPTY);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  const reset = (nextMode = mode) => {
    setMode(nextMode);
    setForm(EMPTY);
    setFieldErrors({});
    setFormError('');
  };

  const update = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (fieldErrors[name]) setFieldErrors((errs) => ({ ...errs, [name]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    const errors = validate(mode, form);
    setFieldErrors(errors);
    if (Object.keys(errors).length) return;

    setBusy(true);
    try {
      const payload = { name: form.name.trim(), email: form.email.trim().toLowerCase(), password: form.password };
      if (mode === 'signup') await signup(payload);
      else await login(payload);
      reset('login');
    } catch (err) {
      if (err instanceof ApiError && Object.keys(err.fieldErrors).length) setFieldErrors(err.fieldErrors);
      setFormError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    setBusy(true);
    try {
      await logout();
    } finally {
      setBusy(false);
      reset('login');
      onHide();
    }
  };

  const field = (name, label, type = 'text', autoComplete) => (
    <Form.Group className="mb-3" controlId={`auth-${name}`}>
      <Form.Label>{label}</Form.Label>
      <Form.Control
        type={type}
        name={name}
        value={form[name]}
        onChange={update}
        autoComplete={autoComplete}
        isInvalid={!!fieldErrors[name]}
        disabled={busy}
      />
      <Form.Control.Feedback type="invalid">{fieldErrors[name]}</Form.Control.Feedback>
    </Form.Group>
  );

  const title = user ? 'Your account' : mode === 'login' ? 'Log in' : 'Create account';

  return (
    <Offcanvas show={show} onHide={onHide} placement="start" aria-labelledby="auth-title">
      <Offcanvas.Header closeButton>
        <Offcanvas.Title id="auth-title" className="fw-bold">{title}</Offcanvas.Title>
      </Offcanvas.Header>

      <Offcanvas.Body>
        {initializing ? (
          <div className="text-center py-5"><Spinner animation="border" role="status" /></div>
        ) : user ? (
          <div>
            <p className="mb-1 fs-5 fw-semibold">Welcome, {user.name}</p>
            <p className="text-muted">{user.email}</p>
            <Button variant="outline-danger" className="w-100 mt-3" onClick={handleLogout} disabled={busy}>
              {busy ? 'Logging out…' : 'Log out'}
            </Button>
          </div>
        ) : (
          <>
            <Nav variant="tabs" activeKey={mode} onSelect={(k) => reset(k)} className="mb-4">
              <Nav.Item><Nav.Link eventKey="login">Log in</Nav.Link></Nav.Item>
              <Nav.Item><Nav.Link eventKey="signup">Sign up</Nav.Link></Nav.Item>
            </Nav>

            {formError && <Alert variant="danger" role="alert">{formError}</Alert>}

            <Form onSubmit={handleSubmit} noValidate>
              {mode === 'signup' && field('name', 'Full name', 'text', 'name')}
              {field('email', 'Email', 'email', 'email')}
              {field('password', 'Password', 'password', mode === 'login' ? 'current-password' : 'new-password')}
              {mode === 'signup' && field('confirm', 'Confirm password', 'password', 'new-password')}
              <Button type="submit" variant="success" className="w-100 fw-semibold" disabled={busy}>
                {busy ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Create account'}
              </Button>
            </Form>
          </>
        )}
      </Offcanvas.Body>
    </Offcanvas>
  );
}

export default AuthOffcanvas;
