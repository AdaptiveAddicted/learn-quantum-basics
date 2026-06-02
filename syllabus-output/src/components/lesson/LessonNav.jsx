import { Link } from 'react-router-dom';

function LessonNav({ moduleId, currentLessonId, lessons }) {
  const index = lessons.findIndex((lesson) => lesson.lessonId === currentLessonId);
  const prev = index > 0 ? lessons[index - 1] : null;
  const next = index >= 0 && index < lessons.length - 1 ? lessons[index + 1] : null;

  return (
    <nav aria-label="Lesson navigation" style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
      {prev ? (
        <Link to={`/lesson/${moduleId}/${prev.lessonId}`} className="glass panel" style={{ textDecoration: 'none', flex: 1 }}>
          Previous: {prev.title}
        </Link>
      ) : (
        <span />
      )}
      {next ? (
        <Link to={`/lesson/${moduleId}/${next.lessonId}`} className="glass panel" style={{ textDecoration: 'none', flex: 1, textAlign: 'right' }}>
          Next: {next.title}
        </Link>
      ) : (
        <Link to={`/quiz/${moduleId}`} className="glass panel" style={{ textDecoration: 'none', flex: 1, textAlign: 'right' }}>
          Go to module quiz
        </Link>
      )}
    </nav>
  );
}

export default LessonNav;
