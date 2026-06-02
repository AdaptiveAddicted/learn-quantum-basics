import { motion } from 'framer-motion';
import CodeBlock from './CodeBlock';
import Callout from './Callout';
import LessonNav from './LessonNav';

function pickSectionBody(lesson, heading) {
  return lesson.contentSections.find((section) => section.heading.toLowerCase() === heading.toLowerCase())?.body || '';
}

function buildVisualMap(lesson) {
  const hook = pickSectionBody(lesson, 'Hook');
  const analogy = pickSectionBody(lesson, 'Analogy');
  const explanation = pickSectionBody(lesson, 'Core Explanation');
  const reality =
    pickSectionBody(lesson, 'Reality Check') ||
    pickSectionBody(lesson, 'Boundary of Analogy') ||
    pickSectionBody(lesson, 'Interpretation');

  return [
    { label: 'See', title: 'What You Notice First', text: hook || 'Start with an intuitive observation.' },
    { label: 'Picture', title: 'Mental Picture', text: analogy || 'Use a concrete visual analogy.' },
    { label: 'Model', title: 'Quantum Model', text: explanation || 'Map the picture to quantum rules.' },
    { label: 'Ground', title: 'Reality Constraint', text: reality || 'Call out where intuition can fail.' }
  ];
}

function LessonView({ moduleId, lesson, lessons, onComplete, completed, onLoadAudio }) {
  const fallbackNarration = [
    ...lesson.contentSections.map((section) => `${section.heading}. ${section.body}`),
    ...lesson.takeaways.map((item) => `Takeaway: ${item}`)
  ].join(' ');
  const visualMap = buildVisualMap(lesson);

  return (
    <article style={{ display: 'grid', gap: 12 }}>
      <section className="glass panel">
        <h2 style={{ marginTop: 0, fontFamily: 'Space Grotesk, Segoe UI, sans-serif' }}>{lesson.title}</h2>
        <p style={{ color: 'var(--text-muted)' }}>{lesson.estimatedMinutes} min</p>
        <h3>Objectives</h3>
        <ul>
          {lesson.objectives.map((objective) => (
            <li key={objective}>{objective}</li>
          ))}
        </ul>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button onClick={onComplete} style={{ border: 0, borderRadius: 10, padding: '8px 12px', background: 'var(--primary)', color: 'white' }}>
            {completed ? 'Lesson completed' : 'Mark lesson complete'}
          </button>
          <button
            onClick={() => onLoadAudio(lesson.lessonId, lesson.title, fallbackNarration)}
            style={{ border: '1px solid var(--border)', borderRadius: 10, padding: '8px 12px', background: 'white' }}
          >
            Load narration
          </button>
        </div>
      </section>

      <section className="glass panel visual-map" aria-label="Visual intuition map">
        <h3 style={{ marginTop: 0 }}>Visual intuition map</h3>
        <p style={{ color: 'var(--text-muted)', marginTop: 0 }}>
          Use this flow each time: intuition first, quantum model second, limits third.
        </p>
        <div className="visual-map-grid">
          {visualMap.map((item) => (
            <div key={item.label} className="visual-map-card">
              <p className="visual-map-label">{item.label}</p>
              <h4>{item.title}</h4>
              <p>{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      {lesson.contentSections.map((section, index) => (
        <motion.div
          key={`${section.heading}-${index}`}
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ delay: index * 0.08, duration: 0.24 }}
        >
          <Callout heading={section.heading} body={section.body} />
        </motion.div>
      ))}

      {lesson.codeExamples?.length > 0 && (
        <section style={{ display: 'grid', gap: 10 }}>
          <h3 style={{ marginBottom: 0 }}>Code examples</h3>
          {lesson.codeExamples.map((example) => (
            <CodeBlock key={`${example.title}-${example.language}`} title={example.title} language={example.language} code={example.code} />
          ))}
        </section>
      )}

      {lesson.exercises?.length > 0 && (
        <section className="glass panel">
          <h3 style={{ marginTop: 0 }}>Exercises</h3>
          <ol>
            {lesson.exercises.map((exercise) => (
              <li key={`${exercise.step}-${exercise.prompt}`} style={{ marginBottom: 8 }}>
                <strong>Step {exercise.step}:</strong> {exercise.prompt}
              </li>
            ))}
          </ol>
        </section>
      )}

      {lesson.takeaways?.length > 0 && (
        <section className="glass panel">
          <h3 style={{ marginTop: 0 }}>Key takeaways</h3>
          <ul>
            {lesson.takeaways.map((takeaway) => (
              <li key={takeaway}>{takeaway}</li>
            ))}
          </ul>
        </section>
      )}

      <LessonNav moduleId={moduleId} currentLessonId={lesson.lessonId} lessons={lessons} />
    </article>
  );
}

export default LessonView;
