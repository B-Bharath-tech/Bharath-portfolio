import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowUpRight, Github, Globe, X } from 'lucide-react';

export function parseProjectList(value, separator = /\r?\n/) {
  let items = value;

  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return [];

    items = null;
    if (trimmed.startsWith('[')) {
      try {
        items = JSON.parse(trimmed);
      } catch {
        items = null;
      }
    }

    if (!Array.isArray(items)) items = trimmed.split(separator);
  }

  if (!Array.isArray(items)) return [];

  return items.map((item) => String(item ?? '').trim()).filter(Boolean);
}

export function ProjectVisual({ project, variant = 'card' }) {
  const num = project.number || '01';
  const cat = (project.category || 'Project').toUpperCase();
  const numericSeed = parseInt(num, 10) || 1;
  const motif = numericSeed % 3;

  return (
    <div className={`project-visual project-visual--${variant} motif-${motif}`} aria-hidden="true">
      <div className="visual-grid-lines" />
      {variant === 'card' && <div className="project-card-glint" />}
      {motif === 0 && (
        <div className="visual-geometry">
          <span className="geo-ring geo-ring-lg" />
          <span className="geo-ring geo-ring-sm" />
          <span className="geo-cross">+</span>
        </div>
      )}
      {motif === 1 && (
        <div className="visual-geometry">
          <span className="geo-bar geo-bar-1" />
          <span className="geo-bar geo-bar-2" />
          <span className="geo-bar geo-bar-3" />
          <span className="geo-bar geo-bar-4" />
        </div>
      )}
      {motif === 2 && (
        <div className="visual-geometry">
          <span className="geo-slab geo-slab-1" />
          <span className="geo-slab geo-slab-2" />
          <span className="geo-dot-accent" />
        </div>
      )}

      <div className="visual-hud-top">
        <span className="visual-index">/{num}</span>
        <span className="visual-cat">{cat}</span>
      </div>

      <div className="visual-hud-bottom">
        <span className="visual-monogram">{(project.title || 'PR').slice(0, 2).toUpperCase()}</span>
        <span className="visual-label">CASE STUDY</span>
      </div>
    </div>
  );
}

const sectionItem = {
  hidden: { opacity: 0, y: 22 },
  visible: (custom = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.48,
      delay: custom * 0.07,
      ease: [0.22, 1, 0.36, 1],
    },
  }),
};

