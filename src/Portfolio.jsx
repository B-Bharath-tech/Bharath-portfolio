import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import emailjs from '@emailjs/browser';
import {
  motion,
  useInView,
  useMotionValue,
  useSpring,
  useScroll,
  useTransform,
  useReducedMotion,
} from 'framer-motion';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Check,
  Copy,
  Download,
  Github,
  Linkedin,
  Mail,
  Send,
} from 'lucide-react';
import { supabase } from './supabase';
import CustomCursor from './components/CustomCursor';
import HeroCanvas from './components/HeroCanvas';
import Navbar from './components/Navbar';
import ScrollProgress from './components/ScrollProgress';
import ScrollText from './components/ScrollText';
import ProjectDrawer, {
  parseProjectList,
  ProjectVisual,
} from './components/ProjectDrawer';
import useScrollAnimations from './hooks/useScrollAnimations';

const HERO_NAME = 'BHARATH'.split('');

const EMAILJS_SERVICE_ID = 'service_hdsjxfg';
const EMAILJS_TEMPLATE_ID = 'template_sb3zp1s';
const EMAILJS_PUBLIC_KEY = 'o3vModQKHNRhymQc6';

const TICKER_ITEMS = [
  'PYTHON', 'SQL', 'C++', 'POSTGRESQL', 'SQLITE',
  'PANDAS', 'NUMPY', 'SCIKIT-LEARN', 'MACHINE LEARNING',
  'FASTAPI', 'FLASK', 'DJANGO', 'REACT', 'TYPESCRIPT',
  'GENERATIVE AI', 'STREAMLIT', 'PLOTLY', 'AWS S3',
  'GIT', 'GITHUB',
];

const SKILL_GROUPS = [
  {
    index: '01',
    title: 'Programming Languages',
    items: ['Python', 'SQL', 'C++'],
  },
  {
    index: '02',
    title: 'Data Science & Machine Learning',
    items: [
      'Pandas',
      'NumPy',
      'Scikit-learn',
      'Exploratory Data Analysis',
      'Predictive Modeling',
      'Classification',
      'Demand Forecasting',
      'NLP',
    ],
  },
  {
    index: '03',
    title: 'Backend & Web Development',
    items: [
      'FastAPI',
      'Flask',
      'Django',
      'Pydantic',
      'REST APIs',
      'React',
      'TypeScript',
      'HTML',
      'CSS',
      'Tailwind CSS',
    ],
  },
  {
    index: '04',
    title: 'Databases',
    items: ['PostgreSQL', 'SQLite'],
  },
  {
    index: '05',
    title: 'AI & Visualization',
    items: [
      'Generative AI',
      'Prompt Engineering',
      'Streamlit',
      'Plotly',
      'Interactive Dashboards',
    ],
  },
  {
    index: '06',
    title: 'Tools & Platforms',
    items: [
      'Git',
      'GitHub',
      'AWS S3',
      'VS Code',
      'Android Studio',
    ],
  },
];

const ABOUT_INTERESTS = [
  'Artificial Intelligence & Machine Learning',
  'Data Science & Predictive Analytics',
  'Backend & API Development',
  'Full-Stack Web Development',
  'Generative AI & NLP',
];

const ABOUT_FACTS = [
  {
    label: 'Education',
    value: 'B.E. Computer Science and Engineering (Data Science)',
  },
  {
    label: 'College',
    value: "Alva's Institute of Engineering and Technology",
  },
  {
    label: 'Duration',
    value: '2023–2027',
  },
];

const ABOUT_HIGHLIGHTS = [
  'Team Leader – Gemini Prompt-A-Thon, VIT Chennai',
  'NPTEL – Python for Data Science',
  'NPTEL – Programming in Modern C++',
];

const JOURNEY_TIMELINE = [
  {
    period: '2023 — 2027',
    tag: 'EDUCATION',
    title: 'B.Tech / B.E. Computer Science & Engineering (Data Science)',
    org: "Alva's Institute of Engineering and Technology · VTU",
    description:
      'Studying core computer science fundamentals, data structures, databases, analytics, and software engineering while applying concepts through practical academic and personal projects.',
  },
  {
    period: 'CORE FOCUS',
    tag: 'TECHNICAL JOURNEY',
    title: 'Software Development, Backend & Data Workflows',
    org: 'Python · C · C++ · Django · SQL · MongoDB',
    description:
      'Strengthening problem-solving with Python, C, and C++, building backend applications with Django, and structuring data with SQL and MongoDB.',
  },
  {
    period: 'ANALYTICS & BI',
    tag: 'DATA EXPLORATION',
    title: 'Data Analytics & Visual Storytelling',
    org: 'Tableau · Excel · Data Analytics',
    description:
      'Exploring datasets, uncovering practical insights, and presenting findings clearly through spreadsheets and interactive visual dashboards.',
  },
  {
    period: 'CURRENTLY',
    tag: 'LEARNING',
    title: 'Cross-Platform Mobile Development',
    org: 'Flutter · Dart · Android Studio · Figma',
    description:
      'Actively learning Flutter and Dart to expand from backend and data-focused projects into designing and building mobile applications.',
  },
];

const PRELOADER_B =
  'M0 0H62C88 0 98 14 98 35C98 50 91 61 80 66C94 71 102 84 102 101C102 126 88 140 62 140H0Z M34 30V55H55C63 55 68 51 68 42C68 34 63 30 55 30Z M34 83V110H57C66 110 71 105 71 96C71 88 66 83 57 83Z';

const PRELOADER_B_MASK = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 132 140' preserveAspectRatio='none'><path transform='translate(30 0) skewX(-12)' fill-rule='evenodd' d='${PRELOADER_B}'/></svg>`
)}")`;

const PRELOADER_CRAWL = [
  { at: 0, value: 0 },
  { at: 1100, value: 55 },
  { at: 2330, value: 78 },
  { at: 5000, value: 90 },
];

const fillTransform = (value) =>
  `translateY(${105 - value * 1.17}%)`;

const barTransform = (value) =>
  `scaleX(${value / 100})`;

// ==========================================
// SMOOTH PRELOADER PROGRESS ENGINE
// ==========================================

function runPreloaderProgress(root, frames, duration) {
  if (!root) {
    return null;
  }

  const levels = Array.from(
    root.querySelectorAll('.preloader-level')
  );

  const bar = root.querySelector('.preloader-bar i');
  const count = root.querySelector('.preloader-count');

  if (!levels.length || !bar || !count) {
    return null;
  }

  const timed = (transform) =>
    frames.map((frame) => ({
      offset: frame.at / duration,
      transform: transform(frame.value),
    }));

  const options = {
    duration,
    fill: 'forwards',
    easing: 'linear',
  };

  const animations = [
    ...levels.map((element) =>
      element.animate(timed(fillTransform), options)
    ),
    bar.animate(timed(barTransform), options),
  ];

  const value = () => {
    const currentTime = Number(animations[0].currentTime) || 0;

    const time = Math.max(
      0,
      Math.min(currentTime, duration)
    );

    const next = frames.findIndex(
      (frame) => frame.at >= time
    );

    if (next === -1) {
      return frames[frames.length - 1].value;
    }

    if (next === 0) {
      return frames[0].value;
    }

    const previousFrame = frames[next - 1];
    const nextFrame = frames[next];

    const progress =
      (time - previousFrame.at) /
      (nextFrame.at - previousFrame.at);

    return (
      previousFrame.value +
      (nextFrame.value - previousFrame.value) * progress
    );
  };

  let frameId = null;
  let counterStopped = false;

  const tick = () => {
    if (counterStopped) return;

    count.textContent = `${Math.round(value())}%`;

    frameId = window.requestAnimationFrame(tick);
  };

  tick();

  const stopCounter = () => {
    counterStopped = true;

    if (frameId !== null) {
      window.cancelAnimationFrame(frameId);
      frameId = null;
    }
  };

  return {
    value,

    finished: animations[0].finished,

    stopCounter,

    stop: () => {
      stopCounter();

      animations.forEach((animation) => {
        animation.cancel();
      });
    },
  };
}

