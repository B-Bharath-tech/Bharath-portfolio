import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import ScrollText from './ScrollText';

const NAV_ITEMS = [
  { label: 'About', href: '#about', index: '01' },
  { label: 'Skills', href: '#skills', index: '02' },
  { label: 'Projects', href: '#projects', index: '03' },
  { label: 'Journey', href: '#journey', index: '04' },
  { label: 'Contact', href: '#contact', index: '05' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState('home');

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const ids = ['home', 'about', 'skills', 'projects', 'journey', 'contact'];
    const sections = ids.map((id) => document.getElementById(id)).filter(Boolean);
    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: '-40% 0px -45% 0px' }
    );

    sections.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="site-header-inner">
          <a className="wordmark" href="#home" onClick={closeMenu} aria-label="B Bharath home">
            <span className="wordmark-badge">BB</span>
            <span className="wordmark-text">
              <ScrollText mode="letters">
                BHARATH<span className="accent-dot">.</span>
              </ScrollText>
            </span>
          </a>

          <nav className="desktop-nav" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => {
              const isActive = `#${activeId}` === item.href;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  className={`nav-link ${isActive ? 'is-active' : ''}`}
                >
                  <span className="nav-index"><ScrollText>{item.index}</ScrollText></span>
                  <span><ScrollText>{item.label}</ScrollText></span>
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-dot"
                      className="nav-active-indicator"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    />
                  )}
                </a>
              );
            })}
          </nav>

          <div className="header-actions">
            <a className="header-cta" href="#contact">
              <span><ScrollText>Let&apos;s Talk</ScrollText></span>
              <ArrowUpRight size={14} />
            </a>

            <button
              type="button"
              className="menu-button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="mobile-drawer"
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="mobile-drawer-inner">
              <div className="mobile-drawer-label">
                <ScrollText>NAVIGATION</ScrollText>
              </div>
              <nav className="mobile-nav-list" aria-label="Mobile navigation">
                {NAV_ITEMS.map((item, idx) => (
                  <motion.a
                    key={item.href}
                    href={item.href}
                    onClick={closeMenu}
                    className="mobile-nav-link"
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 * idx, duration: 0.3 }}
                  >
                    <span className="mobile-nav-idx">
                      <ScrollText>{item.index}</ScrollText>
                    </span>
                    <span><ScrollText>{item.label}</ScrollText></span>
                    <ArrowUpRight size={18} className="mobile-nav-arrow" />
                  </motion.a>
                ))}
              </nav>

              <div className="mobile-drawer-footer">
                <a
                  href="/documents/Bharath_Resume.pdf"
                  download="Bharath_Resume.pdf"
                  className="btn btn-lime"
                  onClick={closeMenu}
                >
                  <ScrollText>Download Resume</ScrollText>
                </a>
                <a href="mailto:bbharath0369@gmail.com" className="mobile-email">
                  <ScrollText>bbharath0369@gmail.com</ScrollText>
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
