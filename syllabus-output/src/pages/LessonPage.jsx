import { Navigate, useOutletContext, useParams } from 'react-router-dom';
import LessonView from '../components/lesson/LessonView';
import { getLesson, getLessonsByModule, getModuleById } from '../lib/dataLoader';

function LessonPage() {
  const { moduleId, lessonId } = useParams();
  const { completeLesson, progress, audio } = useOutletContext();

  const module = getModuleById(moduleId);
  const lessons = getLessonsByModule(moduleId);
  const lesson = getLesson(moduleId, lessonId);

  if (!module || !lesson) {
    return <Navigate to="/" replace />;
  }

  return (
    <LessonView
      moduleId={moduleId}
      module={module}
      lesson={lesson}
      lessons={lessons}
      completed={Boolean(progress.completedLessons[lessonId])}
      completedLessons={progress.completedLessons}
      onComplete={() => completeLesson(moduleId, lessonId)}
      onLoadAudio={(id, title, text) => audio.loadLessonTrack(id, title, text)}
    />
  );
}

export default LessonPage;
