import { Link, useLocation } from 'react-router-dom';

function TopBar({ syllabus, overall, nextLesson, sidebarOpen, onToggleSidebar }) {
  const location = useLocation();
  const continueHref = nextLesson ? `/lesson/${nextLesson.moduleId}/${nextLesson.lessonId}` : '/';

  return (
    <header className="glass" style={{ borderRadius: 16, padding: '10px 14px', position: 'sticky', top: 12, zIndex: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <button
            className="hamburger-btn"
            onClick={onToggleSidebar}
            aria-label="Open course navigation"
            aria-expanded={sidebarOpen}
            style={{ display: 'none', background: 'none', border: '1px solid var(--border)', borderRadius: 8, padding: '6px 8px', cursor: 'pointer' }}
          >
            ☰
          </button>
          <h1 className="gradient-text" style={{ margin: 0, fontSize: '1.2rem', fontFamily: 'Space Grotesk, Segoe UI, sans-serif' }}>
            {syllabus.title}
          </h1>
          <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: 13 }}>Visual-first path from intuition to Qiskit, Q#, and PennyLane.</p>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <Link to="/" aria-current={location.pathname === '/' ? 'page' : undefined} style={{ textDecoration: 'none' }}>Home</Link>
          <Link to="/progress" aria-current={location.pathname === '/progress' ? 'page' : undefined} style={{ textDecoration: 'none' }}>Progress</Link>
          <Link to={continueHref} className="primary-btn" style={{ textDecoration: 'none' }}>Continue</Link>
        </div>
      </div>
      <div style={{ marginTop: 8 }}>
        <div role="progressbar" aria-label="Overall course progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={overall.percent} style={{ height: 6, borderRadius: 999, background: 'rgba(17,24,39,0.15)' }}>
          <div style={{ width: `${overall.percent}%`, height: '100%', borderRadius: 999, background: 'linear-gradient(90deg, var(--primary), var(--accent))' }} />
        </div>
        <p style={{ margin: '6px 0 0', fontSize: 12, color: 'var(--text-muted)' }}>
          {overall.done}/{overall.total} lessons complete ({overall.percent}%)
        </p>
      </div>
    </header>
  );
}

export default TopBar;
