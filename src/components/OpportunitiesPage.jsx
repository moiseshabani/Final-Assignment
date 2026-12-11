import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Alert from 'react-bootstrap/Alert';
import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';
import Col from 'react-bootstrap/Col';
import Container from 'react-bootstrap/Container';
import Form from 'react-bootstrap/Form';
import Row from 'react-bootstrap/Row';
import Spinner from 'react-bootstrap/Spinner';
import { ApiError } from '../services/api.js';
import { opportunityService } from '../services/opportunityService.js';

const EMPTY_APPLICATION = { name: '', email: '', phone: '', message: '' };

function displayDate(value) {
  if (!value) return 'No closing date listed';
  return new Date(`${value.slice(0, 10)}T00:00:00`).toLocaleDateString();
}

function OpportunityCard({ opportunity }) {
  return (
    <Card className="opportunity-card h-100">
      <Card.Body className="d-flex flex-column">
        <div className="d-flex flex-wrap justify-content-between gap-2 mb-3">
          {opportunity.location && <span className="opportunity-meta">{opportunity.location}</span>}
          <span className="opportunity-meta">Closes: {displayDate(opportunity.deadline)}</span>
        </div>
        <Card.Title>{opportunity.title}</Card.Title>
        <Card.Text className="flex-grow-1">{opportunity.summary || opportunity.description.slice(0, 180)}</Card.Text>
        <Button as={Link} to={`/opportunities/${opportunity.id}`} variant="outline-success" className="align-self-start">
          View opportunity
        </Button>
      </Card.Body>
    </Card>
  );
}

function OpportunityList() {
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    opportunityService.getOpportunities()
      .then((data) => active && setOpportunities(data.opportunities))
      .catch((loadError) => active && setError(loadError.message || 'Could not load opportunities.'))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <header className="page-intro">
        <Container>
          <span className="eyebrow green">Learn, grow, contribute</span>
          <h1>Skills &amp; Opportunities Hub</h1>
          <p>Discover current training programmes and opportunities, then apply directly through Skills for Hope.</p>
        </Container>
      </header>
      <Container className="section-space">
        {loading && <div className="text-center"><Spinner animation="border" role="status" /><p>Loading opportunities...</p></div>}
        {error && <Alert variant="danger" role="alert">{error}</Alert>}
        {!loading && !error && opportunities.length === 0 && (
          <p className="empty-state">There are no open opportunities at the moment. Please check back later.</p>
        )}
        {!loading && !error && opportunities.length > 0 && (
          <Row className="g-4">
            {opportunities.map((opportunity) => (
              <Col key={opportunity.id} xs={12} md={6} xl={4}>
                <OpportunityCard opportunity={opportunity} />
              </Col>
            ))}
          </Row>
        )}
      </Container>
    </>
  );
}

function OpportunityDetails() {
  const { id } = useParams();
  const [opportunity, setOpportunity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY_APPLICATION);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    opportunityService.getOpportunity(id)
      .then((data) => active && setOpportunity(data.opportunity))
      .catch((loadError) => active && setError(loadError.message || 'Could not load this opportunity.'))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [id]);

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setFieldErrors((current) => ({ ...current, [name]: undefined }));
    setError('');
    setNotice('');
  };

  const submitApplication = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setFieldErrors({});
    setError('');
    setNotice('');
    try {
      await opportunityService.submitApplication(id, form);
      setForm(EMPTY_APPLICATION);
      setNotice('Your application has been received. Thank you for your interest.');
    } catch (submitError) {
      if (submitError instanceof ApiError) setFieldErrors(submitError.fieldErrors);
      setError(submitError.message || 'Could not submit your application.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <Container className="section-space text-center"><Spinner animation="border" role="status" /><p>Loading opportunity...</p></Container>;
  }
  if (error && !opportunity) {
    return <Container className="section-space"><Alert variant="warning">{error}</Alert><Link to="/opportunities">Back to opportunities</Link></Container>;
  }
  if (!opportunity) return null;

  const fieldError = (name) => fieldErrors[name] && (
    <Form.Control.Feedback type="invalid">{fieldErrors[name]}</Form.Control.Feedback>
  );

  return (
    <Container className="section-space">
      <Link to="/opportunities">← Back to opportunities</Link>
      <Row className="g-4 mt-1">
        <Col lg={7}>
          <span className="eyebrow green">Opportunity details</span>
          <h1 className="mt-2">{opportunity.title}</h1>
          <div className="d-flex flex-wrap gap-3 mb-4 opportunity-meta">
            {opportunity.location && <span>{opportunity.location}</span>}
            <span>Closing date: {displayDate(opportunity.deadline)}</span>
          </div>
          {opportunity.summary && <p className="lead">{opportunity.summary}</p>}
          <h2 className="h4 mt-4">About this opportunity</h2>
          <p className="opportunity-copy">{opportunity.description}</p>
          {opportunity.eligibility && (
            <>
              <h2 className="h4 mt-4">Who can apply</h2>
              <p className="opportunity-copy">{opportunity.eligibility}</p>
            </>
          )}
        </Col>
        <Col lg={5}>
          <Card className="form-panel">
            <Card.Body>
              <h2 className="h4 fw-bold">Submit an application</h2>
              <p>Your contact details and application will only be visible to authorized administrators.</p>
              {error && <Alert variant="danger" role="alert">{error}</Alert>}
              {notice && <Alert variant="success" role="status">{notice}</Alert>}
              <Form onSubmit={submitApplication} noValidate>
                <Form.Group className="mb-3" controlId="application-name">
                  <Form.Label>Your name</Form.Label>
                  <Form.Control name="name" value={form.name} onChange={updateField} autoComplete="name" maxLength={100} required isInvalid={!!fieldErrors.name} />
                  {fieldError('name')}
                </Form.Group>
                <Form.Group className="mb-3" controlId="application-email">
                  <Form.Label>Email address</Form.Label>
                  <Form.Control name="email" type="email" value={form.email} onChange={updateField} autoComplete="email" maxLength={255} required isInvalid={!!fieldErrors.email} />
                  {fieldError('email')}
                </Form.Group>
                <Form.Group className="mb-3" controlId="application-phone">
                  <Form.Label>Phone number <span className="text-muted">(optional)</span></Form.Label>
                  <Form.Control name="phone" type="tel" value={form.phone} onChange={updateField} autoComplete="tel" maxLength={30} isInvalid={!!fieldErrors.phone} />
                  {fieldError('phone')}
                </Form.Group>
                <Form.Group className="mb-3" controlId="application-message">
                  <Form.Label>Tell us why you are interested</Form.Label>
                  <Form.Control as="textarea" rows={5} name="message" value={form.message} onChange={updateField} minLength={10} maxLength={5000} required isInvalid={!!fieldErrors.message} />
                  <Form.Text>Do not include sensitive documents or private financial information.</Form.Text>
                  {fieldError('message')}
                </Form.Group>
                <Button type="submit" variant="success" disabled={submitting}>
                  {submitting ? 'Submitting…' : 'Submit application'}
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}

export default function OpportunitiesPage() {
  const { id } = useParams();
  return id ? <OpportunityDetails /> : <OpportunityList />;
}
