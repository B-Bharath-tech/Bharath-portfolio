import { useEffect, useState } from 'react';
import { animate, motion, MotionConfig, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowUpRight,
  Github,
  Globe,
  LogOut,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import { supabase } from '../supabase';
import { ProjectVisual } from '../components/ProjectDrawer';
import '../styles.css';

// Lets list fields (tags, features) work with text[], jsonb or plain text columns.
function parseList(value, separator = /\r?\n/) {
  let items = value;

  if (typeof value === 'string') {
    const trimmed = value.trim();
    items = null;

    // A list that was saved into a text column as JSON, e.g. ["a","b"]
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

const COMMA_OR_LINE = /[,\n]/;

// Cursor spotlight: the CSS reads these two variables
const trackPointer = (x, y) => (e) => {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty(x, `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty(y, `${e.clientY - rect.top}px`);
};

const trackCard = (e) => {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--card-mx', `${((e.clientX - rect.left) / rect.width) * 100}%`);
  e.currentTarget.style.setProperty('--card-my', `${((e.clientY - rect.top) / rect.height) * 100}%`);
};

function CountUp({ value }) {
  const [shown, setShown] = useState(0);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) {
      setShown(value);
      return undefined;
    }
    const controls = animate(0, value, {
      duration: 0.9,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setShown(Math.round(latest)),
    });
    return () => controls.stop();
  }, [value, reduced]);

  return String(shown).padStart(2, '0');
}

const emptyProject = {
  number: '',
  category: '',
  title: '',
  description: '',
  about: '',
  problem: '',
  features: '',
  contribution: '',
  tags: '',
  github: '',
  live_url: '',
  published: true,
};

const CASE_STUDY_FIELDS = ['about', 'problem', 'features', 'contribution', 'live_url'];
const STATUS_FILTERS = ['All', 'Published', 'Draft'];

const isFilled = (project, field) =>
  field === 'features'
    ? parseList(project.features).length > 0
    : Boolean(project[field]?.trim());

// Read-only probe: the "contains" filter works on text[] and jsonb columns,
// but Postgres rejects it (code 42883) on plain text columns.
const isListColumn = async (column) => {
  const { error } = await supabase
    .from('projects')
    .select(column)
    .contains(column, [])
    .limit(1);

  if (!error) return true;
  if (error.code === '42883') return false;

  throw new Error(
    error.code === '42703'
      ? `The "${column}" column is missing. Run projects_migration.sql in Supabase, then save again.`
      : error.message
  );
};

const rise = {
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
};

// Admin styles live here so this stays a single file
const ADMIN_CSS = `
/* Admin dashboard. Builds on the tokens and classes in ../styles.css */
.adm { min-height: 100svh; background: var(--bg-dark); color: var(--ink-ivory); }
.adm-mono { font-family: var(--font-mono); font-size: 0.68rem; letter-spacing: 0.12em; text-transform: uppercase; color: var(--muted-dark); }
.adm-muted { color: var(--muted-dark); }
.adm-accent { color: var(--accent); }

/* Loading + login */
.adm-center { position: relative; display: flex; align-items: center; justify-content: center; gap: 1rem; padding: 1.25rem; overflow: hidden; }
.adm-grid-bg {
  position: absolute; inset: 0; pointer-events: none;
  background-image:
    radial-gradient(ellipse 50% 45% at 65% 35%, rgba(210, 255, 0, 0.07), transparent 70%),
    linear-gradient(to right, rgba(244, 241, 234, 0.04) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(244, 241, 234, 0.04) 1px, transparent 1px);
  background-size: 100% 100%, 48px 48px, 48px 48px;
}
.adm-login { position: relative; width: min(440px, 100%); }
.adm-login-title { margin: 0; font-family: var(--font-display); font-size: clamp(2rem, 8vw, 2.8rem); letter-spacing: -0.04em; line-height: 1; }
.adm-login > p.adm-muted { margin: 0.75rem 0 1.75rem; }
.adm-link { display: inline-flex; align-items: center; gap: 0.4rem; font-family: var(--font-mono); font-size: 0.72rem; color: var(--muted-dark); }
.adm-link:hover { color: var(--accent); }
.adm-back { margin-top: 1.25rem; }
.adm-blink { animation: adm-blink 1.2s ease-in-out infinite; }

/* Header */
.adm-header { position: sticky; top: 0; z-index: 30; height: var(--header-h); background: rgba(10, 10, 11, 0.88); backdrop-filter: blur(14px); border-bottom: 1px solid var(--line-dark); }
.adm-header-inner { height: 100%; display: flex; align-items: center; justify-content: space-between; gap: 1rem; }
.adm-header-actions { display: flex; align-items: center; gap: 0.75rem; min-width: 0; }
.adm-user { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; text-transform: none; }
/* styles.css hides .header-cta on small screens, so restore it here */
.header-cta.adm-header-btn { display: inline-flex; background: transparent; white-space: nowrap; }
.header-cta.adm-header-btn:hover { background: var(--accent); color: var(--accent-ink); }

.adm-main { padding-block: clamp(2.5rem, 6vw, 4.5rem) 4rem; }

/* Stats */
.adm-stats { display: grid; grid-template-columns: repeat(3, 1fr); margin: 2.75rem 0 0; border-block: 1px solid var(--line-dark); }
.adm-stat { padding: 1.25rem 1rem; transition: background 0.25s ease; }
.adm-stat + .adm-stat { border-left: 1px solid var(--line-dark); }
.adm-stat:hover { background: rgba(244, 241, 234, 0.03); }
.adm-stat dt { font-family: var(--font-mono); font-size: 0.68rem; letter-spacing: 0.14em; text-transform: uppercase; color: var(--muted-dark); }
.adm-stat dd { margin: 0.4rem 0 0; font-family: var(--font-display); font-size: clamp(1.8rem, 5vw, 3rem); font-weight: 800; line-height: 1; }
.adm-stat:nth-child(2) dd { color: var(--accent); }

/* Toolbar */
.adm-toolbar { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0.85rem; margin: 2rem 0 1.5rem; }
.adm-search { flex: 1 1 260px; max-width: 420px; display: flex; align-items: center; gap: 0.6rem; padding: 0 0.85rem; border: 1px solid var(--line-dark-strong); color: var(--muted-dark); }
.adm-search:focus-within { border-color: var(--accent); }
.adm-search input { width: 100%; min-width: 0; padding: 0.65rem 0; background: transparent; border: 0; outline: 0; color: var(--ink-ivory); font-size: 0.9rem; }
.adm-filters { display: flex; flex-wrap: wrap; gap: 0.5rem; }
.adm-refresh { display: inline-flex; align-items: center; gap: 0.4rem; }
.adm-spin { animation: adm-spin 0.9s linear infinite; }
.adm-alert { margin: 0 0 1rem; padding: 0.85rem 1rem; border: 1px solid rgba(255, 107, 107, 0.5); color: #ff6b6b; font-size: 0.88rem; overflow-wrap: anywhere; }

/* Project cards */
.adm-list { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(340px, 100%), 1fr)); gap: 1.5rem; }
.adm-row { border-radius: 18px; }
.adm-row:focus-within { border-color: rgba(210, 255, 0, 0.5); }
.adm-row:hover { box-shadow: 0 24px 60px -28px rgba(210, 255, 0, 0.35); }
.adm-row-body { flex: 1; display: flex; flex-direction: column; padding: 1.35rem; min-width: 0; overflow-wrap: anywhere; }
.adm-row-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 0.75rem; margin-bottom: 0.8rem; }
.adm-status { display: inline-flex; align-items: center; gap: 0.4rem; padding: 0.28rem 0.65rem; border: 1px dashed var(--line-dark-strong); border-radius: 99px; font-family: var(--font-mono); font-size: 0.62rem; letter-spacing: 0.12em; text-transform: uppercase; color: var(--muted-dark); }
.adm-status.is-live { border: 1px solid var(--accent); background: var(--accent-dim); color: var(--accent); }
.adm-status.is-live::before { content: ''; width: 6px; height: 6px; border-radius: 50%; background: var(--accent); animation: adm-blink 1.8s ease-in-out infinite; }
.project-card-desc.adm-row-desc { margin: 0.55rem 0 1rem; -webkit-line-clamp: 2; }
.tag-list.adm-row-tags { margin-bottom: 1rem; }
.adm-row-foot { display: flex; flex-wrap: wrap; align-items: center; gap: 0.85rem; margin-top: auto; }
.adm-meter { display: inline-flex; gap: 3px; }
.adm-meter i { width: 16px; height: 4px; border-radius: 4px; background: var(--line-dark-strong); }
.adm-meter i.is-on { background: var(--accent); }
.adm-row-actions { display: flex; gap: 0.6rem; padding: 0 1.35rem 1.35rem; }
.adm-row-actions .btn { flex: 1; padding: 0.7rem 1rem; font-size: 0.68rem; }
.btn-outline-light.adm-danger:hover:not(:disabled) { border-color: #ff6b6b; color: #ff6b6b; }

/* Editor */
.adm-editor-head { margin: 1.75rem 0 2.5rem; overflow-wrap: anywhere; }
.adm-editor-title { font-size: clamp(2rem, 4.5vw, 3.5rem); }
.adm-section { display: grid; grid-template-columns: 220px minmax(0, 1fr); gap: 1rem clamp(1rem, 4vw, 3.5rem); margin: 0; padding: 2.25rem 0 1rem; border: 0; border-top: 1px solid var(--line-dark); min-width: 0; }
.adm-section legend { float: left; width: 100%; padding: 0; font-family: var(--font-mono); font-size: 0.74rem; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: var(--muted-dark); }
.adm-section legend span { margin-right: 0.6rem; color: var(--accent); }
.adm-fields { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 1.25rem; }
.adm-wide { grid-column: 1 / -1; }
.adm .form-field textarea { min-height: 90px; line-height: 1.6; }
.adm .form-field input:focus-visible, .adm .form-field textarea:focus-visible { box-shadow: 0 0 0 3px var(--accent-dim); }
.adm-hint { display: block; margin-top: 0.45rem; font-family: var(--font-mono); font-size: 0.66rem; color: var(--muted-dark); }

.adm-savebar { position: sticky; bottom: 0; z-index: 20; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 1rem; padding: 1rem 0; background: rgba(10, 10, 11, 0.94); backdrop-filter: blur(14px); border-top: 1px solid var(--line-dark-strong); }
.adm-savebar .adm-alert { flex-basis: 100%; margin: 0; }
.adm-savebar-actions { display: flex; gap: 0.75rem; margin-left: auto; }
.adm-switch { position: relative; display: inline-flex; align-items: center; gap: 0.7rem; cursor: pointer; font-family: var(--font-mono); font-size: 0.72rem; letter-spacing: 0.1em; text-transform: uppercase; }
.adm-switch input { position: absolute; opacity: 0; width: 44px; height: 24px; margin: 0; cursor: pointer; }
.adm-switch-track { width: 44px; height: 24px; padding: 3px; border: 1px solid var(--line-dark-strong); transition: background 0.2s ease, border-color 0.2s ease; }
.adm-switch-track::after { content: ''; display: block; width: 16px; height: 16px; background: var(--muted-dark); transition: transform 0.2s ease, background 0.2s ease; }
.adm-switch input:checked + .adm-switch-track { background: var(--accent); border-color: var(--accent); }
.adm-switch input:checked + .adm-switch-track::after { transform: translateX(20px); background: var(--accent-ink); }
.adm-switch input:focus-visible + .adm-switch-track { outline: 2px solid var(--accent); outline-offset: 3px; }

@keyframes adm-spin { to { transform: rotate(360deg); } }
@keyframes adm-blink { 50% { opacity: 0.3; } }

@media (max-width: 1024px) {
  .adm-row { grid-template-columns: 200px minmax(0, 1fr); }
  .adm-row-actions { grid-column: 1 / -1; flex-direction: row; justify-content: flex-end; border-left: 0; border-top: 1px solid var(--line-dark); padding: 0.85rem; }
  .adm-section { grid-template-columns: 1fr; }
}

@media (max-width: 640px) {
  .adm-user, .adm-header-btn span { display: none; }
  .adm-row { grid-template-columns: minmax(0, 1fr); }
  .adm-row-visual { border-right: 0; border-bottom: 1px solid var(--line-dark); }
  .adm-row-visual .project-visual { height: auto; min-height: 0; }
  .adm-row-actions .btn { flex: 1; }
  .adm-fields { grid-template-columns: 1fr; }
  .adm-search { max-width: none; }
  .adm-stat { padding: 1rem 0.6rem; }
  .adm-savebar-actions { width: 100%; }
  .adm-savebar-actions .btn { flex: 1; padding-inline: 0.75rem; }
}

@media (prefers-reduced-motion: reduce) {
  .adm-spin, .adm-blink { animation: none; }
  .adm-row, .adm-row .project-visual, .adm-switch-track, .adm-switch-track::after { transition: none; }
}

/* Modern layer: rounded shapes, glow and glass */
.adm { position: relative; isolation: isolate; }
.adm-glow, .adm-grid-bg { position: fixed; inset: 0; z-index: -1; pointer-events: none; }
.adm-glow {
  background:
    radial-gradient(520px circle at var(--mx, 70%) var(--my, 20%), rgba(210, 255, 0, 0.075), transparent 65%),
    linear-gradient(to right, rgba(244, 241, 234, 0.028) 1px, transparent 1px) 0 0 / 56px 56px,
    linear-gradient(to bottom, rgba(244, 241, 234, 0.028) 1px, transparent 1px) 0 0 / 56px 56px;
}
.adm-center .adm-grid-bg { z-index: 0; position: absolute; }
.adm-outline { color: transparent; -webkit-text-stroke: 1.5px var(--ink-ivory); }
.adm .btn, .adm .header-cta, .adm .filter-pill, .adm .tag-item { border-radius: 99px; }
.adm .btn-lime:hover:not(:disabled) { box-shadow: 0 10px 30px -8px rgba(210, 255, 0, 0.55); }
.adm-stats { gap: 1rem; border: 0; }
.adm-stat { border: 1px solid var(--line-dark); border-radius: 18px; background: rgba(17, 17, 19, 0.75); transition: transform 0.25s ease, border-color 0.25s ease; }
.adm-stat + .adm-stat { border-left: 1px solid var(--line-dark); }
.adm-stat:hover { transform: translateY(-3px); border-color: rgba(210, 255, 0, 0.45); background: rgba(17, 17, 19, 0.9); }
.adm-stat:nth-child(2) { background: var(--accent); border-color: var(--accent); }
.adm-stat:nth-child(2) dt, .adm-stat:nth-child(2) dd { color: var(--accent-ink); }
.adm-search { border-radius: 99px; padding-inline: 1.1rem; }
.adm .form-field input, .adm .form-field textarea { border-radius: 12px; }
.adm-login { z-index: 1; border-radius: 22px; background: rgba(17, 17, 19, 0.82); backdrop-filter: blur(16px); }
.adm-watermark { position: absolute; right: -2vw; bottom: -7vw; font-family: var(--font-display); font-size: 42vw; font-weight: 800; font-style: italic; line-height: 1; letter-spacing: -0.08em; color: transparent; -webkit-text-stroke: 1px rgba(210, 255, 0, 0.18); pointer-events: none; }

.adm-editor-grid { display: grid; grid-template-columns: minmax(0, 1fr) 320px; gap: 2.5rem; align-items: start; }
.adm-editor-grid .adm-section { grid-template-columns: 1fr; padding: 1.5rem 1.5rem 0.5rem; margin-bottom: 1.25rem; border: 1px solid var(--line-dark); border-radius: 18px; background: rgba(17, 17, 19, 0.75); }
.adm-preview { position: sticky; top: calc(var(--header-h) + 1.5rem); }
.adm-preview-label { display: flex; align-items: center; gap: 0.75rem; margin-bottom: 1rem; }
.adm-preview .project-editorial-card { border-radius: 18px; overflow-wrap: anywhere; }
.adm-savebar { padding: 1rem 1.25rem; bottom: 0.75rem; border: 1px solid var(--line-dark-strong); border-radius: 18px; }

@media (max-width: 1024px) {
  .adm-editor-grid { grid-template-columns: minmax(0, 1fr); }
  .adm-preview { position: static; order: -1; max-width: 420px; }
}
@media (max-width: 640px) {
  .adm-stats { gap: 0.5rem; }
  .adm-stat { border-radius: 12px; }
  .adm-stat dt { letter-spacing: 0.06em; font-size: 0.6rem; }
}
@media (prefers-reduced-motion: reduce) {
  .adm-status.is-live::before { animation: none; }
  .adm-stat { transition: none; }
}

/* Branded session loader */\n.adm-project-loading { display: flex; align-items: center; justify-content: center; gap: .75rem; }\n.adm-mini-spinner { width: 14px; height: 14px; flex: 0 0 14px; border: 2px solid rgba(210,255,0,.2); border-top-color: var(--accent); border-radius: 50%; animation: adm-loader-spin .8s linear infinite; }
.adm-loading-screen { min-height: 100svh; flex-direction: column; gap: 1.25rem; background: #0a0a0b; }
.adm-loader { position: relative; width: 112px; height: 112px; display: grid; place-items: center; }
.adm-loader-ring { position: absolute; inset: 0; border: 1px solid rgba(210,255,0,.18); border-radius: 50%; }
.adm-loader-ring-outer { border-top-color: var(--accent); border-right-color: rgba(210,255,0,.55); animation: adm-loader-spin 1.6s linear infinite; }
.adm-loader-ring-inner { inset: 12px; border-bottom-color: var(--accent); border-left-color: rgba(210,255,0,.45); animation: adm-loader-spin 1.15s linear infinite reverse; }
.adm-loader-core { width: 58px; height: 58px; display: grid; place-items: center; border: 1px solid rgba(210,255,0,.5); border-radius: 17px; background: rgba(210,255,0,.08); color: var(--accent); font-family: var(--font-display); font-size: 1.1rem; font-weight: 800; letter-spacing: -.08em; box-shadow: 0 0 38px rgba(210,255,0,.12), inset 0 0 20px rgba(210,255,0,.05); animation: adm-loader-breathe 1.8s ease-in-out infinite; }
.adm-loader-orbit { position: absolute; width: 7px; height: 7px; border-radius: 50%; background: var(--accent); box-shadow: 0 0 14px var(--accent); }
.adm-loader-orbit-one { top: 8px; right: 17px; }
.adm-loader-orbit-two { bottom: 15px; left: 4px; width: 4px; height: 4px; opacity: .65; }
.adm-loader-copy { display: flex; flex-direction: column; align-items: center; gap: .55rem; text-align: center; }
.adm-loader-kicker { color: var(--accent); }
.adm-loader-title { color: var(--ink-ivory); font-family: var(--font-display); font-size: clamp(1.35rem, 4vw, 1.8rem); font-weight: 800; letter-spacing: -.055em; }
.adm-loader-title span { color: var(--accent); }
.adm-loader-caption { color: var(--muted-dark); font-family: var(--font-mono); font-size: .62rem; letter-spacing: .08em; text-transform: uppercase; }
.adm-loader-track { width: min(190px, 52vw); height: 2px; margin-top: .8rem; overflow: hidden; background: rgba(244,241,234,.1); }
.adm-loader-track span { display: block; width: 42%; height: 100%; background: var(--accent); box-shadow: 0 0 12px rgba(210,255,0,.7); animation: adm-loader-progress 1.35s ease-in-out infinite; }
.adm-loader-index { position: absolute; bottom: 2rem; color: rgba(244,241,234,.28); }
@keyframes adm-loader-spin { to { transform: rotate(360deg); } }
@keyframes adm-loader-breathe { 50% { transform: scale(.94); box-shadow: 0 0 22px rgba(210,255,0,.08), inset 0 0 12px rgba(210,255,0,.03); } }
@keyframes adm-loader-progress { 0% { transform: translateX(-110%); } 100% { transform: translateX(350%); } }
@media (prefers-reduced-motion: reduce) {
  .adm-loader-ring-outer, .adm-loader-ring-inner, .adm-loader-core, .adm-loader-track span { animation: none; }
  .adm-loader-track span { width: 100%; }
}
`;

export default function Admin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(true);
  const [initialLoaderVisible, setInitialLoaderVisible] = useState(true);
  const [error, setError] = useState('');
  const [session, setSession] = useState(null);

  const [projects, setProjects] = useState([]);
  const [projectsLoading, setProjectsLoading] = useState(true);

  const [showAddForm, setShowAddForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [newProject, setNewProject] = useState({ ...emptyProject });

  // Editing state
  const [editingProjectId, setEditingProjectId] = useState(null);
  const [editProject, setEditProject] = useState({ ...emptyProject });
  const [updating, setUpdating] = useState(false);
  const [deletingProjectId, setDeletingProjectId] = useState(null);

  // List controls
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const isEditing = editingProjectId !== null;
  const editorOpen = showAddForm || isEditing;

  // Keep the branded first-load animation visible long enough to be seen.
  useEffect(() => {
    const timer = window.setTimeout(() => setInitialLoaderVisible(false), 3000);
    return () => window.clearTimeout(timer);
  }, []);

  // Check login session
  useEffect(() => {
    let mounted = true;

    const checkSession = async () => {
      const { data, error } = await supabase.auth.getSession();

      if (!mounted) return;

      if (error) setError(error.message);

      setSession(data?.session ?? null);
      setLoading(false);
    };

    checkSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // Load projects
  const loadProjects = async () => {
    setProjectsLoading(true);
    setError('');

    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .order('id', { ascending: true });

    if (error) {
      setError(error.message);
    } else {
      setProjects(data || []);
    }

    setProjectsLoading(false);
  };

  useEffect(() => {
    if (session) {
      loadProjects();
    } else {
      setProjects([]);
      setProjectsLoading(false);
    }
  }, [session]);

  // Start the editor at the top of the page
  useEffect(() => {
    if (editorOpen) window.scrollTo(0, 0);
  }, [editorOpen, editingProjectId]);

  // Convert form data to the format used by Supabase
  const prepareProjectData = async (project) => {
    const [tagsIsList, featuresIsList] = await Promise.all([
      isListColumn('tags'),
      isListColumn('features'),
    ]);

    const tags = parseList(project.tags, COMMA_OR_LINE);
    const features = parseList(project.features);

    return {
      number: project.number.trim(),
      category: project.category.trim(),
      title: project.title.trim(),
      description: project.description.trim(),
      about: project.about.trim() || null,
      problem: project.problem.trim() || null,
      features: featuresIsList ? features : features.join('\n') || null,
      contribution: project.contribution.trim() || null,
      tags: tagsIsList ? tags : tags.join(', ') || null,
      github: project.github.trim() || null,
      live_url: project.live_url.trim() || null,
      published: project.published,
    };
  };

  // Add project
  const handleAddProject = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      const projectData = await prepareProjectData(newProject);

      const { error } = await supabase
        .from('projects')
        .insert([projectData]);

      if (error) throw error;

      setNewProject({ ...emptyProject });
      setShowAddForm(false);
      await loadProjects();
    } catch (err) {
      setError(err.message);
    }

    setSaving(false);
  };

  // Open the edit form with the selected project's current details
  const startEditing = (project) => {
    setError('');
    setShowAddForm(false);
    setEditingProjectId(project.id);

    setEditProject({
      number: String(project.number ?? ''),
      category: project.category || '',
      title: project.title || '',
      description: project.description || '',
      about: project.about || '',
      problem: project.problem || '',
      features: parseList(project.features).join('\n'),
      contribution: project.contribution || '',
      tags: parseList(project.tags, COMMA_OR_LINE).join(', '),
      github: project.github || '',
      live_url: project.live_url || '',
      published: project.published ?? true,
    });
  };

  // Cancel editing
  const cancelEditing = () => {
    setEditingProjectId(null);
    setEditProject({ ...emptyProject });
    setError('');
  };

  // Save changes to an existing project
  const handleUpdateProject = async (e) => {
    e.preventDefault();

    if (editingProjectId === null) return;

    setUpdating(true);
    setError('');

    try {
      const projectData = await prepareProjectData(editProject);

      const { data, error } = await supabase
        .from('projects')
        .update(projectData)
        .eq('id', editingProjectId)
        .select('id');

      if (error) throw error;

      // Row Level Security can block a write without returning an error
      if (!data?.length) {
        throw new Error('Nothing was saved. Supabase did not allow this account to update the project.');
      }

      setEditingProjectId(null);
      setEditProject({ ...emptyProject });
      await loadProjects();
    } catch (err) {
      setError(err.message);
    }

    setUpdating(false);
  };

  // Delete a project after the user confirms
  const handleDeleteProject = async (project) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${project.title}"? This cannot be undone.`
    );

    if (!confirmed) return;

    setDeletingProjectId(project.id);
    setError('');

    const { data, error } = await supabase
      .from('projects')
      .delete()
      .eq('id', project.id)
      .select('id');

    if (error) {
      setError(error.message);
    } else if (!data?.length) {
      setError('Nothing was deleted. Supabase did not allow this account to delete the project.');
    } else {
      if (editingProjectId === project.id) {
        cancelEditing();
      }
      await loadProjects();
    }

    setDeletingProjectId(null);
  };

  // Login
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    setPassword('');
    setLoading(false);
  };

  // Logout
  const handleLogout = async () => {
    setLoading(true);

    const { error } = await supabase.auth.signOut();

    if (error) setError(error.message);

    setLoading(false);
  };

  const openAddForm = () => {
    setError('');
    cancelEditing();
    setShowAddForm(true);
  };

  // Closing the add form keeps the unsaved draft, as before
  const closeEditor = () => {
    if (isEditing) {
      cancelEditing();
    } else {
      setError('');
      setShowAddForm(false);
    }
  };

  if (loading || initialLoaderVisible) {
    return (
      <MotionConfig reducedMotion="user">
        <main className="adm adm-center adm-loading-screen" role="status" aria-live="polite">
          <style>{ADMIN_CSS}</style>
          <div className="adm-grid-bg" aria-hidden="true" />
          <div className="adm-loader" aria-hidden="true">
            <div className="adm-loader-ring adm-loader-ring-outer" />
            <div className="adm-loader-ring adm-loader-ring-inner" />
            <div className="adm-loader-core">BB</div>
            <span className="adm-loader-orbit adm-loader-orbit-one" />
            <span className="adm-loader-orbit adm-loader-orbit-two" />
          </div>
          <div className="adm-loader-copy">
            <span className="adm-mono adm-loader-kicker">Bharath / Portfolio</span>
            <span className="adm-loader-title">Preparing your workspace<span>.</span></span>
            <span className="adm-loader-caption">Verifying secure admin session</span>
            <div className="adm-loader-track"><span /></div>
          </div>
          <span className="adm-loader-index adm-mono">ADMIN // 001</span>
        </main>
      </MotionConfig>
    );
  }

  // Login screen
  if (!session) {
    return (
      <MotionConfig reducedMotion="user">
        <main className="adm adm-center" onPointerMove={trackPointer('--mx', '--my')}>
          <style>{ADMIN_CSS}</style>
          <div className="adm-grid-bg" aria-hidden="true" />
          <div className="adm-watermark" aria-hidden="true">BB</div>

          <motion.form onSubmit={handleLogin} className="contact-form adm-login" {...rise}>
            <div className="form-top-row">
              <span>PORTFOLIO // ADMIN</span>
              <span>● SECURE</span>
            </div>

            <h1 className="adm-login-title">
              Admin login<span className="accent-dot">.</span>
            </h1>
            <p className="adm-muted">Sign in to manage your portfolio projects.</p>

            <div className="form-field">
              <label htmlFor="admin-email">Email</label>
              <input
                id="admin-email"
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="admin-password">Password</label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button type="submit" disabled={loading} className="btn btn-lime form-submit">
              Sign in
              <ArrowUpRight size={15} />
            </button>

            {error && <p role="alert" className="form-feedback is-error">{error}</p>}

            <a href="/" className="adm-link adm-back">
              <ArrowLeft size={13} /> Back to portfolio
            </a>
          </motion.form>
        </main>
      </MotionConfig>
    );
  }

  const publishedCount = projects.filter((p) => p.published).length;

  const visibleProjects = projects.filter((p) => {
    if (statusFilter === 'Published' && !p.published) return false;
    if (statusFilter === 'Draft' && p.published) return false;

    const haystack = [p.number, p.title, p.category, ...parseList(p.tags, COMMA_OR_LINE)]
      .join(' ')
      .toLowerCase();

    return haystack.includes(query.trim().toLowerCase());
  });

  return (
    <MotionConfig reducedMotion="user">
      <div className="adm" onPointerMove={trackPointer('--mx', '--my')}>
        <style>{ADMIN_CSS}</style>
        <div className="adm-glow" aria-hidden="true" />
        <header className="adm-header">
          <div className="container adm-header-inner">
            <a href="/" className="wordmark">
              <span className="wordmark-badge">BB</span>
              <span>ADMIN</span>
            </a>

            <div className="adm-header-actions">
              <span className="adm-mono adm-user">{session.user.email}</span>
              <a href="/" className="header-cta adm-header-btn" aria-label="View public portfolio">
                <span>View site</span>
                <ArrowUpRight size={13} />
              </a>
              <button type="button" onClick={handleLogout} className="header-cta adm-header-btn">
                <span>Sign out</span>
                <LogOut size={13} />
              </button>
            </div>
          </div>
        </header>

        <main className="container adm-main">
          {editorOpen ? (
            <ProjectEditor
              key={isEditing ? editingProjectId : 'new'}
              isEditing={isEditing}
              project={isEditing ? editProject : newProject}
              setProject={isEditing ? setEditProject : setNewProject}
              onSubmit={isEditing ? handleUpdateProject : handleAddProject}
              onCancel={closeEditor}
              busy={isEditing ? updating : saving}
              error={error}
            />
          ) : (
            <motion.div {...rise}>
              <div className="section-header-row">
                <div>
                  <span className="eyebrow-mono adm-accent">Control room</span>
                  <h1 className="section-title">
                    Your <span className="adm-outline">work</span>
                    <span className="accent-dot">.</span>
                  </h1>
                  <p className="section-subtitle adm-muted">
                    Manage the case studies displayed on your public portfolio.
                  </p>
                </div>

                <button type="button" className="btn btn-lime" onClick={openAddForm}>
                  <Plus size={15} />
                  Add project
                </button>
              </div>

              <dl className="adm-stats">
                {[
                  ['Total', projects.length],
                  ['Published', publishedCount],
                  ['Drafts', projects.length - publishedCount],
                ].map(([label, value]) => (
                  <div key={label} className="adm-stat">
                    <dt>{label}</dt>
                    <dd><CountUp value={value} /></dd>
                  </div>
                ))}
              </dl>

              <div className="adm-toolbar">
                <label className="adm-search">
                  <Search size={15} aria-hidden="true" />
                  <span className="sr-only">Search projects</span>
                  <input
                    type="search"
                    placeholder="Search title, category or technology"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </label>

                <div className="adm-filters" role="group" aria-label="Filter by status">
                  {STATUS_FILTERS.map((status) => (
                    <button
                      key={status}
                      type="button"
                      aria-pressed={statusFilter === status}
                      className={`filter-pill ${statusFilter === status ? 'is-active' : ''}`}
                      onClick={() => setStatusFilter(status)}
                    >
                      {status}
                    </button>
                  ))}
                  <button
                    type="button"
                    className="filter-pill adm-refresh"
                    onClick={loadProjects}
                    disabled={projectsLoading}
                  >
                    <RefreshCw size={12} className={projectsLoading ? 'adm-spin' : ''} />
                    Refresh
                  </button>
                </div>
              </div>

              {error && <p role="alert" className="adm-alert">{error}</p>}

              {projectsLoading ? (
                <div className="projects-status-box" role="status">
                  Loading projects from Supabase…
                </div>
              ) : projects.length === 0 ? (
                <div className="projects-status-box">
                  No projects found. Add your first project above.
                </div>
              ) : visibleProjects.length === 0 ? (
                <div className="projects-status-box">No projects match your search or filter.</div>
              ) : (
                <div className="adm-list">
                  {visibleProjects.map((project, idx) => {
                    const filled = CASE_STUDY_FIELDS.filter((f) => isFilled(project, f)).length;
                    const tags = parseList(project.tags, COMMA_OR_LINE);
                    const deleting = deletingProjectId === project.id;

                    return (
                      <motion.article
                        key={project.id}
                        layout
                        className="project-editorial-card adm-row"
                        onPointerMove={trackCard}
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, delay: Math.min(idx * 0.05, 0.3) }}
                      >
                        <div className="adm-row-visual">
                          <ProjectVisual project={project} variant="card" />
                        </div>

                        <div className="adm-row-body">
                          <div className="adm-row-meta">
                            <span className={`adm-status ${project.published ? 'is-live' : ''}`}>
                              {project.published ? 'Published' : 'Draft'}
                            </span>
                            <span className="adm-mono">{project.category}</span>
                          </div>

                          <h2 className="project-card-title">{project.title}</h2>
                          <p className="project-card-desc adm-row-desc">{project.description}</p>

                          {tags.length > 0 && (
                            <div className="tag-list adm-row-tags">
                              {tags.map((tag, i) => (
                                <span key={`${tag}-${i}`} className="tag-item">{tag}</span>
                              ))}
                            </div>
                          )}

                          <div className="adm-row-foot">
                            <span className="adm-meter" aria-hidden="true">
                              {CASE_STUDY_FIELDS.map((f, i) => (
                                <i key={f} className={i < filled ? 'is-on' : ''} />
                              ))}
                            </span>
                            <span className="adm-mono">
                              Case study {filled}/{CASE_STUDY_FIELDS.length}
                            </span>

                            {project.github && (
                              <a href={project.github} target="_blank" rel="noreferrer" className="card-gh-link">
                                <Github size={13} /> GitHub
                              </a>
                            )}
                            {project.live_url && (
                              <a href={project.live_url} target="_blank" rel="noreferrer" className="card-gh-link">
                                <Globe size={13} /> Live
                              </a>
                            )}
                          </div>
                        </div>

                        <div className="adm-row-actions">
                          <button
                            type="button"
                            className="btn btn-outline-light"
                            onClick={() => startEditing(project)}
                            disabled={deleting}
                          >
                            <Pencil size={13} /> Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline-light adm-danger"
                            onClick={() => handleDeleteProject(project)}
                            disabled={deleting}
                          >
                            <Trash2 size={13} /> {deleting ? 'Deleting…' : 'Delete'}
                          </button>
                        </div>
                      </motion.article>
                    );
                  })}
                </div>
              )}
            </motion.div>
          )}
        </main>
      </div>
    </MotionConfig>
  );
}

