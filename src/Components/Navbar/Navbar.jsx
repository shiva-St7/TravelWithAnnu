import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { ArrowRight, Menu, X } from 'lucide-react';
import Logo from '../Logo';
import './Navbar.css';

const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Our Journeys', path: '/trips' },
    { name: 'Stories', path: '/stories' },
    { name: 'Gallery', path: '/gallery' },
    { name: 'Contact', path: '/contact' },
];

const ease = [0.22, 1, 0.36, 1];

function Navbar() {
    const [isScrolled, setIsScrolled] = useState(false);
    const [isVisible, setIsVisible] = useState(true);
    // Remember which history entry the menu was opened on, so any navigation closes it
    const { key: locationKey } = useLocation();
    const [menuKey, setMenuKey] = useState(null);
    const mobileMenuOpen = menuKey === locationKey;
    const toggleRef = useRef(null);

    const lastScrollY = useRef(0);
    const menuOpenRef = useRef(false);


    const { scrollYProgress } = useScroll();
    const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 28 });

    useEffect(() => {
        menuOpenRef.current = mobileMenuOpen;
        document.body.style.overflow = mobileMenuOpen ? 'hidden' : '';
        return () => {
            document.body.style.overflow = '';
        };
    }, [mobileMenuOpen]);

    // Hide on scroll down, reveal glass bar on scroll up
    useEffect(() => {
        const handleScroll = () => {
            const y = window.scrollY;
            setIsScrolled(y > 30);

            if (menuOpenRef.current) return;

            if (y < 80) setIsVisible(true);
            else if (y > lastScrollY.current + 4) setIsVisible(false);
            else if (y < lastScrollY.current - 4) setIsVisible(true);

            lastScrollY.current = y;
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);


    // Escape, or growing to the desktop layout, closes the mobile menu
    useEffect(() => {
        if (!mobileMenuOpen) return;
        const desktop = window.matchMedia('(min-width: 1024px)');
        const onKey = (e) => {
            if (e.key !== 'Escape') return;
            setMenuKey(null);
            toggleRef.current?.focus();
        };
        const onDesktop = (e) => e.matches && setMenuKey(null);
        window.addEventListener('keydown', onKey);
        desktop.addEventListener('change', onDesktop);
        return () => {
            window.removeEventListener('keydown', onKey);
            desktop.removeEventListener('change', onDesktop);
        };
    }, [mobileMenuOpen]);

    const closeMenu = () => setMenuKey(null);

    return (
        <>
            <motion.header
                initial={{ y: -90 }}
                animate={{ y: isVisible || mobileMenuOpen ? 0 : '-110%' }}
                transition={{ duration: 0.5, ease }}
                onFocus={() => setIsVisible(true)}
                className={`site-navbar ${isScrolled && !mobileMenuOpen ? 'is-scrolled' : ''}`}
            >
                <nav className="navbar-inner" aria-label="Primary">
                    {/* Brand */}
                    <Link to="/" onClick={closeMenu} className="navbar-brand" aria-label="TravelWithAnnu home">
                        <Logo size={42} />
                        <span className="navbar-brand-text">
                            <span className="navbar-brand-name">TravelWith<b>Annu</b></span>
                            <span className="navbar-brand-tagline">Journeys beyond ordinary</span>
                        </span>
                    </Link>

                    {/* Desktop links */}
                    <div className="navbar-links">
                        {navLinks.map((link) => (
                            <NavLink
                                key={link.path}
                                to={link.path}
                                end={link.path === '/'}
                                className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`}
                            >
                                {({ isActive }) => (
                                    <>
                                        {link.name}
                                        {isActive && (
                                            <motion.span
                                                layoutId="navbar-indicator"
                                                className="navbar-indicator"
                                                transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                                            />
                                        )}
                                    </>
                                )}
                            </NavLink>
                        ))}
                    </div>

                    {/* Desktop CTA */}
                    <div className="navbar-actions">
                        <Link to="/contact" className="btn navbar-cta">
                            Plan your journey
                        </Link>
                    </div>

                    {/* Mobile toggle */}
                    <button
                        ref={toggleRef}
                        type="button"
                        onClick={() => setMenuKey(mobileMenuOpen ? null : locationKey)}
                        aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
                        aria-expanded={mobileMenuOpen}
                        className="navbar-menu-toggle"
                    >
                        {mobileMenuOpen ? <X size={22} strokeWidth={1.5} /> : <Menu size={22} strokeWidth={1.5} />}
                    </button>
                </nav>

                <motion.div className="navbar-progress" style={{ scaleX: progress }} />
            </motion.header>

            {/* Mobile panel */}
            <AnimatePresence>
                {mobileMenuOpen && (
                    <motion.div
                        className="navbar-mobile-overlay"
                        initial={{ clipPath: 'inset(0 0 100% 0)' }}
                        animate={{ clipPath: 'inset(0 0 0% 0)' }}
                        exit={{ clipPath: 'inset(0 0 100% 0)' }}
                        transition={{ duration: 0.55, ease }}
                        onClick={closeMenu}
                    >
                        <motion.div
                            className="navbar-mobile-panel"
                            initial={{ y: -30 }}
                            animate={{ y: 0 }}
                            exit={{ y: -30 }}
                            transition={{ duration: 0.45, ease }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="navbar-mobile-inner">
                                {navLinks.map((link, index) => (
                                    <motion.div
                                        key={link.path}
                                        initial={{ opacity: 0, x: -16 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: 0.08 + index * 0.06, duration: 0.4, ease }}
                                    >
                                        <NavLink
                                            to={link.path}
                                            end={link.path === '/'}
                                            onClick={closeMenu}
                                            className={({ isActive }) =>
                                                `navbar-mobile-link ${isActive ? 'active' : ''}`
                                            }
                                        >
                                            {link.name}
                                        </NavLink>
                                    </motion.div>
                                ))}

                                <Link to="/contact" onClick={closeMenu} className="btn navbar-cta--block">
                                    Plan your journey <ArrowRight size={18} />
                                </Link>

                                
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}

export default Navbar;