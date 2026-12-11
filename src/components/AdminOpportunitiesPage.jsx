import { useEffect, useState } from 'react';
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
import { opportunityService } from '../services/opportunityService.js';

const EMPTY_FORM = {
  title: '',
  summary: '',
  description: '',
  eligibility: '',
  location: '',
  deadline: '',
  status: 'open',
};

const APPLICATION_STATUSES = ['received', 'reviewing', 'accepted', 'rejected'];

function displayDate(value) {
  if (!value) return 'No closing date';
  return new Date(`${value.slice(0, 10)}T00:00:00`).toLocaleDateString();
}

export default function AdminOpportunitiesPage() {
  const { user, initializing } = useAuth();
  const [opportunities, setOpportunities] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [view, setView] = useState('opportunities');

  useEffect(() => {
    if (user?.role !== 'admin') return undefined;

    let active = true;
    Promise.all([
      opportunityService.getAdminOpportunities(),
      opportunityService.getApplications(),
    ])
      .then(([opportunityData, applicationData]) => {
        if (!active) return;
        setOpportunities(opportunityData.opportunities);
        setApplications(applicationData.applications);
      })
      .catch((loadError) => active && setError(loadError.message || 'Could not load the administrator dashboard.'))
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

  const resetForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFieldErrors({});
    setError('');
    setNotice('');
  };

  const startEditing = (opportunity) => {
    setEditingId(opportunity.id);
    setForm({
      title: opportunity.title,
      summary: opportunity.summary || '',
      description: opportunity.description,
      eligibility: opportunity.eligibility || '',
      location: opportunity.location || '',
      deadline: opportunity.deadline ? opportunity.deadline.slice(0, 10) : '',
      status: opportunity.status,
    });
    setFieldErrors({});
    setError('');
    setNotice('');
    document.getElementById('admin-opportunity-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  const saveOpportunity = async (event) => {
    event.preventDefault();
    setBusy(true);
    setFieldErrors({});
    setError('');
    setNotice('');
    const values = { ...form, deadline: form.deadline || null };
    try {
      if (editingId) {
        const data = await opportunityService.updateOpportunity(editingId, values);
        setOpportunities((current) => current.map((item) => (
          String(item.id) === String(data.opportunity.id) ? data.opportunity : item
        )));
        setNotice('Opportunity updated.');
      } else {
        const data = await opportunityService.createOpportunity(values);
        setOpportunities((current) => [data.opportunity, ...current]);
        setNotice('Opportunity created.');
      }
      setEditingId(null);
      setForm(EMPTY_FORM);
    } catch (saveError) {
      if (saveError instanceof ApiError) setFieldErrors(saveError.fieldErrors);
      setError(saveError.message || 'Could not save this opportunity.');
    } finally {
      setBusy(false);
    }
  };

  const deleteOpportunity = async (opportunity) => {
    if (!window.confirm(`Delete "${opportunity.title}"? Opportunities with applications must be closed instead.`)) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await opportunityService.deleteOpportunity(opportunity.id);
      setOpportunities((current) => current.filter((item) => item.id !== opportunity.id));
      if (String(editingId) === String(opportunity.id)) resetForm();
      setNotice('Opportunity deleted.');
    } catch (deleteError) {
      setError(deleteError.message || 'Could not delete this opportunity.');
    } finally {
      setBusy(false);
    }
  };

  const changeApplicationStatus = async (applicationId, status) => {
    setError('');
    setNotice('');
    try {
      const data = await opportunityService.updateApplicationStatus(applicationId, status);
      setApplications((current) => current.map((application) => (
        String(application.id) === String(applicationId)
          ? { ...application, status: data.application.status, updated_at: data.application.updated_at }
          : application
      )));
      setNotice('Application status updated.');
    } catch (statusError) {
      setError(statusError.message || 'Could not update application status.');
    }
  };

  if (initializing) {
    return <Container className="section-space text-center"><Spinner animation="border" role="status" /></Container>;
  }
  if (!user || user.role !== 'admin') {
    return (
      <Container className="section-space">
        <Alert variant="warning">
          {user
            ? `This account (${user.email}) does not have the administrator role.`
            : 'Administrator access is required. Log in with an administrator account to continue.'}
        </Alert>
        <Button as={Link} to="/opportunities" variant="outline-success">View public opportunities</Button>
      </Container>
    );
  }

  const fieldError = (name) => fieldErrors[name] && (
    <Form.Control.Feedback type="invalid">{fieldErrors[name]}</Form.Control.Feedback>
  );

  return (
    <Container className="section-space">
      <div className="mb-4">
        <span className="eyebrow green">Administrator</span>
        <h1 className="mt-2">Opportunities &amp; applications</h1>
        <p>Manage public opportunities and review applications submitted by visitors.</p>
      </div>
      {error && <Alert variant="danger" role="alert">{error}</Alert>}
      {notice && <Alert variant="success" role="status">{notice}</Alert>}
      <div className="d-flex flex-wrap gap-2 mb-4" role="group" aria-label="Dashboard sections">
        <Button variant={view === 'opportunities' ? 'success' : 'outline-success'} onClick={() => setView('opportunities')}>
          Opportunities ({opportunities.length})
        </Button>
        <Button variant={view === 'applications' ? 'success' : 'outline-success'} onClick={() => setView('applications')}>
          Applications ({applications.length})
        </Button>
      </div>

      {loading ? (
        <div className="text-center py-5"><Spinner animation="border" role="status" /><p>Loading dashboard...</p></div>
      ) : view === 'opportunities' ? (
        <>
          <Card className="form-panel mb-5" id="admin-opportunity-form">
            <Card.Body>
              <h2 className="h4 fw-bold mb-4">{editingId ? 'Edit opportunity' : 'Create an opportunity'}</h2>
              <Form onSubmit={saveOpportunity} noValidate>
                <Form.Group className="mb-3" controlId="opportunity-title">
                  <Form.Label>Title</Form.Label>
                  <Form.Control name="title" value={form.title} onChange={updateField} maxLength={180} required isInvalid={!!fieldErrors.title} />
                  {fieldError('title')}
                </Form.Group>
                <Form.Group className="mb-3" controlId="opportunity-summary">
                  <Form.Label>Short summary</Form.Label>
                  <Form.Control as="textarea" rows={2} name="summary" value={form.summary} onChange={updateField} maxLength={300} isInvalid={!!fieldErrors.summary} />
                  <Form.Text>Up to 300 characters; shown on public listing cards.</Form.Text>
                  {fieldError('summary')}
                </Form.Group>
                <Form.Group className="mb-3" controlId="opportunity-description">
                  <Form.Label>Programme or opportunity details</Form.Label>
                  <Form.Control as="textarea" rows={6} name="description" value={form.description} onChange={updateField} minLength={10} maxLength={10000} required isInvalid={!!fieldErrors.description} />
                  {fieldError('description')}
                </Form.Group>
                <Form.Group className="mb-3" controlId="opportunity-eligibility">
                  <Form.Label>Eligibility information <span className="text-muted">(optional)</span></Form.Label>
                  <Form.Control as="textarea" rows={3} name="eligibility" value={form.eligibility} onChange={updateField} maxLength={5000} isInvalid={!!fieldErrors.eligibility} />
                  {fieldError('eligibility')}
                </Form.Group>
                <Row className="g-3">
                  <Col md={6}>
                    <Form.Group className="mb-3" controlId="opportunity-location">
                      <Form.Label>Location <span className="text-muted">(optional)</span></Form.Label>
                      <Form.Control name="location" value={form.location} onChange={updateField} maxLength={180} isInvalid={!!fieldErrors.location} />
                      {fieldError('location')}
                    </Form.Group>
                  </Col>
                  <Col md={3}>
                    <Form.Group className="mb-3" controlId="opportunity-deadline">
                      <Form.Label>Closing date <span className="text-muted">(optional)</span></Form.Label>
                      <Form.Control type="date" name="deadline" value={form.deadline} onChange={updateField} isInvalid={!!fieldErrors.deadline} />
                      {fieldError('deadline')}
                    </Form.Group>
                  </Col>
                  <Col md={3}>
                    <Form.Group className="mb-3" controlId="opportunity-status">
                      <Form.Label>Visibility</Form.Label>
                      <Form.Select name="status" value={form.status} onChange={updateField}>
                        <option value="open">Open for applications</option>
                        <option value="closed">Closed</option>
                      </Form.Select>
                    </Form.Group>
                  </Col>
                </Row>
                <div className="d-flex flex-wrap gap-2">
                  <Button type="submit" variant="success" disabled={busy}>
                    {busy ? 'Saving…' : editingId ? 'Save changes' : 'Create opportunity'}
                  </Button>
                  {editingId && <Button type="button" variant="outline-secondary" onClick={resetForm} disabled={busy}>Cancel edit</Button>}
                </div>
              </Form>
            </Card.Body>
          </Card>
          <h2 className="h4 fw-bold mb-3">All opportunities</h2>
          {opportunities.length === 0 ? (
            <p className="empty-state">No opportunities yet. Create one above to show it in the public hub.</p>
          ) : (
            <Row className="g-3">
              {opportunities.map((opportunity) => (
                <Col xs={12} key={opportunity.id}>
                  <Card>
                    <Card.Body className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
                      <div>
                        <Card.Title className="fw-bold">{opportunity.title}</Card.Title>
                        <Card.Text className="mb-1">{opportunity.summary || opportunity.description.slice(0, 180)}</Card.Text>
                        <small className="text-muted">
                          {opportunity.status === 'open' ? 'Open' : 'Closed'} · Closes {displayDate(opportunity.deadline)} · {opportunity.application_count} application(s)
                        </small>
                      </div>
                      <div className="d-flex flex-wrap gap-2 flex-shrink-0">
                        {opportunity.status === 'open' && <Button as={Link} to={`/opportunities/${opportunity.id}`} variant="outline-success" size="sm">View</Button>}
                        <Button variant="outline-secondary" size="sm" onClick={() => startEditing(opportunity)} disabled={busy}>Edit</Button>
                        <Button variant="outline-danger" size="sm" onClick={() => deleteOpportunity(opportunity)} disabled={busy}>Delete</Button>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>
          )}
        </>
      ) : (
        <>
          <h2 className="h4 fw-bold mb-3">Submitted applications</h2>
          {applications.length === 0 ? (
            <p className="empty-state">No applications have been submitted yet.</p>
          ) : (
            <div className="d-grid gap-3">
              {applications.map((application) => (
                <Card key={application.id} className="application-card">
                  <Card.Body>
                    <div className="d-flex flex-column flex-md-row justify-content-between gap-3">
                      <div>
                        <h3 className="h5 fw-bold mb-1">{application.applicant_name}</h3>
                        <p className="mb-1">
                          <a href={`mailto:${application.applicant_email}`}>{application.applicant_email}</a>
                          {application.phone && <> · <a href={`tel:${application.phone}`}>{application.phone}</a></>}
                        </p>
                        <p className="mb-1"><strong>Opportunity:</strong> {application.opportunity_title}</p>
                        <small className="text-muted">Submitted {new Date(application.created_at).toLocaleString()}</small>
                      </div>
                      <Form.Group className="application-status" controlId={`application-status-${application.id}`}>
                        <Form.Label className="fw-semibold">Status</Form.Label>
                        <Form.Select
                          value={application.status}
                          onChange={(event) => changeApplicationStatus(application.id, event.target.value)}
                          aria-label={`Status for ${application.applicant_name}'s application`}
                        >
                          {APPLICATION_STATUSES.map((status) => (
                            <option key={status} value={status}>{status[0].toUpperCase() + status.slice(1)}</option>
                          ))}
                        </Form.Select>
                      </Form.Group>
                    </div>
                    <div className="application-message mt-3">{application.message}</div>
                  </Card.Body>
                </Card>
              ))}
            </div>
          )}
        </>
      )}
    </Container>
  );
}
