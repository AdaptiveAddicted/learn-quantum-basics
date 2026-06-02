import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

function Sidebar({ syllabus, moduleProgress, progress, pathname, isOpen, onClose }) {
  return (
    <aside
      className={`glass sidebar-drawer${isOpen ? ' sidebar-open' : ''}`}
      aria-label="Course navigation"
      style={{
        borderRadius: 20,
        padding: 14,
        position: 'sticky',
        top: 12,
        alignSelf: 'start',
        maxHeight: 'calc(100vh - 24px)',
        overflow: 'auto'
      }}
    >
      <button
        className="sidebar-close-btn"
        onClick={onClose}
        aria-label="Close navigation"
        style={{ display: 'none', position: 'absolute', top: 10, right: 10, background: 'none', border: 'none', cursor: 'pointer', padding: 6 }}
      >
        ✕
      </button>
      <h2 style={{ marginTop: 0, marginBottom: 8, fontFamily: 'Space Grotesk, Segoe UI, sans-serif' }}>Modules</h2>
      <p style={{ marginTop: 0, color: 'var(--text-muted)', fontSize: 14 }}>{syllabus.title}</p>

      <nav aria-label="Course modules">
        <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 8 }}>
          {syllabus.modules.map((module) => {
            const firstLesson = module.lessons[0]?.id;
            const lessonHref = firstLesson ? `/lesson/${module.id}/${firstLesson}` : '/';
            const mod = moduleProgress[module.id] || { done: 0, total: module.lessons.length, percent: 0 };
            const active = pathname.includes(`/lesson/${module.id}`) || pathname.includes(`/quiz/${module.id}`);
            return (
              <li key={module.id}>
                <motion.div whileHover={{ x: 4 }}>
                  <Link
                    to={lessonHref}
                    aria-current={active ? 'step' : undefined}
                    style={{
                      display: 'block',
                      borderRadius: 12,
                      border: `1px solid ${active ? 'rgba(29,78,216,0.45)' : 'var(--border)'}`,
                      padding: 10,
                      textDecoration: 'none',
                      background: active ? 'rgba(219,234,254,0.75)' : 'rgba(255,255,255,0.72)'
                    }}
                  >
                    <div style={{ fontWeight: 600, marginBottom: 4 }}>{module.title}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {mod.done}/{mod.total} lessons complete
                    </div>
                    <div style={{ height: 5, borderRadius: 999, background: 'rgba(31,41,55,0.15)', marginTop: 8 }}>
                      <div
                        style={{
                          width: `${mod.percent}%`,
                          height: '100%',
                          borderRadius: 999,
                          background: 'linear-gradient(90deg, var(--primary), var(--accent))'
                        }}
                        role="progressbar"
                        aria-label={`${module.title} progress`}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={mod.percent}
                      />
                    </div>
                  </Link>
                </motion.div>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="panel" style={{ marginTop: 10, background: 'rgba(255,255,255,0.8)' }}>
        <h3 style={{ margin: 0, fontSize: 14 }}>Completed Lessons</h3>
        <p style={{ marginBottom: 0, color: 'var(--text-muted)', fontSize: 13 }}>
          {Object.keys(progress.completedLessons).length}
        </p>
      </div>

    </aside>
  );
}

export default Sidebar;
