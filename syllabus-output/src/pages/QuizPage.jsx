import { Navigate, useOutletContext, useParams } from 'react-router-dom';
import QuizContainer from '../components/quiz/QuizContainer';
import { getQuizByModule } from '../lib/dataLoader';

function QuizPage() {
  const { moduleId } = useParams();
  const { setQuizScore } = useOutletContext();
  const quiz = getQuizByModule(moduleId);

  if (!quiz) {
    return <Navigate to="/" replace />;
  }

  return (
    <QuizContainer
      quiz={quiz}
      onComplete={(score, total) => {
        setQuizScore(moduleId, score, total);
      }}
    />
  );
}

export default QuizPage;