// One editor for both adding and editing projects
function ProjectEditor({ isEditing, project, setProject, onSubmit, onCancel, busy, error }) {
  const updateField = (field, value) => {
    setProject((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const prefix = isEditing ? 'edit' : 'new';

  const field = (name, label, { multiline, hint, wide, ...props } = {}) => {
    const Control = multiline ? 'textarea' : 'input';

    return (
      <div className={`form-field ${wide ? 'adm-wide' : ''}`}>
        <label htmlFor={`${prefix}-${name}`}>{label}</label>
        <Control
          id={`${prefix}-${name}`}
          value={project[name]}
          onChange={(e) => updateField(name, e.target.value)}
          aria-describedby={hint ? `${prefix}-${name}-hint` : undefined}
          {...(multiline ? { rows: multiline } : { type: 'text' })}
          {...props}
        />
        {hint && <small id={`${prefix}-${name}-hint`} className="adm-hint">{hint}</small>}
      </div>
    );
  };

  const featureCount = parseList(project.features).length;

  return (
    <motion.form onSubmit={onSubmit} {...rise}>
      <button type="button" className="case-back-btn" onClick={onCancel} disabled={busy}>
        <ArrowLeft size={15} /> Back to projects
      </button>

      <div className="adm-editor-head">
        <span className="eyebrow-mono adm-accent">
          {isEditing ? 'Edit case study' : 'New case study'}
        </span>
        <h1 className="section-title adm-editor-title">
          {project.title || 'Untitled project'}
          <span className="accent-dot">.</span>
        </h1>
      </div>

      <div className="adm-editor-grid">
        <div>
      <fieldset className="adm-section">
        <legend><span>01</span> Basics</legend>
        <div className="adm-fields">
          {field('number', 'Project number', { placeholder: '07' })}
          {field('category', 'Project category', { required: true, placeholder: 'Web Development' })}
          {field('title', 'Project title', { required: true, wide: true })}
          {field('description', 'Short description', {
            required: true,
            wide: true,
            multiline: 3,
            hint: 'Shown on the project card and at the top of the case study.',
          })}
        </div>
      </fieldset>

      <fieldset className="adm-section">
        <legend><span>02</span> Case study</legend>
        <div className="adm-fields">
          {field('about', 'Project overview', {
            wide: true,
            multiline: 5,
            hint: 'Shown separately from the short description in the case study.',
          })}
          {field('problem', 'Problem statement', { wide: true, multiline: 4 })}
          {field('features', 'Key features', {
            wide: true,
            multiline: 6,
            hint: `One feature per line · ${featureCount} added`,
          })}
          {field('contribution', 'My contribution', { wide: true, multiline: 4 })}
        </div>
      </fieldset>

      <fieldset className="adm-section">
        <legend><span>03</span> Stack &amp; links</legend>
        <div className="adm-fields">
          {field('tags', 'Technologies used', {
            wide: true,
            placeholder: 'Python, React, Supabase',
            hint: 'Separate with commas.',
          })}
          {field('github', 'GitHub repository URL', {
            type: 'url',
            placeholder: 'https://github.com/username/repository',
          })}
          {field('live_url', 'Live demo URL', { type: 'url', placeholder: 'https://example.com' })}
        </div>
      </fieldset>

        </div>

        <aside className="adm-preview" aria-label="Live card preview">
          <span className="adm-mono adm-preview-label">
            <span className="status-pulse" aria-hidden="true" /> Live preview
          </span>
          <div className="project-editorial-card" onPointerMove={trackCard}>
            <ProjectVisual project={project} variant="card" />
            <div className="project-card-body">
              <h3 className="project-card-title">{project.title || 'Untitled project'}</h3>
              <p className="project-card-desc">
                {project.description || 'Your short description appears here.'}
              </p>
              <div className="tag-list">
                {parseList(project.tags, COMMA_OR_LINE).slice(0, 5).map((tag, i) => (
                  <span key={`${tag}-${i}`} className="tag-item">{tag}</span>
                ))}
              </div>
            </div>
          </div>
        </aside>
      </div>

      <div className="adm-savebar">
        {error && <p role="alert" className="adm-alert">{error}</p>}

        <label className="adm-switch">
          <input
            type="checkbox"
            checked={project.published}
            onChange={(e) => updateField('published', e.target.checked)}
          />
          <span className="adm-switch-track" aria-hidden="true" />
          <span>{project.published ? 'Published' : 'Unpublished'}</span>
        </label>

        <div className="adm-savebar-actions">
          <button type="button" className="btn btn-outline-light" onClick={onCancel} disabled={busy}>
            Cancel
          </button>
          <button type="submit" className="btn btn-lime" disabled={busy}>
            {busy ? 'Saving…' : isEditing ? 'Save changes' : 'Save project'}
          </button>
        </div>
      </div>
    </motion.form>
  );
}