const revealUp = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.65,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

const projectContentReveal = {
  hidden: { opacity: 0, y: 15 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.42,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

const projectContentStagger = {
  hidden: {},
  visible: {
    transition: {
      delayChildren: 0.08,
      staggerChildren: 0.065,
    },
  },
};

const SVG_NS = 'http://www.w3.org/2000/svg';

function measureJourneySegment(svg, d) {
  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', d);
  svg.appendChild(path);
  const length = path.getTotalLength();
  svg.removeChild(path);
  return length;
}

function ProjectJourneyCard({
  project,
  index,
  point,
  scrollProgress,
  onSelect,
  onPointerMove,
  prefersReducedMotion,
  onCardRef,
}) {
  const cardRef = useRef(null);
  const isInView = useInView(cardRef, {
    once: false,
    amount: 0.15,
  });
  const revealStart = Math.max(0, point.progress - 0.035);
  const revealEnd = Math.min(1, point.progress + 0.035);
  const reveal = useTransform(
    scrollProgress,
    [revealStart, Math.max(revealStart + 0.001, revealEnd)],
    [0, 1]
  );
  const opacity = prefersReducedMotion ? 1 : reveal;
  const y = useTransform(reveal, [0, 1], [18, 0]);
  const scale = useTransform(reveal, [0, 1], [0.97, 1]);
  const contentState = prefersReducedMotion || isInView ? 'visible' : 'hidden';

  return (
    <motion.article
      className={`project-editorial-card project-journey-card project-journey-card--${index % 2 === 0 ? 'above' : 'below'}`}
      ref={(node) => {
        cardRef.current = node;
        onCardRef(node);
      }}
      style={{
        left: point.left,
        top: point.top,
        width: point.width,
        height: point.height,
        opacity,
        y,
        scale,
      }}
      onPointerMove={onPointerMove}
    >
      <motion.button
        type="button"
        className="project-card-visual-btn"
        onClick={() => onSelect(project)}
        aria-label={`Open case study for ${project.title}`}
        initial={prefersReducedMotion ? false : 'hidden'}
        animate={contentState}
        variants={projectContentReveal}
      >
        <ProjectVisual project={project} variant="card" />
      </motion.button>

      <motion.div
        className="project-card-body"
        initial={prefersReducedMotion ? false : 'hidden'}
        animate={contentState}
        variants={projectContentStagger}
      >
        <motion.h3
          className="project-card-title"
          variants={projectContentReveal}
        >
          {project.title}
        </motion.h3>

        <motion.p
          className="project-card-desc"
          variants={projectContentReveal}
        >
          {project.description}
        </motion.p>

        {project.tags?.length > 0 && (
          <motion.div
            className="tag-list"
            variants={projectContentStagger}
          >
            {project.tags.slice(0, 5).map((tag) => (
              <motion.span
                key={tag}
                className="tag-item"
                variants={projectContentReveal}
              >
                {tag}
              </motion.span>
            ))}
          </motion.div>
        )}

        <motion.div
          className="project-card-footer"
          variants={projectContentReveal}
        >
          <button
            type="button"
            className="card-link-btn"
            onClick={() => onSelect(project)}
          >
            <span>View Case Study</span>
            <ArrowUpRight size={15} />
          </button>

          {project.github ? (
            <a
              href={project.github}
              target="_blank"
              rel="noreferrer"
              className="card-gh-link"
            >
              <Github size={14} />
              <span>GitHub</span>
            </a>
          ) : (
            <span className="card-gh-link">Link pending</span>
          )}
        </motion.div>
      </motion.div>
    </motion.article>
  );
}

function ProjectJourneyMarker({ point, scrollProgress }) {
  const revealStart = Math.max(0, point.progress - 0.035);
  const revealEnd = Math.max(point.progress, 0.001);
  const connectorProgress = useTransform(
    scrollProgress,
    [revealStart, revealEnd],
    [0, 1]
  );
  const markerOpacity = useTransform(
    scrollProgress,
    [Math.max(0, point.progress - 0.025), revealEnd],
    [0.25, 1]
  );

  return (
    <g>
      <motion.path
        className="project-horizontal-connector"
        d={`M ${point.x} ${point.y} L ${point.x} ${point.connectorY}`}
        style={{ pathLength: connectorProgress }}
      />
      <motion.circle
        className="project-horizontal-marker"
        cx={point.x}
        cy={point.y}
        r="5"
        style={{ opacity: markerOpacity }}
      />
    </g>
  );
}

function ProjectHorizontalJourney({
  projects,
  onSelect,
  onPointerMove,
  prefersReducedMotion,
}) {
  const journeyRef = useRef(null);
  const stageRef = useRef(null);
  const svgRef = useRef(null);
  const cardRefs = useRef([]);
  const [geometry, setGeometry] = useState(null);
  const [pathPoints, setPathPoints] = useState([]);
  const { scrollYProgress } = useScroll({
    target: journeyRef,
    offset: ['start start', 'end end'],
  });
  const trackX = useTransform(
    scrollYProgress,
    [0, 1],
    [0, -(geometry?.travelDistance || 0)]
  );

  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage || projects.length === 0) {
      setGeometry(null);
      setPathPoints([]);
      return undefined;
    }

    let frame = 0;

    const measure = () => {
      const viewportWidth = stage.clientWidth;
      const headerHeight = parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue('--header-h')
      ) || 76;
      const stageHeight = Math.max(480, window.innerHeight - headerHeight);
      const staticFallback =
        projects.length === 1 || window.innerHeight < headerHeight + 520;
      const isMobile = viewportWidth <= 600;
      const cardWidth = isMobile
        ? Math.min(360, viewportWidth * 0.86)
        : Math.min(460, Math.max(320, viewportWidth * 0.38));
      const cardHeight = Math.min(340, stageHeight * 0.44);
      const gap = isMobile
        ? Math.max(36, viewportWidth * 0.1)
        : Math.min(120, Math.max(64, viewportWidth * 0.075));
      const step = cardWidth + gap;
      const sidePadding = Math.max(0, (viewportWidth - cardWidth) / 2);
      const travelDistance = Math.max(0, (projects.length - 1) * step);
      const trackWidth = viewportWidth + travelDistance;
      const centerY = stageHeight / 2;
      const cardGap = Math.min(24, stageHeight * 0.035);
      const freeVerticalSpace = Math.max(
        0,
        stageHeight - cardHeight * 2 - cardGap * 2
      );
      const amplitude = Math.min(34, freeVerticalSpace / 2);
      const anchors = projects.map((_, index) => {
        const x = sidePadding + cardWidth / 2 + index * step;
        const progress = trackWidth > 0 ? x / trackWidth : 0.5;
        const wave = 10 * progress * (1 - progress) * (2 * progress - 1);
        const y = centerY + wave * amplitude;
        const above = index % 2 === 0;

        return {
          x,
          y,
          left: x - cardWidth / 2,
          top: above ? y - cardHeight - cardGap : y + cardGap,
          width: cardWidth,
          height: cardHeight,
          connectorY: above ? y - cardGap : y + cardGap,
        };
      });

      const start = { x: 0, y: centerY };
      const end = { x: trackWidth, y: centerY };
      const pathSegments = [];
      let pathD = '';

      const appendCurve = (from, control1, control2, to) => {
        const segment =
          `M ${from.x} ${from.y} C ${control1.x} ${control1.y}, ` +
          `${control2.x} ${control2.y}, ${to.x} ${to.y}`;
        pathSegments.push(segment);
        pathD += pathD
          ? ` C ${control1.x} ${control1.y}, ${control2.x} ${control2.y}, ${to.x} ${to.y}`
          : segment;
      };

      const firstAnchor = anchors[0];
      appendCurve(
        start,
        { x: firstAnchor.x * 0.58, y: start.y },
        { x: firstAnchor.x * 0.78, y: firstAnchor.y },
        firstAnchor
      );

      const tension = 1 / 6;
      for (let index = 0; index < anchors.length - 1; index += 1) {
        const current = anchors[index];
        const next = anchors[index + 1];
        const previous =
          anchors[index - 1] || {
            x: current.x - step,
            y: current.y - (next.y - current.y),
          };
        const following =
          anchors[index + 2] || {
            x: next.x + step,
            y: next.y + (next.y - current.y),
          };
        appendCurve(
          current,
          {
            x: current.x + (next.x - previous.x) * tension,
            y: current.y + (next.y - previous.y) * tension,
          },
          {
            x: next.x - (following.x - current.x) * tension,
            y: next.y - (following.y - current.y) * tension,
          },
          next
        );
      }

      const lastAnchor = anchors[anchors.length - 1];
      appendCurve(
        lastAnchor,
        {
          x: lastAnchor.x + (end.x - lastAnchor.x) * 0.3,
          y: lastAnchor.y,
        },
        {
          x: lastAnchor.x + (end.x - lastAnchor.x) * 0.72,
          y: end.y,
        },
        end
      );

      setGeometry({
        stageHeight,
        trackWidth,
        travelDistance,
        scrollHeight: stageHeight + travelDistance + headerHeight,
        staticFallback,
        pathD,
        pathSegments,
        cards: anchors,
      });
    };

    const scheduleMeasure = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(measure);
    };

    measure();
    const observer = new ResizeObserver(scheduleMeasure);
    observer.observe(stage);
    cardRefs.current.slice(0, projects.length).forEach((card) => {
      if (card) observer.observe(card);
    });
    window.addEventListener('resize', scheduleMeasure);

    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('resize', scheduleMeasure);
    };
  }, [projects]);

  useLayoutEffect(() => {
    const svg = svgRef.current;
    if (!svg || !geometry) {
      setPathPoints([]);
      return;
    }

    const lengths = geometry.pathSegments.map((segment) =>
      measureJourneySegment(svg, segment)
    );
    const totalLength = lengths.reduce((total, length) => total + length, 0);
    let traversedLength = lengths[0] || 0;
    const points = geometry.cards.map((card, index) => {
      const point = {
        ...card,
        progress: totalLength > 0 ? traversedLength / totalLength : 1,
      };
      if (index < geometry.cards.length - 1) {
        traversedLength += lengths[index + 1] || 0;
      }
      return point;
    });

    setPathPoints(points);
  }, [geometry]);

  const staticMode = prefersReducedMotion || Boolean(geometry?.staticFallback);

  return (
    <div
      className={`project-horizontal-journey${staticMode ? ' project-horizontal-journey--static' : ''}`}
      ref={journeyRef}
      style={{
        '--journey-stage-height': `${geometry?.stageHeight || 720}px`,
        height: staticMode ? 'auto' : `${geometry?.scrollHeight || 900}px`,
      }}
    >
      <div
        className="project-horizontal-stage"
        ref={stageRef}
      >
        <motion.div
          className="project-horizontal-track"
          style={{
            width: staticMode ? undefined : geometry?.trackWidth,
            height: staticMode ? undefined : geometry?.stageHeight,
            x: staticMode ? 0 : trackX,
          }}
        >
          {!staticMode && geometry && (
            <svg
              className="project-horizontal-svg"
              ref={svgRef}
              viewBox={`0 0 ${geometry.trackWidth} ${geometry.stageHeight}`}
              aria-hidden="true"
              focusable="false"
            >
              <path className="project-horizontal-track-line" d={geometry.pathD} />
              <motion.path
                className="project-horizontal-active-line"
                d={geometry.pathD}
                style={{ pathLength: scrollYProgress }}
              />
              {pathPoints.slice(0, projects.length).map((point, index) => (
                <ProjectJourneyMarker
                  key={`${projects[index]?.number || index}-node`}
                  point={point}
                  scrollProgress={scrollYProgress}
                />
              ))}
            </svg>
          )}

          {projects.map((project, index) => {
            const point = pathPoints[index] || {
              ...(geometry?.cards[index] || {}),
              progress: (index + 1) / (projects.length + 1),
            };

            return (
              <ProjectJourneyCard
                key={`${project.number}-${project.title}`}
                ref={(node) => {
                  cardRefs.current[index] = node;
                }}
                project={project}
                index={index}
                point={point}
                scrollProgress={scrollYProgress}
                onSelect={onSelect}
                onPointerMove={onPointerMove}
                prefersReducedMotion={staticMode}
                onCardRef={(node) => {
                  cardRefs.current[index] = node;
                }}
              />
            );
          })}
        </motion.div>
      </div>
    </div>
  );
}

