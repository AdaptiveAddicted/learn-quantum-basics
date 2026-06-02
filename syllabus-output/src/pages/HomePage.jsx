import { Link, useOutletContext } from 'react-router-dom';

function HomePage() {
  const { syllabus, moduleProgress, overall, nextLesson, progress } = useOutletContext();
  const continueHref = nextLesson ? `/lesson/${nextLesson.moduleId}/${nextLesson.lessonId}` : '/';

  return (
    <section style={{ display: 'grid', gap: 12 }}>
      <article className="glass panel">
        <h2 className="gradient-text" style={{ marginTop: 0, fontFamily: 'Space Grotesk, Segoe UI, sans-serif' }}>
          {syllabus.title}
        </h2>
        <p>{syllabus.description}</p>
        <p style={{ color: 'var(--text-muted)' }}>
          Difficulty: {syllabus.difficulty} | Estimated time: {syllabus.totalDuration}
        </p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Link to={continueHref} className="primary-btn" style={{ textDecoration: 'none' }}>
            Continue learning
          </Link>
          <Link to="/progress" className="secondary-btn" style={{ textDecoration: 'none' }}>
            View full progress
          </Link>
        </div>
      </article>

      <article className="glass panel">
        <h3 style={{ marginTop: 0 }}>Your learning runway</h3>
        <p style={{ margin: '6px 0', color: 'var(--text-muted)' }}>
          {overall.done}/{overall.total} lessons complete ({overall.percent}%).
        </p>
        {nextLesson && (
          <p style={{ marginBottom: 0 }}>
            Next up: <strong>{nextLesson.moduleTitle}</strong> - {nextLesson.lessonTitle}
          </p>
        )}
      </article>

      <section style={{ display: 'grid', gap: 10 }}>
        {syllabus.modules.map((module) => {
          const nextModuleLesson = module.lessons.find((lesson) => !progress.completedLessons[lesson.id]);
          const fallbackLesson = module.lessons[0]?.id;
          const lessonTarget = nextModuleLesson?.id || fallbackLesson;
          const moduleState = moduleProgress[module.id] || { percent: 0, done: 0, total: module.lessons.length };
          const complete = moduleState.percent === 100;
          return (
            <article key={module.id} className="glass panel">
              <h3 style={{ marginTop: 0 }}>{module.title}</h3>
              <p>{module.description}</p>
              <p style={{ color: 'var(--text-muted)' }}>
                {moduleState.done}/{moduleState.total} complete ({moduleState.percent}%)
              </p>
              <span className="status-chip" style={{ background: complete ? 'rgba(21,128,61,0.14)' : 'rgba(29,78,216,0.12)', color: complete ? 'var(--success)' : 'var(--primary)' }}>
                {complete ? 'Completed' : 'Active module'}
              </span>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <Link to={lessonTarget ? `/lesson/${module.id}/${lessonTarget}` : '/'} className="secondary-btn" style={{ textDecoration: 'none' }}>
                  {complete ? 'Review module' : 'Continue module'}
                </Link>
                <Link to={`/quiz/${module.id}`} className="secondary-btn" style={{ textDecoration: 'none' }}>Module quiz</Link>
              </div>
            </article>
          );
        })}
      </section>
    </section>
  );
}

export default HomePage;
