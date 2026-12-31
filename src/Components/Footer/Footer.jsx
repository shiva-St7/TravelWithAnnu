import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    ArrowRight,
    Mail,
    MapPin,
    ArrowUp,
} from 'lucide-react';
import Logo from '../Logo';
import './Footer.css';

const BRAND = 'TravelWithAnnu'; // keep identical to the Navbar brand

const footerLinks = [
    { name: 'Home', path: '/' },
    { name: 'Our Journeys', path: '/trips' },
    { name: 'Stories', path: '/stories' },
    { name: 'Gallery', path: '/gallery' },
    { name: 'Contact', path: '/contact' },
];

const experiences = [
    ['By helicopter', '/trips?trip=kailash-by-helicopter'],
    ['Via Lhasa', '/trips?trip=kailash-via-lhasa'],
    ['Upcoming journeys', '/trips#upcoming'],
    ['Private groups', '/contact?interest=private'],
];

const ease = [0.22, 1, 0.36, 1];

function Footer() {
    const scrollTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

    return (
        <footer className="site-footer">
            <div className="footer-container">
                {/* Closing statement */}
                <motion.div
                    className="footer-statement"
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-80px' }}
                    transition={{ duration: 0.9, ease }}
                >
                    <p className="footer-quote">
                        Luxury journeys through sacred landscapes, where
                        extraordinary destinations meet inner discovery.
                    </p>
                    <Link to="/contact" className="btn">
                        Plan your journey <ArrowRight size={18} />
                    </Link>
                </motion.div>

                <div className="footer-grid">
                    {/* Brand */}
                    <div className="footer-brand">
                        <Link to="/" className="footer-logo" aria-label={`${BRAND} home`}>
                            <Logo size={48} />
                            <span className="footer-brand-name">{BRAND}</span>
                        </Link>

                        <p className="footer-description">
                            Discover extraordinary journeys through the Himalayas.
                            Meaningful travel, timeless landscapes and the kind of
                            connections that stay with you long after you return.
                        </p>

                        
                    </div>

                    {/* Explore */}
                    <nav aria-label="Footer">
                        <h3 className="footer-heading">Explore</h3>
                        <ul className="footer-links">
                            {footerLinks.map((link) => (
                                <li key={link.path}>
                                    <Link to={link.path} className="footer-link">
                                        {link.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </nav>

                    {/* Experiences */}
                    <div>
                        <h3 className="footer-heading">Experiences</h3>
                        <ul className="footer-links">
                            {experiences.map(([item, path]) => (
                                <li key={item}>
                                    <Link to={path} className="footer-link">
                                        {item}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Contact */}
                    <div>
                        <h3 className="footer-heading">Get in touch</h3>

                        <Link to="/contact" className="footer-contact-item"><Mail size={17} /> Prepare an enquiry</Link>
                        <div className="footer-contact-item">
                            <MapPin size={17} strokeWidth={1.5} />
                            <span>Jaipur, Rajasthan, India</span>
                        </div>
                    </div>
                </div>

                {/* Oversized wordmark, letters widen under the pointer */}
                <div className="footer-wordmark" aria-hidden="true">
                    {[...BRAND].map((c, i) => <span key={i}>{c}</span>)}
                </div>

                {/* Bottom bar */}
                <div className="footer-bottom">
                    <p>
                        © {new Date().getFullYear()} {BRAND}. All rights reserved.
                    </p>

                    <div className="footer-legal">
                        <Link to="/privacy">Privacy Policy</Link>
                        <Link to="/terms">Terms &amp; Conditions</Link>
                    </div>

                    <button
                        type="button"
                        className="footer-top"
                        onClick={scrollTop}
                        aria-label="Back to top"
                    >
                        <ArrowUp size={16} strokeWidth={1.6} />
                    </button>
                </div>
            </div>
        </footer>
    );
}

export default Footer;