function AboutNeuralVisual({ prefersReducedMotion }) {
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const rotateX = useSpring(useTransform(pointerY, [-1, 1], [7, -7]), {
    damping: 24,
    stiffness: 150,
    mass: 0.6,
  });
  const rotateY = useSpring(useTransform(pointerX, [-1, 1], [-9, 9]), {
    damping: 24,
    stiffness: 150,
    mass: 0.6,
  });

  const handlePointerMove = (event) => {
    if (prefersReducedMotion || event.pointerType !== 'mouse') return;

    const bounds = event.currentTarget.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;

    pointerX.set(
      Math.max(-1, Math.min(1, ((event.clientX - bounds.left) / bounds.width - 0.5) * 2))
    );
    pointerY.set(
      Math.max(-1, Math.min(1, ((event.clientY - bounds.top) / bounds.height - 0.5) * 2))
    );
  };

  const resetPointer = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  return (
    <motion.figure
      className="about-process-visual about-3d-visual"
      role="img"
      aria-label="Interactive 3D composition representing artificial intelligence, machine learning, data science, and software development"
      variants={revealUp}
      initial={prefersReducedMotion ? 'visible' : 'hidden'}
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
    >
      <div className="about-process-topline">
        <span>NEURAL SYSTEM / 01</span>
        <span className="about-process-status">
          <i aria-hidden="true" />
          CONCEPT → MODEL
        </span>
      </div>

      <motion.div
        className="about-3d-stage"
        style={{
          rotateX,
          rotateY,
          transformPerspective: 950,
        }}
        onPointerMove={handlePointerMove}
        onPointerLeave={resetPointer}
        aria-hidden="true"
      >
        <div className="about-3d-scene">
          <svg
            className="about-3d-connections"
            viewBox="0 0 400 300"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path d="M73 72 C125 72 139 112 176 135" />
            <path d="M327 70 C275 72 261 112 224 135" />
            <path d="M73 229 C125 228 139 188 176 165" />
            <path d="M327 231 C275 228 261 188 224 165" />
            <circle cx="73" cy="72" r="3" />
            <circle cx="327" cy="70" r="3" />
            <circle cx="73" cy="229" r="3" />
            <circle cx="327" cy="231" r="3" />
          </svg>

          <span className="about-3d-ring about-3d-ring--one" />
          <span className="about-3d-ring about-3d-ring--two" />

          <div className="about-3d-cube-wrap">
            <div className="about-3d-cube">
              <span className="about-3d-face about-3d-face--front">
                <small>CORE</small>
                <strong>AI</strong>
              </span>
              <span className="about-3d-face about-3d-face--back">
                <small>MODEL</small>
                <strong>01</strong>
              </span>
              <span className="about-3d-face about-3d-face--right">ML</span>
              <span className="about-3d-face about-3d-face--left">DS</span>
              <span className="about-3d-face about-3d-face--top">BUILD</span>
              <span className="about-3d-face about-3d-face--bottom">DATA</span>
            </div>
          </div>

          <div className="about-3d-node about-3d-node--ml">
            <span className="about-3d-node-mark">ML</span>
            <span className="about-3d-node-label">LEARNING</span>
          </div>
          <div className="about-3d-node about-3d-node--data">
            <span className="about-3d-node-mark">DS</span>
            <span className="about-3d-node-label">DATA SCIENCE</span>
          </div>
          <div className="about-3d-node about-3d-node--software">
            <span className="about-3d-node-mark">&lt;/&gt;</span>
            <span className="about-3d-node-label">SOFTWARE</span>
          </div>
          <div className="about-3d-node about-3d-node--ai">
            <span className="about-3d-node-mark">AI</span>
            <span className="about-3d-node-label">INTELLIGENCE</span>
          </div>

          <span className="about-3d-particle about-3d-particle--one" />
          <span className="about-3d-particle about-3d-particle--two" />
          <span className="about-3d-particle about-3d-particle--three" />
        </div>
      </motion.div>

      <figcaption className="about-process-caption">
        <span>AI &amp; ML</span>
        <i aria-hidden="true" />
        <span>DATA SCIENCE</span>
        <i aria-hidden="true" />
        <span>SOFTWARE</span>
      </figcaption>
    </motion.figure>
  );
}

