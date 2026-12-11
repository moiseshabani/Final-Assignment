import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Alert from 'react-bootstrap/Alert';
import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';
import Col from 'react-bootstrap/Col';
import Container from 'react-bootstrap/Container';
import Row from 'react-bootstrap/Row';
import Spinner from 'react-bootstrap/Spinner';
import Table from 'react-bootstrap/Table';
import { useAuth } from '../context/AuthContext.jsx';
import { trainingSignupService } from '../services/trainingSignupService.js';

export default function AdminTrainingSignupsPage() {
  const { user, initializing } = useAuth();
  const [programs, setPrograms] = useState([]);
  const [signups, setSignups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user?.role !== 'admin') return undefined;

    let active = true;
    trainingSignupService.getAdminDashboard()
      .then((data) => {
        if (!active) return;
        setPrograms(data.programs);
        setSignups(data.signups);
      })
      .catch((loadError) => active && setError(loadError.message || 'Could not load training sign-ups.'))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [user?.role]);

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
        <Button as={Link} to="/programs" variant="outline-success">View training programmes</Button>
      </Container>
    );
  }

  const totalSignups = programs.reduce((total, program) => total + program.signup_count, 0);

  return (
    <Container className="section-space">
      <span className="eyebrow green">Administrator</span>
      <h1 className="mt-2">Training sign-ups</h1>
      <p>See how many people have registered their interest in each training programme.</p>
      {error && <Alert variant="danger" role="alert">{error}</Alert>}
      {loading ? (
        <div className="text-center py-5"><Spinner animation="border" role="status" /><p>Loading training sign-ups...</p></div>
      ) : (
        <>
          <Row className="g-3 mb-5">
            {programs.map((program) => (
              <Col xs={12} sm={6} lg={4} key={program.program_slug}>
                <Card className="training-count-card h-100">
                  <Card.Body>
                    <Card.Title>{program.program_name}</Card.Title>
                    <p className="training-count">{program.signup_count}</p>
                    <Card.Text className="mb-0">sign-up{program.signup_count === 1 ? '' : 's'}</Card.Text>
                  </Card.Body>
                </Card>
              </Col>
            ))}
            <Col xs={12}>
              <p className="mb-0"><strong>Total sign-ups across programmes:</strong> {totalSignups}</p>
            </Col>
          </Row>

          <h2 className="h4 fw-bold mb-3">Recent registrations</h2>
          {signups.length === 0 ? (
            <p className="empty-state">No training sign-ups have been received yet.</p>
          ) : (
            <Table responsive striped hover className="training-signup-table">
              <thead>
                <tr>
                  <th scope="col">Programme</th>
                  <th scope="col">Name</th>
                  <th scope="col">Email</th>
                  <th scope="col">Phone</th>
                  <th scope="col">Registered</th>
                </tr>
              </thead>
              <tbody>
                {signups.map((signup) => {
                  const program = programs.find((item) => item.program_slug === signup.program_slug);
                  return (
                    <tr key={signup.id}>
                      <td>{program?.program_name || signup.program_slug}</td>
                      <td>{signup.name}</td>
                      <td><a href={`mailto:${signup.email}`}>{signup.email}</a></td>
                      <td>{signup.phone || '—'}</td>
                      <td>{new Date(signup.created_at).toLocaleString()}</td>
                    </tr>
                  );
                })}
              </tbody>
            </Table>
          )}
        </>
      )}
    </Container>
  );
}
