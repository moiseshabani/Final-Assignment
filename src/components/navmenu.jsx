import { useState } from 'react';
import { Link } from 'react-router-dom';
import Container from 'react-bootstrap/Container';
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';
import NavDropdown from 'react-bootstrap/NavDropdown';
import Button from 'react-bootstrap/Button';
import AuthOffcanvas from './AuthOffcanvas.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function NavMenu() {
  const [showAuth, setShowAuth] = useState(false);
  const { user, initializing } = useAuth();
  return <>
    <Navbar expand="xl" className="site-navbar py-3" variant="dark">
      <Container fluid="xl">
        <Navbar.Brand as={Link} to="/" className="brand-mark">
          <img src="/images/logo_1.jpg" alt="" className="brand-logo" />
          <span>Skills for Hope<small>Practical skills. Brighter futures.</small></span>
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="main-navbar" />
        <Navbar.Collapse id="main-navbar">
          <Nav className="ms-auto align-items-xl-center">
            <Nav.Link as={Link} to="/">Home</Nav.Link>
            <NavDropdown title="About Us" id="about-dropdown">
              <NavDropdown.Item as={Link} to="/about">Our Journey</NavDropdown.Item>
              <NavDropdown.Item as={Link} to="/mission">Purpose &amp; Vision</NavDropdown.Item>
              <NavDropdown.Item as={Link} to="/team">Our Family Team</NavDropdown.Item>
            </NavDropdown>
            <NavDropdown title="Skills & Training" id="programs-dropdown">
              <NavDropdown.Item as={Link} to="/programs/carpentry">Carpentry &amp; Woodworking</NavDropdown.Item>
              <NavDropdown.Item as={Link} to="/programs/repair">Phone &amp; Computer Repair</NavDropdown.Item>
              <NavDropdown.Item as={Link} to="/programs/sandal-making">Sandals &amp; Leather Crafts</NavDropdown.Item>
            </NavDropdown>
            <Nav.Link as={Link} to="/opportunities">Opportunities</Nav.Link>
            <NavDropdown title="Our Results" id="impact-dropdown">
              <NavDropdown.Item as={Link} to="/impact">Training Achievements</NavDropdown.Item>
              <NavDropdown.Item as={Link} to="/success-stories">Graduate Stories</NavDropdown.Item>
              <NavDropdown.Item as={Link} to="/impact-reports">Training Records &amp; Recognition</NavDropdown.Item>
            </NavDropdown>
            <Nav.Link as={Link} to="/blog">Blog</Nav.Link>
            {user?.role === 'admin' && <>
              <Nav.Link as={Link} to="/admin/posts">Manage Posts</Nav.Link>
              <Nav.Link as={Link} to="/admin/opportunities">Manage Opportunities</Nav.Link>
              <Nav.Link as={Link} to="/admin/training-signups">Training Sign-ups</Nav.Link>
            </>}
            <NavDropdown title="Join Our Work" id="involved-dropdown">
              <NavDropdown.Item as={Link} to="/volunteer">Volunteer With Us</NavDropdown.Item>
              <NavDropdown.Item as={Link} to="/partnerships">Become a Partner</NavDropdown.Item>
              <NavDropdown.Item as={Link} to="/donate-tools">Give Tools &amp; Materials</NavDropdown.Item>
            </NavDropdown>
            <Nav.Link as={Link} to="/contact">Contact</Nav.Link>
            <Button variant="success" as={Link} to="/support" className="support-nav ms-xl-3">Support Us</Button>
            <Button variant="outline-light" className="account-nav ms-xl-2 mt-2 mt-xl-0" onClick={() => setShowAuth(true)} aria-label="Open account">
              {initializing ? '…' : user ? user.name.split(' ')[0] : 'Login / Sign up'}
            </Button>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
    <AuthOffcanvas show={showAuth} onHide={() => setShowAuth(false)} />
  </>;
}
