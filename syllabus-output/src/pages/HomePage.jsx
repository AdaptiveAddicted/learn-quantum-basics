import { Link, useOutletContext } from 'react-router-dom';

function HomePage() {
  const { syllabus, moduleProgress } = useOutletContext();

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
      </article>

      <section style={{ display: 'grid', gap: 10 }}>
        {syllabus.modules.map((module) => {
          const firstLesson = module.lessons[0]?.id;
          const progress = moduleProgress[module.id] || { percent: 0, done: 0, total: module.lessons.length };
          return (
            <article key={module.id} className="glass panel">
              <h3 style={{ marginTop: 0 }}>{module.title}</h3>
              <p>{module.description}</p>
              <p style={{ color: 'var(--text-muted)' }}>
                {progress.done}/{progress.total} complete ({progress.percent}%)
              </p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <Link to={firstLesson ? `/lesson/${module.id}/${firstLesson}` : '/'}>Start module</Link>
                <Link to={`/quiz/${module.id}`}>Module quiz</Link>
              </div>
            </article>
          );
        })}
      </section>
    </section>
  );
}

export default HomePage;
