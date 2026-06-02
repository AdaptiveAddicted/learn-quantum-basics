import { useMemo, useState } from 'react';

function normalize(text) {
  return String(text || '').trim().toLowerCase();
}

function OrderingQuestion({ question, value, onChange }) {
  const [orderText, setOrderText] = useState(value || '');
  return (
    <div>
      <p>Items:</p>
      <ol>
        {question.items.map((item) => (
          <li key={item.id}>{item.text}</li>
        ))}
      </ol>
      <label>
        Enter IDs in order, comma-separated
        <input
          value={orderText}
          onChange={(event) => {
            const next = event.target.value;
            setOrderText(next);
            onChange(next);
          }}
          placeholder="s1,s2,s3,s4"
          style={{ width: '100%', marginTop: 6 }}
        />
      </label>
    </div>
  );
}

function CodeCompletionQuestion({ question, value, onChange }) {
  return (
    <div style={{ display: 'grid', gap: 8 }}>
      <pre><code>{question.codeTemplate}</code></pre>
      {question.blanks.map((blank) => (
        <label key={blank.id}>
          {blank.id} ({blank.hint})
          <input
            value={value?.[blank.id] || ''}
            onChange={(event) =>
              onChange({
                ...(value || {}),
                [blank.id]: event.target.value
              })
            }
            style={{ width: '100%', marginTop: 6 }}
          />
        </label>
      ))}
    </div>
  );
}

function CodingChallenge({ question }) {
  return (
    <section className="glass panel" style={{ background: 'rgba(219,234,254,0.5)' }}>
      <h4 style={{ marginTop: 0 }}>Practical coding challenge</h4>
      <p>{question.question}</p>
      <p style={{ marginBottom: 6, fontWeight: 600 }}>Starter code</p>
      <pre><code>{question.starterCode}</code></pre>
      <p style={{ marginBottom: 6, marginTop: 8, fontWeight: 600 }}>Hints</p>
      <ul>
        {(question.hints || []).map((hint) => (
          <li key={hint}>{hint}</li>
        ))}
      </ul>
      <details>
        <summary>Show reference solution</summary>
        <pre><code>{question.solutionCode}</code></pre>
      </details>
    </section>
  );
}

function evaluate(question, answer) {
  switch (question.type) {
    case 'multiple-choice':
    case 'scenario':
      return answer === question.answerKey;
    case 'true-false':
      return Boolean(answer) === Boolean(question.answerKey);
    case 'ordering': {
      const given = normalize(answer).split(',').map((x) => x.trim()).filter(Boolean);
      const expected = question.answerKey || [];
      return given.length === expected.length && given.every((entry, idx) => entry === expected[idx]);
    }
    case 'code-completion': {
      const key = question.answerKey || {};
      return Object.keys(key).every((blankId) => normalize(answer?.[blankId]) === normalize(key[blankId]));
    }
    case 'coding-challenge':
      return true;
    default:
      return false;
  }
}

function QuizContainer({ quiz, onComplete }) {
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const answeredCount = Object.keys(answers).length;

  const score = useMemo(() => {
    const graded = quiz.questions.filter((question) => question.type !== 'coding-challenge');
    const correct = graded.filter((question) => evaluate(question, answers[question.id])).length;
    return { correct, total: graded.length };
  }, [answers, quiz.questions]);

  const submit = () => {
    setSubmitted(true);
    onComplete(score.correct, score.total);
  };

  return (
    <section style={{ display: 'grid', gap: 12 }}>
      <header className="glass panel">
        <h2 style={{ marginTop: 0 }}>{quiz.quizTitle}</h2>
        <p style={{ marginBottom: 0, color: 'var(--text-muted)' }}>
          Immediate feedback appears after submit.
        </p>
        <p style={{ marginBottom: 0, color: 'var(--text-muted)', fontSize: 13 }}>
          Progress: {answeredCount}/{quiz.questions.length} answered
        </p>
      </header>

      {quiz.questions.map((question) => {
        const answer = answers[question.id];
        const correct = submitted ? evaluate(question, answer) : null;

        return (
          <article key={question.id} className="glass panel">
            <p style={{ marginTop: 0, fontSize: 12, color: 'var(--text-muted)' }}>{question.type}</p>
            <h3 style={{ marginTop: 0 }}>{question.question}</h3>

            {(question.type === 'multiple-choice' || question.type === 'scenario') && (
              <div style={{ display: 'grid', gap: 8 }}>
                {question.options.map((option) => (
                  <button
                    key={option.id}
                    onClick={() => setAnswers((prev) => ({ ...prev, [question.id]: option.id }))}
                    style={{
                      textAlign: 'left',
                      borderRadius: 12,
                      border: `1px solid ${answer === option.id ? 'var(--primary)' : 'var(--border)'}`,
                      padding: 10,
                      background: answer === option.id ? 'rgba(219,234,254,0.8)' : 'white'
                    }}
                  >
                    <strong>{option.id.toUpperCase()}.</strong> {option.text}
                  </button>
                ))}
              </div>
            )}

            {question.type === 'true-false' && (
              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={() => setAnswers((prev) => ({ ...prev, [question.id]: true }))}>True</button>
                <button onClick={() => setAnswers((prev) => ({ ...prev, [question.id]: false }))}>False</button>
              </div>
            )}

            {question.type === 'ordering' && (
              <OrderingQuestion
                question={question}
                value={answer}
                onChange={(value) => setAnswers((prev) => ({ ...prev, [question.id]: value }))}
              />
            )}

            {question.type === 'code-completion' && (
              <CodeCompletionQuestion
                question={question}
                value={answer}
                onChange={(value) => setAnswers((prev) => ({ ...prev, [question.id]: value }))}
              />
            )}

            {question.type === 'coding-challenge' && <CodingChallenge question={question} />}

            {submitted && question.type !== 'coding-challenge' && (
              <div aria-live="polite" style={{ marginTop: 8, color: correct ? 'var(--success)' : 'var(--danger)' }}>
                <strong>{correct ? 'Correct.' : 'Not yet.'}</strong>{' '}
                {correct
                  ? question.feedbackCorrect || question.options?.find((option) => option.id === question.answerKey)?.feedback
                  : question.feedbackIncorrect || question.options?.find((option) => option.id === answer)?.feedback || 'Review the explanation.'}
                <p style={{ marginBottom: 0 }}>{question.explanation}</p>
              </div>
            )}
          </article>
        );
      })}

      <section className="glass panel" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <button onClick={submit} className="primary-btn" style={{ border: 0 }}>
          Submit quiz
        </button>
        {submitted && (
          <p style={{ margin: 0 }}>
            Score: <strong>{score.correct}/{score.total}</strong>
          </p>
        )}
      </section>
    </section>
  );
}

export default QuizContainer;
