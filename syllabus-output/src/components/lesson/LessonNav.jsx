import { Link } from 'react-router-dom';

function LessonNav({ moduleId, currentLessonId, lessons }) {
  const index = lessons.findIndex((lesson) => lesson.lessonId === currentLessonId);
  const prev = index > 0 ? lessons[index - 1] : null;
  const next = index >= 0 && index < lessons.length - 1 ? lessons[index + 1] : null;

  return (
    <nav aria-label="Lesson navigation" className="glass panel" style={{ display: 'grid', gap: 10 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <strong>Lesson {index + 1} of {lessons.length}</strong>
        <span className="status-chip">Keep momentum</span>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
      {prev ? (
        <Link to={`/lesson/${moduleId}/${prev.lessonId}`} className="secondary-btn" style={{ textDecoration: 'none', flex: 1 }}>
          Previous lesson
        </Link>
      ) : (
        <span />
      )}
      {next ? (
        <Link to={`/lesson/${moduleId}/${next.lessonId}`} className="primary-btn" style={{ textDecoration: 'none', flex: 1, textAlign: 'center' }}>
          Continue to next lesson
        </Link>
      ) : (
        <Link to={`/quiz/${moduleId}`} className="primary-btn" style={{ textDecoration: 'none', flex: 1, textAlign: 'center' }}>
          Finish module: take quiz
        </Link>
      )}
      </div>
    </nav>
  );
}

export default LessonNav;
