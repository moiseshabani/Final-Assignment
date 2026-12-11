import { useEffect, useState } from 'react';
import { Link, Routes, Route, useParams } from 'react-router-dom';
import NavScrollExample from './components/navmenu.jsx';
import AdminPostsPage from './components/AdminPostsPage.jsx';
import OpportunitiesPage from './components/OpportunitiesPage.jsx';
import AdminOpportunitiesPage from './components/AdminOpportunitiesPage.jsx';
import AdminTrainingSignupsPage from './components/AdminTrainingSignupsPage.jsx';
import TrainingSignupForm from './components/TrainingSignupForm.jsx';
import { request } from './services/api.js';
import { contentPages } from './data/pageContent.js';
import { getTrainingProgramForPath, trainingPrograms } from './data/trainingPrograms.js';
import Container from 'react-bootstrap/Container';
import Carousel from 'react-bootstrap/Carousel';
import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Alert from 'react-bootstrap/Alert';
import Spinner from 'react-bootstrap/Spinner';
import Form from 'react-bootstrap/Form';

const CONTACT_EMAIL = '1991morenosantiago@gmail.com';
const WHATSAPP_NUMBER = '256789113077';
const WHATSAPP_LINK = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('Hello, I would like to get in touch with Skills for Hope.')}`;

function ContactForm() {
function handleSubmit(event) {
event.preventDefault();
const formData = new FormData(event.currentTarget);
const name = String(formData.get('name') || '');
const email = String(formData.get('email') || '');
const subject = String(formData.get('subject') || '');
const message = String(formData.get('message') || '');
const body = `Name: ${name}\nEmail: ${email}\n\n${message}`;
window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

return (
<section className="mt-5" aria-labelledby="contact-form-title">
<h2 id="contact-form-title">Message Skills for Hope</h2>
<p>
Your email app will open with your message addressed to{' '}
<a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
</p>
<Form onSubmit={handleSubmit}>
<Form.Group className="mb-3" controlId="contact-name">
<Form.Label>Your name</Form.Label>
<Form.Control name="name" autoComplete="name" required maxLength={100} />
</Form.Group>
<Form.Group className="mb-3" controlId="contact-email">
<Form.Label>Your email</Form.Label>
<Form.Control name="email" type="email" autoComplete="email" required maxLength={254} />
</Form.Group>
<Form.Group className="mb-3" controlId="contact-subject">
<Form.Label>Subject</Form.Label>
<Form.Control name="subject" required maxLength={180} />
</Form.Group>
<Form.Group className="mb-3" controlId="contact-message">
<Form.Label>Message</Form.Label>
<Form.Control name="message" as="textarea" rows={5} required minLength={10} maxLength={5000} />
</Form.Group>
<Button type="submit" variant="success">Prepare email</Button>
</Form>
<p className="mt-4 mb-0">
Prefer WhatsApp? <a href={WHATSAPP_LINK} target="_blank" rel="noreferrer">Message us on WhatsApp</a>.
</p>
</section>
);
}

function SiteFooter() {
return (
<footer className="bg-dark text-light py-4 mt-5">
<Container>
<div className="d-flex flex-column flex-md-row justify-content-between gap-3">
<div>
<strong>Skills for Hope</strong>
<p className="mb-0">Practical skills. Brighter futures.</p>
</div>
<div>
<h2 className="h5">Contact Skills for Hope</h2>
<a className="d-block text-light" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
<a className="d-block text-light" href={WHATSAPP_LINK} target="_blank" rel="noreferrer">
WhatsApp: +256 789 113 077
</a>
<Link className="d-block text-light mt-1" to="/contact">Contact form</Link>
</div>
</div>
<p className="mt-4 mb-0 text-center">Copyright © 2026 Skills for Hope. All rights reserved.</p>
</Container>
</footer>
);
}

// Load blog posts from the backend
function usePosts() {
const [posts, setPosts] = useState([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState('');
useEffect(() => {
async function loadPosts() {
try {
const data = await request('/posts');
setPosts(data.posts || []);
} catch (err) {
setError(err.message || 'Could not load blog posts.');
} finally {
setLoading(false);
}
}
loadPosts();
}, []);
return { posts, loading, error };
}
// Display blog posts
function BlogSection({ posts, loading, error, limit }) {
const visiblePosts = limit ? posts.slice(0, limit) : posts;
return (
<section className="py-5">
<Container>
<div className="text-center mb-4">
<h2 className="fw-bold">Skills, Stories &amp; Hope</h2>
<p>Training updates, learner experiences, and progress from our workshops.</p>
</div>
{loading && (
<div className="text-center">
<Spinner animation="border" />
<p>Loading blog posts...</p>
</div>
)}
{error && <Alert variant="warning">{error}</Alert>}
{!loading && !error && posts.length === 0 && (
<p className="text-center">
No blog posts are available yet.
</p>
)}
<Row className="g-4">
{visiblePosts.map((post) => (
<Col key={post.id} md={6} lg={4}>
<Card className="h-100 shadow-sm">
{post.image && (
  <Card.Img
    variant="top"
    src={post.image}
    alt={`Picture for ${post.title}`}
    style={{ height: '220px', objectFit: 'cover' }}
  />
)}
<Card.Body>
<Card.Title>{post.title}</Card.Title>
<Card.Text>
{post.excerpt ||
(post.content || '').slice(0, 180)}
</Card.Text>
<small className="text-muted d-block mb-3">
{post.author_name || 'Skills for Hope'}
{post.created_at &&
` • ${new Date(post.created_at).toLocaleDateString()}`}
</small>
<Button
as={Link}
to={`/blog/${post.id}`}
variant="success"
>
Read More
</Button>
</Card.Body>
</Card>
</Col>
))}
</Row>
{limit && posts.length > limit && (
<div className="text-center mt-4">
<Button as={Link} to="/blog" variant="outline-success">
View All Blog Posts
</Button>
</div>
)}
</Container>
</section>
);
}
// Homepage
function HomePage() {
const blog = usePosts();
const slides = [
  {
    image: '/images/carpentry_workshop.jpg',
    alt: 'Carpentry and woodworking training',
    title: 'Skills That Restore Hope',
    description: 'Refugee-led practical training in carpentry, repair, leather work, and manufacturing—creating skills that can support a person and a family.',
    link: '/programs',
    action: 'Explore Our Programs',
  },
  {
    image: '/images/phone & pc repair.jpg',
    alt: 'Phone and computer repair training',
    title: 'Technical Skills for Independence',
    description: 'From basic diagnosis to hands-on hardware and software repair, our trainees learn the confidence to work independently or start a workshop.',
    link: '/programs/repair',
    action: 'Learn More',
  },
  {
    image: '/images/All team_1.png',
    alt: 'Refugee skills and community learning',
    title: 'Creating Refugee-Led Opportunities',
    description: 'A family-led effort in Kyaka II refugee settlement is helping trainees become makers, technicians, trainers, and small-business owners.',
    link: '/support',
    action: 'Support Our Mission',
  },
];
return (
<>
<Container fluid className="p-0">
<Carousel className="home-carousel" fade interval={5000} controls indicators pause={false}>
{slides.map((slide) => (
  <Carousel.Item key={slide.title}>
    <img className="d-block w-100" src={slide.image} alt={slide.alt} />
    <Carousel.Caption>
      <h1 className="fw-bold">{slide.title}</h1>
      <p>{slide.description}</p>
      <Button as={Link} to={slide.link} variant="success">{slide.action}</Button>
    </Carousel.Caption>
  </Carousel.Item>
))}
</Carousel>
</Container>
<Container className="py-5 text-center">
<h2 className="fw-bold">Refugee-Led Skills. Stronger Families.</h2>
<p className="lead">
Empowering communities through practical skills,
vocational training, and opportunities for a better future.
</p>
</Container>
<BlogSection {...blog} limit={3} />
</>
);
}
// Full blog listing
function BlogPage() {
const blog = usePosts();
return (
<Container className="py-5">
<h1 className="fw-bold mb-4">Workshop Stories &amp; Updates</h1>
<BlogSection {...blog} />
</Container>
);
}
// Individual blog post
function BlogPostPage() {
const { id } = useParams();
const [post, setPost] = useState(null);
const [loading, setLoading] = useState(true);
const [error, setError] = useState('');
useEffect(() => {
async function loadPost() {
try {
const data = await request(`/posts/${id}`);
setPost(data.post);
} catch (err) {
setError(err.message || 'Could not load this post.');
} finally {
setLoading(false);
}
}
loadPost();
}, [id]);
if (loading) {
return (
<Container className="py-5">
<Spinner animation="border" />
<p>Loading post...</p>
</Container>
);
}
if (error) {
return (
<Container className="py-5">
<Alert variant="warning">{error}</Alert>
<Link to="/blog">Back to Blog</Link>
</Container>
);
}
if (!post) return null;
return (
<Container className="py-5" style={{ maxWidth: '850px' }}>
<Link to="/blog">← Back to Blog</Link>
{post.image && (
<img
src={post.image}
alt={`Picture for ${post.title}`}
className="detail-image mt-4"
/>
)}
<h1 className="fw-bold mt-4">{post.title}</h1>
<p className="text-muted">
{post.author_name || 'Skills for Hope'}
{post.created_at &&
` • ${new Date(post.created_at).toLocaleDateString()}`}
</p>
{post.excerpt && <p className="lead">{post.excerpt}</p>}
<div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.8 }}>
{post.content}
</div>
</Container>
);
}
// Simple pages for navigation links
function InfoPage({ page }) {
const trainingProgram = getTrainingProgramForPath(page.path);
const isTrainingPage = page.path === '/programs' || Boolean(trainingProgram);
return (
<>
<header
  className="page-intro"
  style={{ '--page-background-image': `url("${page.backgroundImage || '/images/example-workshop.svg'}")` }}
>
<Container>
<span className="eyebrow green">Skills for Hope</span>
<h1>{page.title}</h1>
<p>{page.description}</p>
</Container>
</header>
<Container className="content-page section-space">
<div className="narrow-copy mb-5">
{page.paragraphs.map((paragraph) => (
<p key={paragraph}>{paragraph}</p>
))}
</div>
{page.path === '/programs' && (
<section className="training-program-options mb-5" aria-labelledby="training-program-options-title">
<h2 id="training-program-options-title" className="h3 fw-bold mb-3">Choose a training programme</h2>
<Row className="g-3">
{trainingPrograms.map((program) => (
<Col key={program.slug} xs={12} md={6} xl={4}>
<Card className="h-100">
<Card.Body className="d-flex flex-column">
<Card.Title className="fw-bold">{program.name}</Card.Title>
<Card.Text className="flex-grow-1">{program.description}</Card.Text>
<Button as={Link} to={program.path} variant="outline-success" className="align-self-start">
View programme details
</Button>
</Card.Body>
</Card>
</Col>
))}
</Row>
</section>
)}
{isTrainingPage && <TrainingSignupForm key={page.path} fixedProgram={trainingProgram} />}
{page.path === '/contact' && <ContactForm />}
{page.externalResources && page.externalResources.length > 0 && (
<section className="info-panel mb-5" aria-labelledby="external-resources-title">
<h2 id="external-resources-title">Public Recognition &amp; Stories</h2>
<p>Learn more about our workshops and the communities where the work continues.</p>
<ul className="mb-0">
{page.externalResources.map((resource) => (
<li key={resource.url} className="mb-2">
<a href={resource.url} target="_blank" rel="noreferrer">{resource.label}</a>
</li>
))}
</ul>
</section>
)}
{page.images.length > 0 && (
<section aria-labelledby="page-gallery-title">
<div className="section-heading">
<h2 id="page-gallery-title">{page.galleryTitle}</h2>
</div>
<Row className="g-4">
{page.images.map((image) => (
<Col key={image.src} sm={6} lg={4}>
<figure className="content-gallery-card">
<figcaption>{image.caption}</figcaption>
<img src={image.src} alt={image.alt} loading="lazy" />
</figure>
</Col>
))}
</Row>
</section>
)}
<div className="text-center mt-5">
<Button as={Link} to="/" variant="success">
Return Home
</Button>
</div>
</Container>
</>
);
}
function App() {
return (
<>
<NavScrollExample />
<Routes>
<Route path="/" element={<HomePage />} />
<Route path="/blog" element={<BlogPage />} />
<Route path="/blog/:id" element={<BlogPostPage />} />
<Route path="/admin/posts" element={<AdminPostsPage />} />
<Route path="/opportunities" element={<OpportunitiesPage />} />
<Route path="/opportunities/:id" element={<OpportunitiesPage />} />
<Route path="/admin/opportunities" element={<AdminOpportunitiesPage />} />
<Route path="/admin/training-signups" element={<AdminTrainingSignupsPage />} />
{contentPages.map((page) => (
<Route key={page.path} path={page.path} element={<InfoPage page={page} />} />
))}
<Route path="*" element={<InfoPage page={{
title: 'Page Not Available',
description: 'This page could not be found on Skills for Hope.',
paragraphs: ['The address may have changed or the page may no longer be available. Use the navigation menu or return to the homepage.'],
images: contentPages[0].images,
}} />} />
</Routes>
<SiteFooter />
</>
);
}
export default App;
