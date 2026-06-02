import { Link, useOutletContext } from 'react-router-dom';

function ProgressPage() {
  const { syllabus, moduleProgress, progress, overall } = useOutletContext();

  return (
    <section style={{ display: 'grid', gap: 12 }}>
      <article className="glass panel">
        <h2 style={{ marginTop: 0 }}>Learning progress</h2>
        <p>
          Completed {overall.done} of {overall.total} lessons ({overall.percent}%).
        </p>
      </article>

      {syllabus.modules.map((module) => {
        const moduleState = moduleProgress[module.id] || { done: 0, total: module.lessons.length, percent: 0 };
        const quiz = progress.quizScores[module.id];
        const nextLesson = module.lessons.find((lesson) => !progress.completedLessons[lesson.id]) || module.lessons[0];

        return (
          <article key={module.id} className="glass panel">
            <h3 style={{ marginTop: 0 }}>{module.title}</h3>
            <p style={{ margin: '6px 0' }}>
              Lessons: {moduleState.done}/{moduleState.total} ({moduleState.percent}%)
            </p>
            <p style={{ margin: '6px 0' }}>
              Quiz: {quiz ? `${quiz.score}/${quiz.total}` : 'Not attempted yet'}
            </p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <Link to={`/lesson/${module.id}/${nextLesson.id}`}>Continue lessons</Link>
              <Link to={`/quiz/${module.id}`}>Open quiz</Link>
            </div>
          </article>
        );
      })}
    </section>
  );
}

export default ProgressPage;