export default function ProjectDrawer({ project, onClose }) {
  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [project, onClose]);

  const description = project?.description?.trim() || '';
  const aboutText = project?.about?.trim() || '';
  const normalizedDescription = description.replace(/\s+/g, ' ');
  const hasDistinctOverview =
    aboutText && aboutText.replace(/\s+/g, ' ') !== normalizedDescription;
  const problem = project?.problem?.trim() || '';
  const contribution = project?.contribution?.trim() || '';
  const features = parseProjectList(project?.features);
  const tags = parseProjectList(project?.tags, /,|\r?\n/);
  const hasGithub = Boolean(project?.github);
  const hasLiveDemo = Boolean(project?.live_url);
  const hiddenFields = new Set([
    'id',
    'number',
    'category',
    'title',
    'description',
    'about',
    'problem',
    'features',
    'contribution',
    'tags',
    'github',
    'live_url',
    'published',
    'created_at',
    'updated_at',
    'user_id',
    'owner_id',
    'created_by',
  ]);
  const additionalDetails = Object.entries(project || {}).filter(
    ([key, value]) => {
      if (hiddenFields.has(key) || value == null) return false;
      if (typeof value === 'string') return value.trim().length > 0;
      if (Array.isArray(value)) return value.length > 0;
      if (typeof value === 'object') return Object.keys(value).length > 0;
      return true;
    }
  );

  let sectionNum = 1;
  const nextIndex = () => String(sectionNum++).padStart(2, '0');

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          className="case-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-study-title"
        >
          <motion.div
            className="case-overlay-scroll"
            initial={{ opacity: 0, y: 32, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.99 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Sticky Top Header */}
            <header className="case-topbar">
              <div className="case-topbar-inner">
                <button
                  type="button"
                  className="case-back-btn"
                  onClick={onClose}
                >
                  <ArrowLeft size={16} />
                  <span>Back to Projects</span>
                </button>

                <div className="case-topbar-meta">
                  <span className="mono-chip">/{project.number}</span>
                  {project.category && (
                    <span className="case-topbar-cat">{project.category}</span>
                  )}
                </div>

                <button
                  type="button"
                  className="case-close-btn"
                  onClick={onClose}
                  aria-label="Close project showcase"
                >
                  <X size={20} />
                </button>
              </div>
            </header>

            {/* Main Showcase Content */}
            <article className="case-container">
              <motion.div
                className="case-hero-header"
                variants={sectionItem}
                initial="hidden"
                animate="visible"
                custom={0}
              >
                <span className="eyebrow-mono case-eyebrow">
                  {project.category || 'Project'} · /{project.number}
                </span>

                <h2 id="case-study-title" className="case-title">
                  {project.title}
                </h2>

                {description && (
                  <p className="case-hero-description">{description}</p>
                )}

                {(hasGithub || hasLiveDemo) && (
                  <div className="case-quick-links">
                    {hasGithub && (
                      <motion.a
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.97 }}
                        href={project.github}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-lime"
                      >
                        <Github size={16} />
                        <span>View GitHub Repository</span>
                        <ArrowUpRight size={15} />
                      </motion.a>
                    )}
                    {hasLiveDemo && (
                      <motion.a
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.97 }}
                        href={project.live_url}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-outline-light"
                      >
                        <Globe size={16} />
                        <span>Live Demo</span>
                        <ArrowUpRight size={15} />
                      </motion.a>
                    )}
                  </div>
                )}
              </motion.div>

              <motion.div
                className="case-visual-frame"
                variants={sectionItem}
                initial="hidden"
                animate="visible"
                custom={1.2}
              >
                <ProjectVisual project={project} variant="showcase" />
              </motion.div>

              {/* Project Overview */}
              {hasDistinctOverview && (
                <motion.section
                  className="case-section"
                  variants={sectionItem}
                  initial="hidden"
                  animate="visible"
                  custom={2}
                >
                  <div className="case-section-label">
                    <span>{nextIndex()}</span>
                    <h3>Project Overview</h3>
                  </div>
                  <div className="case-section-content">
                    <p className="case-overview-text">{aboutText}</p>
                  </div>
                </motion.section>
              )}

              {/* Problem Statement (only when real data exists) */}
              {problem && (
                <motion.section
                  className="case-section"
                  variants={sectionItem}
                  initial="hidden"
                  animate="visible"
                  custom={3}
                >
                  <div className="case-section-label">
                    <span>{nextIndex()}</span>
                    <h3>Problem Statement</h3>
                  </div>
                  <div className="case-section-content">
                    <p className="case-body-text">{problem}</p>
                  </div>
                </motion.section>
              )}

              {/* Key Features (only when real data exists) */}
              {features.length > 0 && (
                <motion.section
                  className="case-section"
                  variants={sectionItem}
                  initial="hidden"
                  animate="visible"
                  custom={4}
                >
                  <div className="case-section-label">
                    <span>{nextIndex()}</span>
                    <h3>Key Features</h3>
                  </div>
                  <div className="case-section-content">
                    <ul className="case-feature-list">
                      {features.map((feat, idx) => (
                        <li key={idx}>{feat}</li>
                      ))}
                    </ul>
                  </div>
                </motion.section>
              )}

              {/* My Contribution (only when real data exists) */}
              {contribution && (
                <motion.section
                  className="case-section"
                  variants={sectionItem}
                  initial="hidden"
                  animate="visible"
                  custom={5}
                >
                  <div className="case-section-label">
                    <span>{nextIndex()}</span>
                    <h3>My Contribution</h3>
                  </div>
                  <div className="case-section-content">
                    <p className="case-body-text">{contribution}</p>
                  </div>
                </motion.section>
              )}

              {/* Technologies Used (only when real tags exist) */}
              {tags.length > 0 && (
                <motion.section
                  className="case-section"
                  variants={sectionItem}
                  initial="hidden"
                  animate="visible"
                  custom={6}
                >
                  <div className="case-section-label">
                    <span>{nextIndex()}</span>
                    <h3>Technologies Used</h3>
                  </div>
                  <div className="case-section-content">
                    <div className="case-tech-grid">
                      {tags.map((tag) => (
                        <span key={tag} className="case-tech-pill">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </motion.section>
              )}

              {additionalDetails.map(([field, value]) => (
                <motion.section
                  key={field}
                  className="case-section"
                  variants={sectionItem}
                  initial="hidden"
                  animate="visible"
                  custom={7}
                >
                  <div className="case-section-label">
                    <span>{nextIndex()}</span>
                    <h3>
                      {field
                        .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
                        .replace(/[_-]+/g, ' ')
                        .replace(/\b\w/g, (letter) => letter.toUpperCase())}
                    </h3>
                  </div>
                  <div className="case-section-content">
                    {Array.isArray(value) ? (
                      <ul className="case-feature-list">
                        {value.map((item, index) => (
                          <li key={`${field}-${index}`}>
                            {typeof item === 'object'
                              ? JSON.stringify(item)
                              : String(item)}
                          </li>
                        ))}
                      </ul>
                    ) : typeof value === 'object' ? (
                      <pre className="case-extra-json">
                        {JSON.stringify(value, null, 2)}
                      </pre>
                    ) : (
                      <p className="case-body-text">{String(value)}</p>
                    )}
                  </div>
                </motion.section>
              ))}

              {/* Footer */}
              <footer className="case-footer">
                <button
                  type="button"
                  className="case-back-btn"
                  onClick={onClose}
                >
                  <ArrowLeft size={16} />
                  <span>Back to all projects</span>
                </button>

                <div className="case-footer-links">
                  {hasGithub && (
                    <a
                      href={project.github}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-lime"
                    >
                      <Github size={15} />
                      <span>GitHub Repository</span>
                      <ArrowUpRight size={14} />
                    </a>
                  )}
                  {hasLiveDemo && (
                    <a
                      href={project.live_url}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-outline-light"
                    >
                      <Globe size={15} />
                      <span>Open Live Demo</span>
                      <ArrowUpRight size={14} />
                    </a>
                  )}
                </div>
              </footer>
            </article>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