export default function Portfolio() {
  const [projects, setProjects] = useState([]);
  const [projectsLoading, setProjectsLoading] = useState(true);
  const [projectsError, setProjectsError] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedProject, setSelectedProject] = useState(null);

  const [form, setForm] = useState({
    name: '',
    email: '',
    message: '',
  });

  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [copiedEmail, setCopiedEmail] = useState(false);

  const heroRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  // ==========================================
  // INITIAL PORTFOLIO PRELOADER
  // ==========================================

  const [showPreloader, setShowPreloader] = useState(true);
  const [preloaderExiting, setPreloaderExiting] = useState(false);
  const [minimumTimeElapsed, setMinimumTimeElapsed] = useState(false);

  // ==========================================
  // GSAP SCROLL ANIMATIONS
  // ==========================================

  useScrollAnimations({
    enabled: !prefersReducedMotion && !showPreloader,
  });

  const preloaderRef = useRef(null);
  const progressRef = useRef(null);

  const portfolioReady = !projectsLoading;

  useEffect(() => {
    if (prefersReducedMotion) {
      setShowPreloader(false);
      return undefined;
    }

    const minimumTimer = window.setTimeout(() => {
      setMinimumTimeElapsed(true);
    }, 1800);

    return () => {
      window.clearTimeout(minimumTimer);
    };
  }, [prefersReducedMotion]);

  // ==========================================
  // INITIAL PROGRESS ANIMATION
  // ==========================================

  useEffect(() => {
    if (prefersReducedMotion) {
      return undefined;
    }

    const progress = runPreloaderProgress(
      preloaderRef.current,
      PRELOADER_CRAWL,
      5000
    );

    progressRef.current = progress;

    return () => {
      progress?.stop();

      if (progressRef.current === progress) {
        progressRef.current = null;
      }
    };
  }, [prefersReducedMotion]);

  // ==========================================
  // COMPLETE PROGRESS AND EXIT
  // ==========================================

  useEffect(() => {
    if (
      prefersReducedMotion ||
      !portfolioReady ||
      !minimumTimeElapsed
    ) {
      return undefined;
    }

    const currentProgress = progressRef.current;

    if (!currentProgress) {
      return undefined;
    }

    let active = true;
    let removeTimer;

    const from = currentProgress.value();

    currentProgress.stop();

    const completionProgress = runPreloaderProgress(
      preloaderRef.current,
      [
        { at: 0, value: from },
        { at: 350, value: 100 },
      ],
      350
    );

    if (!completionProgress) {
      return undefined;
    }

    progressRef.current = completionProgress;

    completionProgress.finished
      .then(() => {
        if (!active) return;

        completionProgress.stopCounter();

        setPreloaderExiting(true);

        removeTimer = window.setTimeout(() => {
          setShowPreloader(false);
        }, 1100);
      })
      .catch(() => {
        // Animation was cancelled during cleanup.
      });

    return () => {
      active = false;

      window.clearTimeout(removeTimer);

      completionProgress.stop();

      if (progressRef.current === completionProgress) {
        progressRef.current = null;
      }
    };
  }, [
    portfolioReady,
    minimumTimeElapsed,
    prefersReducedMotion,
  ]);

  // ==========================================
  // HERO SCROLL ANIMATIONS
  // ==========================================

  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const heroTitleY = useTransform(
    heroScroll,
    [0, 1],
    [0, prefersReducedMotion ? 0 : -46]
  );

  const heroContentOpacity = useTransform(
    heroScroll,
    [0, 0.75],
    [1, prefersReducedMotion ? 1 : 0.28]
  );

  // ==========================================
  // HERO NAME LETTER ANIMATION
  // ==========================================

  const hiddenLetter = {
    opacity: 0,
    y: 75,
    rotateX: -65,
    filter: 'blur(12px)',
  };

  const visibleLetter = {
    opacity: 1,
    y: 0,
    rotateX: 0,
    filter: 'blur(0px)',
  };

  const nameLetterTransition = (index) => ({
    duration: 0.85,
    delay: 0.12 + index * 0.085,
    ease: [0.22, 1, 0.36, 1],
  });

  const handleCardPointerMove = (e) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();

    const x =
      ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 100;

    const y =
      ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 100;

    card.style.setProperty('--card-mx', `${x.toFixed(1)}%`);
    card.style.setProperty('--card-my', `${y.toFixed(1)}%`);
  };

  const handleHeroPointerMove = (e) => {
    const el = heroRef.current;

    if (!el) return;

    const rect = el.getBoundingClientRect();

    const xPct =
      ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 100;

    el.style.setProperty('--hero-pointer-x', `${xPct.toFixed(2)}%`);
    el.style.setProperty('--hero-pointer-active', '1');
  };

  const handleHeroPointerLeave = () => {
    const el = heroRef.current;

    if (!el) return;

    el.style.setProperty('--hero-pointer-active', '0');
  };

  // ==========================================
  // LOAD PROJECTS FROM SUPABASE
  // ==========================================

  useEffect(() => {
    let active = true;

    const loadProjects = async () => {
      setProjectsLoading(true);
      setProjectsError('');

      const { data, error: fetchError } = await supabase
        .from('projects')
        .select('*')
        .eq('published', true)
        .order('number', { ascending: true });

      if (!active) return;

      if (fetchError) {
        console.error('Supabase project loading error:', fetchError);

        setProjectsError(
          'Projects could not be loaded right now. Please try again later.'
        );

        setProjects([]);
      } else {
        const ordered = (data || []).map((project, index) => ({
          ...project,
          number:
            project.number || String(index + 1).padStart(2, '0'),
          tags: parseProjectList(project.tags, /,|\r?\n/),
        }));

        setProjects(ordered);
      }

      setProjectsLoading(false);
    };

    loadProjects();

    return () => {
      active = false;
    };
  }, []);

  // ==========================================
  // PROJECT FILTERING
  // ==========================================

  const categories = useMemo(() => {
    const unique = new Set(
      projects.map((p) => p.category).filter(Boolean)
    );

    return ['All', ...Array.from(unique)];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    if (activeCategory === 'All') return projects;

    return projects.filter(
      (p) => p.category === activeCategory
    );
  }, [projects, activeCategory]);

  // ==========================================
  // CONTACT FORM
  // ==========================================

  const updateField = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));

    setSent(false);
    setError('');
  };

  const sendMessage = async (e) => {
    e.preventDefault();

    setSending(true);
    setSent(false);
    setError('');

    try {
      await emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        {
          name: form.name,
          email: form.email,
          message: form.message,
        },
        { publicKey: EMAILJS_PUBLIC_KEY }
      );

      setSent(true);

      setForm({
        name: '',
        email: '',
        message: '',
      });
    } catch (err) {
      console.error('EmailJS send error:', err);

      setError(
        'Your message could not be sent. Please try again or email me directly.'
      );
    } finally {
      setSending(false);
    }
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(
        'bbharath0369@gmail.com'
      );

      setCopiedEmail(true);

      setTimeout(() => {
        setCopiedEmail(false);
      }, 2000);
    } catch {
      setCopiedEmail(false);
    }
  };

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <>
      <style>{`
        .site-preloader {
          position: fixed;
          inset: 0;
          z-index: 100000;
        }

        .preloader-panel {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 22px;
          background: #151513;
          will-change: transform;
        }

        .preloader-panel--lime {
          background: var(--accent, #d2ff00);
        }

        .preloader-curve {
          position: absolute;
          top: calc(100% - 1px);
          left: 0;
          width: 100%;
          height: 14vh;
          fill: #151513;
        }

        .preloader-panel--lime .preloader-curve {
          fill: var(--accent, #d2ff00);
        }

        .preloader-mark {
          position: relative;
          width: min(170px, 40vw);
          aspect-ratio: 250 / 140;
        }

        .preloader-letter {
          position: absolute;
          top: 0;
          left: 1.6%;
          width: 52.8%;
          height: 100%;
          will-change: transform, opacity;
          animation: preloader-slam 1s cubic-bezier(0.22, 1, 0.36, 1) both;
        }

        .preloader-letter--second {
          left: 48%;
          animation-delay: 0.12s;
        }

        .preloader-letter svg {
          display: block;
          width: 100%;
          height: 100%;
          overflow: visible;
        }

        .preloader-outline {
          fill: none;
          stroke: #f3f0e8;
          stroke-width: 2.5;
          stroke-dasharray: 0.16 0.09;
          animation: preloader-run 2.4s linear infinite;
        }

        .preloader-fill,
        .preloader-level,
        .preloader-ripple {
          position: absolute;
        }

        .preloader-fill {
          inset: 0;
          overflow: hidden;
          -webkit-mask-size: 100% 100%;
          mask-size: 100% 100%;
        }

        .preloader-level {
          inset: 0;
          will-change: transform;
          transform: translateY(105%);
        }

        .preloader-ripple {
          top: 0;
          left: 0;
          width: 200%;
          height: 130%;
          fill: var(--accent, #d2ff00);
          will-change: transform;
          animation: preloader-ripple 1.8s linear infinite;
        }

        .preloader-streak {
          position: absolute;
          left: 0;
          width: 28vw;
          height: 2px;
          background: linear-gradient(
            90deg,
            transparent,
            var(--accent, #d2ff00)
          );
          transform: translateX(-30vw);
          animation: preloader-streak 1.8s cubic-bezier(0.45, 0, 0.55, 1)
            infinite both;
        }

        .preloader-meter {
          display: flex;
          align-items: center;
          gap: 12px;
          color: #f3f0e8;
          font-family: var(--font-mono, monospace);
          font-size: 11px;
          letter-spacing: 0.2em;
        }

        .preloader-bar {
          width: min(120px, 28vw);
          height: 2px;
          background: rgba(243, 240, 232, 0.18);
          overflow: hidden;
        }

        .preloader-bar i {
          display: block;
          width: 100%;
          height: 100%;
          background: var(--accent, #d2ff00);
          transform-origin: left;
          transform: scaleX(0);
          will-change: transform;
        }

        .preloader-count {
          min-width: 4ch;
          font-variant-numeric: tabular-nums;
        }

        /* HERO NAME LETTER ANIMATION */
        .hero-display-title {
          perspective: 1000px;
        }

        .hero-display-title .hero-letter {
          display: inline-block;
          transform-origin: bottom center;
          backface-visibility: hidden;
          will-change: transform, opacity, filter;
        }

        @keyframes preloader-slam {
          from {
            opacity: 0;
            transform: translateX(-48px) skewX(-14deg);
          }

          to {
            opacity: 1;
            transform: none;
          }
        }

        @keyframes preloader-run {
          to {
            stroke-dashoffset: -1;
          }
        }

        @keyframes preloader-ripple {
          to {
            transform: translateX(-50%);
          }
        }

        @keyframes preloader-streak {
          to {
            transform: translateX(130vw);
          }
        }
      `}</style>

      {/* INITIAL LOADING SCREEN */}

      {showPreloader && (
        <div
          ref={preloaderRef}
          className="site-preloader"
          role="status"
          aria-label="Loading portfolio"
        >
          {['lime', 'dark'].map((layer) => (
            <motion.div
              key={layer}
              className={`preloader-panel preloader-panel--${layer}`}
              initial={{ transform: 'translateY(0%)' }}
              animate={{
                transform: preloaderExiting
                  ? 'translateY(-115%)'
                  : 'translateY(0%)',
              }}
              transition={{
                duration: 0.95,
                delay: layer === 'lime' ? 0.12 : 0,
                ease: [0.65, 0, 0.35, 1],
              }}
            >
              {layer === 'dark' && (
                <>
                  {[
                    { top: '30%', animationDelay: '0s' },
                    { top: '64%', animationDelay: '0.35s' },
                    { top: '73%', animationDelay: '0.15s' },
                  ].map((style) => (
                    <span
                      key={style.top}
                      className="preloader-streak"
                      style={style}
                      aria-hidden="true"
                    />
                  ))}

                  <div className="preloader-mark" aria-hidden="true">
                    {['first', 'second'].map((letter) => (
                      <div
                        key={letter}
                        className={`preloader-letter preloader-letter--${letter}`}
                      >
                        <div
                          className="preloader-fill"
                          style={{
                            WebkitMaskImage: PRELOADER_B_MASK,
                            maskImage: PRELOADER_B_MASK,
                          }}
                        >
                          <div className="preloader-level">
                            <div className="preloader-ripple">
                              <svg
                                viewBox="0 0 200 130"
                                preserveAspectRatio="none"
                              >
                                <path d="M0 6Q12.5 0 25 6T50 6T75 6T100 6T125 6T150 6T175 6T200 6V130H0Z" />
                              </svg>
                            </div>
                          </div>
                        </div>

                        <svg viewBox="0 0 132 140">
                          <path
                            className="preloader-outline"
                            transform="translate(30 0) skewX(-12)"
                            pathLength="1"
                            d={PRELOADER_B}
                          />
                        </svg>
                      </div>
                    ))}
                  </div>

                  <div className="preloader-meter" aria-hidden="true">
                    <span className="preloader-bar">
                      <i />
                    </span>

                    <span className="preloader-count">0%</span>
                  </div>
                </>
              )}

              <svg
                className="preloader-curve"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path d="M0 0H100Q50 200 0 0Z" />
              </svg>
            </motion.div>
          ))}
        </div>
      )}

      <CustomCursor />
      <ScrollProgress />
      <Navbar />

      <main>
        {/* ================= 1. HERO ================= */}

        <section
          className="hero-section"
          id="home"
          ref={heroRef}
          onPointerMove={handleHeroPointerMove}
          onPointerLeave={handleHeroPointerLeave}
        >
          <HeroCanvas />
          <div className="hero-vignette" aria-hidden="true" />

          <div className="container hero-container">
            <motion.div
              className="hero-status-bar"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.5,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <span className="status-chip">
                <span className="status-pulse" aria-hidden="true" />
                <span><ScrollText>AIET · VTU · 2023 – 2027</ScrollText></span>
              </span>

              <span className="hero-coords">
                <ScrollText>B. BHARATH / SELECTED WORKS</ScrollText>
              </span>
            </motion.div>

            {/* ANIMATED HERO NAME */}

            <motion.h1
              className="hero-display-title"
              style={{
                y: heroTitleY,
                opacity: heroContentOpacity,
              }}
              aria-label="BHARATH."
            >
              {HERO_NAME.map((char, idx) => (
                <motion.span
                  key={`${char}-${idx}`}
                  className="hero-letter"
                  aria-hidden="true"
                  initial={
                    prefersReducedMotion
                      ? false
                      : hiddenLetter
                  }
                  animate={
                    prefersReducedMotion
                      ? visibleLetter
                      : showPreloader
                        ? hiddenLetter
                        : visibleLetter
                  }
                  transition={
                    prefersReducedMotion
                      ? { duration: 0 }
                      : nameLetterTransition(idx)
                  }
                >
                  {char}
                </motion.span>
              ))}

              <motion.span
                className="hero-letter accent-dot"
                aria-hidden="true"
                initial={
                  prefersReducedMotion
                    ? false
                    : { opacity: 0, scale: 0, y: 20 }
                }
                animate={
                  prefersReducedMotion
                    ? { opacity: 1, scale: 1, y: 0 }
                    : showPreloader
                      ? { opacity: 0, scale: 0, y: 20 }
                      : { opacity: 1, scale: 1, y: 0 }
                }
                transition={
                  prefersReducedMotion
                    ? { duration: 0 }
                    : {
                        duration: 0.55,
                        delay: 0.78,
                        type: 'spring',
                        stiffness: 280,
                        damping: 16,
                      }
                }
              >
                .
              </motion.span>
            </motion.h1>

            <div className="hero-animated-divider" aria-hidden="true">
              <span className="hero-divider-sweep" />
              <span className="hero-divider-pointer" />
            </div>

            <motion.div
              className="hero-bottom-grid"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.7,
                delay: 0.22,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <div className="hero-bottom-left">
                <p className="hero-tagline">
                  <ScrollText>Building ideas into digital experiences.</ScrollText>
                </p>

                <div className="hero-cta-row">
                  <motion.a
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    className="btn btn-lime"
                    href="#projects"
                  >
                    <span><ScrollText>View My Work</ScrollText></span>
                    <ArrowRight size={15} />
                  </motion.a>

                  <motion.a
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    className="btn btn-outline-light"
                    href="/documents/Bharath_Resume.pdf"
                    download="Bharath_Resume.pdf"
                  >
                    <Download size={15} />
                    <span><ScrollText>Download Resume</ScrollText></span>
                  </motion.a>

                  <motion.a
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.98 }}
                    className="btn btn-text-light"
                    href="/documents/Bharath_Resume.pdf"
                    target="_blank"
                    rel="noreferrer"
                  >
                    <span><ScrollText>View PDF</ScrollText></span>
                    <ArrowUpRight size={14} />
                  </motion.a>
                </div>
              </div>

              <div className="hero-bottom-right">
                <span className="hero-role-primary">
                  <ScrollText>
                    B.Tech Computer Science &amp; Engineering | Data Science
                  </ScrollText>
                </span>

                <span className="hero-role-secondary">
                  <ScrollText>
                    Aspiring Software Developer | AI &amp; Data Science Enthusiast
                  </ScrollText>
                </span>
              </div>
            </motion.div>
          </div>

          <div className="hero-scroll-bar">
            <span>
              <ScrollText>Explore the projects · Discover the process</ScrollText>
            </span>

            <a href="#about" className="scroll-cue">
              <span><ScrollText>Scroll to explore</ScrollText></span>
              <ArrowDown size={14} />
            </a>
          </div>
        </section>

        {/* ================= TICKER ================= */}

        <div
          className="ticker-band"
          role="region"
          aria-label="Technical skills"
        >
          <div className="ticker-track">
            {[0, 1].map((dup) => (
              <div
                className="ticker-group"
                key={dup}
                aria-hidden={dup === 1}
              >
                {TICKER_ITEMS.map((item) => (
                  <span
                    className="ticker-item"
                    key={`${dup}-${item}`}
                  >
                    <span>{item}</span>
                    <span className="ticker-sep">+</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* ================= 2. ABOUT ================= */}

        <section
          className="section-band section-ivory about-editorial"
          id="about"
        >
          <div className="container">
            <motion.header
              className="about-editorial-header"
              variants={revealUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
            >
              <div>
                <span className="eyebrow-mono">
                  01 / THE MIND BEHIND THE CODE.
                </span>
                <h2 className="section-title about-editorial-title">
                  <ScrollText mode="letters">Curious</ScrollText>
                  <br />
                  <span className="about-title-highlight">
                    <ScrollText mode="letters">by nature.</ScrollText>
                  </span>
                </h2>
              </div>

              <span className="about-editorial-meta">
                <ScrollText>CSE / DATA SCIENCE</ScrollText>
                <span
                  className="about-editorial-meta-separator"
                  aria-hidden="true"
                />
                <ScrollText>2023—2027</ScrollText>
              </span>
            </motion.header>

            <div className="about-editorial-intro">
              <motion.div
                className="about-editorial-copy"
                variants={revealUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
              >
                <p className="about-lead">
                  <ScrollText>
                    I&apos;m Bharath, a Computer Science and Engineering student
                    specializing in Data Science at Alva&apos;s Institute of
                    Engineering and Technology.
                  </ScrollText>
                </p>

                <div className="about-body">
                  <p>
                    <ScrollText>
                      I&apos;m fascinated by how technology can turn{' '}
                      <span className="about-copy-highlight">
                        complex problems
                      </span>{' '}
                      into intelligent solutions.
                    </ScrollText>
                  </p>

                  <p>
                    <ScrollText>
                      My interests span Artificial Intelligence, Machine
                      Learning, Data Science and Full-Stack Development. I enjoy
                      experimenting with ideas, working with data, developing
                      predictive models and building applications that have
                      practical value.
                    </ScrollText>
                  </p>

                  <p>
                    <ScrollText>
                      For me, coding isn&apos;t just about writing instructions.
                      It&apos;s about understanding problems, exploring
                      possibilities and{' '}
                      <span className="about-copy-highlight">
                        creating something meaningful.
                      </span>
                    </ScrollText>
                  </p>
                </div>
              </motion.div>

              <AboutNeuralVisual prefersReducedMotion={prefersReducedMotion} />
            </div>

            <div className="about-editorial-details">
              <motion.section
                className="about-interests"
                variants={revealUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.15 }}
                aria-labelledby="about-interests-title"
              >
                <div className="about-panel-heading">
                  <span className="about-panel-index">
                    <ScrollText>01 / TECHNICAL INTERESTS</ScrollText>
                  </span>
                  <h3 id="about-interests-title">
                    <ScrollText mode="letters">Where curiosity leads.</ScrollText>
                  </h3>
                </div>

                <ol className="about-interest-list">
                  {ABOUT_INTERESTS.map((interest, index) => (
                    <motion.li
                      className="about-interest-item"
                      key={interest}
                      initial={{ opacity: 0, x: -14 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, amount: 0.3 }}
                      transition={{
                        duration: 0.45,
                        delay: index * 0.055,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    >
                      <span className="about-interest-number">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span className="about-interest-name">
                        <ScrollText>{interest}</ScrollText>
                      </span>
                      <ArrowUpRight size={16} aria-hidden="true" />
                    </motion.li>
                  ))}
                </ol>
              </motion.section>

              <motion.aside
                className="about-profile-card"
                variants={revealUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.15 }}
                aria-label="Education and highlights"
              >
                <span className="about-panel-index">
                  <ScrollText>02 / PERSONAL DETAILS</ScrollText>
                </span>

                <ol className="about-profile-facts">
                  {ABOUT_FACTS.map((fact, index) => (
                    <li
                      className="ledger-item about-fact-item"
                      key={fact.label}
                    >
                      <span className="ledger-num">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <div>
                        <span className="about-fact-label">
                          <ScrollText>{fact.label}</ScrollText>
                        </span>
                        <p className="about-fact-value">
                          <ScrollText>{fact.value}</ScrollText>
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>

                <div className="about-highlights">
                  <h3 className="about-panel-index">
                    <ScrollText>03 / HIGHLIGHTS</ScrollText>
                  </h3>
                  <motion.ul
                    variants={revealUp}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.15 }}
                  >
                    {ABOUT_HIGHLIGHTS.map((highlight) => (
                      <li key={highlight}>
                        <ScrollText>{highlight}</ScrollText>
                      </li>
                    ))}
                  </motion.ul>
                </div>
              </motion.aside>
            </div>
          </div>
        </section>

        {/* ================= 3. SKILLS ================= */}

        <section className="section-band section-dark" id="skills">
          <motion.div
            className="container"
            variants={revealUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.1 }}
          >
            <motion.div
              className="section-header-row"
              variants={revealUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.25 }}
            >
              <div>
                <span className="eyebrow-mono">
                  <ScrollText mode="letters">02 / Capabilities</ScrollText>
                </span>

                <h2 className="section-title" aria-label="Technical toolkit.">
                  <ScrollText mode="letters">
                    Technical toolkit<span className="accent-dot">.</span>
                  </ScrollText>
                </h2>

                <p className="section-subtitle">
                  <ScrollText mode="letters">
                    Languages, frameworks, databases, and tools I actively work
                    with or am currently learning—organized without arbitrary
                    percentage bars.
                  </ScrollText>
                </p>
              </div>
            </motion.div>

            <div className="skills-list">
              {SKILL_GROUPS.map((group, idx) => (
                <motion.div
                  key={group.title}
                  className="skill-row"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.48,
                    delay: Math.min(idx * 0.05, 0.22),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <span className="skill-row-idx">
                    <ScrollText mode="letters">{group.index}</ScrollText>
                  </span>
                  <h3 className="skill-row-title">
                    <ScrollText mode="letters">{group.title}</ScrollText>
                  </h3>
                  <div className="skill-row-tags">
                    {group.items.map((item) => (
                      <span
                        key={item}
                        className={`skill-pill ${
                          group.learning ? 'skill-pill--learning' : ''
                        }`}
                      >
                        <ScrollText mode="letters">{item}</ScrollText>
                      </span>
                    ))}
                  </div>
                  <ArrowUpRight
                    size={18}
                    className="skill-row-icon"
                    aria-hidden="true"
                  />
                </motion.div>
              ))}
            </div>

            <div className="skills-footnote">
              <span
                className="skills-footnote-dot"
                aria-hidden="true"
              />

              <span>
                <ScrollText mode="letters">
                  Depth grows with every project; Flutter &amp; Dart are my
                  current active learning track.
                </ScrollText>
              </span>
            </div>
          </motion.div>
        </section>

        {/* ================= 4. PROJECTS ================= */}

        <section className="section-band section-dark" id="projects">
          <div className="container">
            <motion.div
              className="section-header-row"
              variants={revealUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
            >
              <div>
                <span className="eyebrow-mono">
                  <ScrollText>03 / Selected Work</ScrollText>
                </span>

                <h2 className="section-title" aria-label="Things I've Built.">
                  <ScrollText mode="letters">
                    Things I&apos;ve Built<span className="accent-dot">.</span>
                  </ScrollText>
                </h2>

                <p className="section-subtitle">
                  <ScrollText>
                    A collection of ideas, experiments and solutions I&apos;ve
                    brought to life through code. Each project represents a new
                    challenge, a new skill and another step in my journey as a
                    developer.
                  </ScrollText>
                </p>
              </div>

              <div className="projects-meta-right">
                <span className="project-counter">
                  <ScrollText>
                    {String(filteredProjects.length).padStart(2, '0')} /{' '}
                    {String(projects.length).padStart(2, '0')} PROJECTS
                  </ScrollText>
                </span>
              </div>
            </motion.div>

            {!projectsLoading &&
              !projectsError &&
              categories.length > 1 && (
                <div
                  className="filter-bar"
                  role="tablist"
                  aria-label="Filter projects by category"
                >
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={activeCategory === cat}
                      className={`filter-pill ${
                        activeCategory === cat ? 'is-active' : ''
                      }`}
                      onClick={() => setActiveCategory(cat)}
                    >
                      <ScrollText>{cat}</ScrollText>
                    </button>
                  ))}
                </div>
              )}

            {projectsLoading && (
              <div className="projects-status-box" role="status">
                <ScrollText>Loading published projects from Supabase…</ScrollText>
              </div>
            )}

            {!projectsLoading && projectsError && (
              <div className="projects-status-box" role="alert">
                <ScrollText>{projectsError}</ScrollText>
              </div>
            )}

            {!projectsLoading &&
              !projectsError &&
              filteredProjects.length === 0 && (
                <div className="projects-status-box">
                  <ScrollText>No published projects match this filter yet.</ScrollText>
                </div>
              )}

            {!projectsLoading &&
              !projectsError &&
              filteredProjects.length > 0 && (
                <ProjectHorizontalJourney
                  projects={filteredProjects}
                  onSelect={setSelectedProject}
                  onPointerMove={handleCardPointerMove}
                  prefersReducedMotion={prefersReducedMotion}
                />
              )}

          </div>
        </section>

        {/* ================= 5. EDUCATION & JOURNEY ================= */}

        <section
          className="section-band section-ivory"
          id="journey"
        >
          <div className="container">
            <motion.div
              variants={revealUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.25 }}
            >
              <span className="eyebrow-mono">
                <ScrollText>04 / Education &amp; Journey</ScrollText>
              </span>

              <h2 className="section-title">
                <ScrollText mode="letters">Learning timeline.</ScrollText>
              </h2>

              <p className="section-subtitle">
                <ScrollText>
                  A factual snapshot of my academic foundation and technical
                  focus areas—no fabricated roles or experience.
                </ScrollText>
              </p>
            </motion.div>

            <div className="timeline">
              {JOURNEY_TIMELINE.map((entry) => (
                <motion.div
                  key={entry.title}
                  className="timeline-item"
                  variants={revealUp}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.2 }}
                >
                  <div className="timeline-period">
                    <ScrollText>{entry.period}</ScrollText>
                  </div>

                  <div className="timeline-content">
                    <span className="timeline-tag">
                      <ScrollText>{entry.tag}</ScrollText>
                    </span>

                    <h3>
                      <ScrollText mode="letters">{entry.title}</ScrollText>
                    </h3>

                    <p className="timeline-org">
                      <ScrollText>{entry.org}</ScrollText>
                    </p>

                    <p className="timeline-desc">
                      <ScrollText>{entry.description}</ScrollText>
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ================= 6. CONTACT ================= */}

        <section className="contact-section" id="contact">
          <div className="container">
            <motion.div
              variants={revealUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
            >
              <span
                className="eyebrow-mono"
                style={{ color: 'var(--accent)' }}
              >
                <ScrollText>05 / Contact</ScrollText>
              </span>

              <h2 className="contact-headline">
                <ScrollText mode="letters">HAVE A PROJECT IN MIND?</ScrollText>
                <br />
                <span className="contact-headline-accent">
                  <ScrollText mode="letters">LET&apos;S BUILD SOMETHING.</ScrollText>
                </span>
              </h2>
            </motion.div>

            <div className="contact-grid">
              <motion.div
                variants={revealUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
              >
                <p className="contact-intro">
                  <ScrollText>
                    I&apos;m glad to connect with developers, mentors, and
                    teams working on meaningful software or data projects.
                    Send a note using the form or reach out directly.
                  </ScrollText>
                </p>

                <div className="contact-links">
                  <div className="contact-row">
                    <div className="contact-row-left">
                      <span
                        className="contact-icon-box"
                        aria-hidden="true"
                      >
                        <Mail size={17} />
                      </span>

                      <div>
                        <small><ScrollText>EMAIL</ScrollText></small>

                        <a href="mailto:bbharath0369@gmail.com">
                          <ScrollText>bbharath0369@gmail.com</ScrollText>
                        </a>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="copy-btn"
                      onClick={copyEmail}
                      aria-label="Copy email address"
                    >
                      {copiedEmail ? (
                        <Check size={12} />
                      ) : (
                        <Copy size={12} />
                      )}

                      <span>
                        <ScrollText>{copiedEmail ? 'Copied' : 'Copy'}</ScrollText>
                      </span>
                    </button>
                  </div>

                  <div className="contact-row">
                    <div className="contact-row-left">
                      <span
                        className="contact-icon-box"
                        aria-hidden="true"
                      >
                        <Github size={17} />
                      </span>

                      <div>
                        <small><ScrollText>GITHUB</ScrollText></small>

                        <a
                          href="https://github.com/B-Bharath-tech"
                          target="_blank"
                          rel="noreferrer"
                        >
                          <ScrollText>github.com/B-Bharath-tech</ScrollText>
                        </a>
                      </div>
                    </div>

                    <ArrowUpRight
                      size={16}
                      color="#94938c"
                      aria-hidden="true"
                    />
                  </div>

                  <div className="contact-row">
                    <div className="contact-row-left">
                      <span
                        className="contact-icon-box"
                        aria-hidden="true"
                      >
                        <Linkedin size={17} />
                      </span>

                      <div>
                        <small><ScrollText>LINKEDIN</ScrollText></small>

                        <a
                          href="https://www.linkedin.com/in/b-bharath3/"
                          target="_blank"
                          rel="noreferrer"
                        >
                          <ScrollText>linkedin.com/in/b-bharath3</ScrollText>
                        </a>
                      </div>
                    </div>

                    <ArrowUpRight
                      size={16}
                      color="#94938c"
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </motion.div>

              <motion.form
                className="contact-form"
                onSubmit={sendMessage}
                variants={revealUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
              >
                <div className="form-top-row">
                  <span><ScrollText>MESSAGE // EMAILJS</ScrollText></span>
                  <span><ScrollText>● ACTIVE</ScrollText></span>
                </div>

                <div className="form-field">
                  <label htmlFor="contact-name">
                    <ScrollText>Your name</ScrollText>
                  </label>

                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    value={form.name}
                    onChange={updateField}
                    placeholder="Alex Morgan"
                    required
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="contact-email">
                    <ScrollText>Your email</ScrollText>
                  </label>

                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={updateField}
                    placeholder="alex@example.com"
                    required
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="contact-message">
                    <ScrollText>Message</ScrollText>
                  </label>

                  <textarea
                    id="contact-message"
                    name="message"
                    value={form.message}
                    onChange={updateField}
                    placeholder="Tell me about your idea, question, or opportunity..."
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-lime form-submit"
                  disabled={sending}
                >
                  <span>
                    <ScrollText>
                      {sending
                        ? 'Sending message…'
                        : 'Send Message'}
                    </ScrollText>
                  </span>

                  <Send size={15} />
                </button>

                {sent && (
                  <p
                    className="form-feedback is-success"
                    role="status"
                  >
                    <ScrollText>Thanks! Your message was sent successfully.</ScrollText>
                  </p>
                )}

                {error && (
                  <p
                    className="form-feedback is-error"
                    role="alert"
                  >
                    <ScrollText>{error}</ScrollText>
                  </p>
                )}

                <p className="form-privacy">
                  <ScrollText>
                    Delivered securely via EmailJS. Please avoid sharing
                    sensitive or confidential information.
                  </ScrollText>
                </p>
              </motion.form>
            </div>

            <footer className="site-footer">
              <span>
                <ScrollText>© {new Date().getFullYear()} B BHARATH</ScrollText>
              </span>

              <div
                className="footer-socials"
                aria-label="Social links"
              >
                <a
                  href="https://github.com/B-Bharath-tech"
                  target="_blank"
                  rel="noreferrer"
                  className="footer-social-link"
                >
                  <Github size={14} />
                  <span><ScrollText>GitHub</ScrollText></span>
                </a>

                <a
                  href="https://www.linkedin.com/in/b-bharath3/"
                  target="_blank"
                  rel="noreferrer"
                  className="footer-social-link"
                >
                  <Linkedin size={14} />
                  <span><ScrollText>LinkedIn</ScrollText></span>
                </a>

                <a
                  href="mailto:bbharath0369@gmail.com"
                  className="footer-social-link"
                >
                  <Mail size={14} />
                  <span><ScrollText>Email</ScrollText></span>
                </a>
              </div>

              <a href="#home" className="footer-top-link">
                <span><ScrollText>Back to top</ScrollText></span>
                <ArrowUp size={13} />
              </a>
            </footer>
          </div>
        </section>
      </main>

      <ProjectDrawer
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </>
  );
}