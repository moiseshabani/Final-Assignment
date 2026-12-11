import { useState } from 'react';
import Alert from 'react-bootstrap/Alert';
import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';
import Form from 'react-bootstrap/Form';
import { trainingPrograms } from '../data/trainingPrograms.js';
import { ApiError } from '../services/api.js';
import { trainingSignupService } from '../services/trainingSignupService.js';

const EMPTY_FORM = { program: '', name: '', email: '', phone: '' };

export default function TrainingSignupForm({ fixedProgram = '' }) {
  const [form, setForm] = useState({ ...EMPTY_FORM, program: fixedProgram });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const selectedProgram = trainingPrograms.find((program) => program.slug === fixedProgram);

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setFieldErrors((current) => ({ ...current, [name]: undefined }));
    setError('');
    setNotice('');
  };

  const submitSignup = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setFieldErrors({});
    setError('');
    setNotice('');
    try {
      const data = await trainingSignupService.signUp({
        ...form,
        program: fixedProgram || form.program,
      });
      setForm({ ...EMPTY_FORM, program: fixedProgram });
      setNotice(data.message);
    } catch (signupError) {
      if (signupError instanceof ApiError) setFieldErrors(signupError.fieldErrors);
      setError(signupError.message || 'Could not submit your training sign-up.');
    } finally {
      setSubmitting(false);
    }
  };

  const fieldError = (name) => fieldErrors[name] && (
    <Form.Control.Feedback type="invalid">{fieldErrors[name]}</Form.Control.Feedback>
  );

  return (
    <section id="training-signup" className="training-signup section-space" aria-labelledby="training-signup-title">
      <Card className="form-panel">
        <Card.Body>
          <span className="eyebrow green">Take the next step</span>
          <h2 id="training-signup-title" className="h3 fw-bold mt-2">Apply for training</h2>
          <p>We train men and women aged 18–50. Send your application below, and our team will contact you to confirm eligibility and discuss availability.</p>
          {error && <Alert variant="danger" role="alert">{error}</Alert>}
          {notice && <Alert variant="success" role="status">{notice}</Alert>}
          <Form onSubmit={submitSignup} noValidate>
            {fixedProgram ? (
              <Form.Group className="mb-3" controlId="training-program">
                <Form.Label>Training programme</Form.Label>
                <Form.Control value={selectedProgram?.name || ''} readOnly />
              </Form.Group>
            ) : (
              <Form.Group className="mb-3" controlId="training-program">
                <Form.Label>Choose a training programme</Form.Label>
                <Form.Select name="program" value={form.program} onChange={updateField} required isInvalid={!!fieldErrors.program}>
                  <option value="">Select a programme</option>
                  {trainingPrograms.map((program) => (
                    <option key={program.slug} value={program.slug}>{program.name}</option>
                  ))}
                </Form.Select>
                {fieldError('program')}
              </Form.Group>
            )}
            <Form.Group className="mb-3" controlId="training-name">
              <Form.Label>Your name</Form.Label>
              <Form.Control name="name" value={form.name} onChange={updateField} autoComplete="name" maxLength={100} required isInvalid={!!fieldErrors.name} />
              {fieldError('name')}
            </Form.Group>
            <Form.Group className="mb-3" controlId="training-email">
              <Form.Label>Email address</Form.Label>
              <Form.Control name="email" type="email" value={form.email} onChange={updateField} autoComplete="email" maxLength={255} required isInvalid={!!fieldErrors.email} />
              {fieldError('email')}
            </Form.Group>
            <Form.Group className="mb-3" controlId="training-phone">
              <Form.Label>Phone number <span className="text-muted">(optional)</span></Form.Label>
              <Form.Control name="phone" type="tel" value={form.phone} onChange={updateField} autoComplete="tel" maxLength={30} isInvalid={!!fieldErrors.phone} />
              {fieldError('phone')}
            </Form.Group>
            <Form.Text className="d-block mb-3">
              We use these details to respond to your training enquiry. A sign-up is not confirmation of a place.
            </Form.Text>
            <Button type="submit" variant="success" disabled={submitting}>
              {submitting ? 'Submitting…' : 'Apply for training'}
            </Button>
          </Form>
        </Card.Body>
      </Card>
    </section>
  );
}
