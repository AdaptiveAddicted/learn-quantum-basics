import { useEffect, useMemo, useRef, useState } from 'react';

const STORAGE_KEY = 'syllabus-progress-v1';

const defaultProgress = {
  completedLessons: {},
  quizScores: {},
  currentLessonByModule: {}
};

function readStored() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return defaultProgress;
    }
    const parsed = JSON.parse(raw);
    return {
      ...defaultProgress,
      ...parsed,
      completedLessons: parsed.completedLessons || {},
      quizScores: parsed.quizScores || {},
      currentLessonByModule: parsed.currentLessonByModule || {}
    };
  } catch {
    return defaultProgress;
  }
}

export function useProgress(modules) {
  const [progress, setProgress] = useState(readStored);

  const saveTimer = useRef(null);
  useEffect(() => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    }, 300);
    return () => clearTimeout(saveTimer.current);
  }, [progress]);

  const completeLesson = (moduleId, lessonId) => {
    setProgress((prev) => ({
      ...prev,
      completedLessons: {
        ...prev.completedLessons,
        [lessonId]: true
      },
      currentLessonByModule: {
        ...prev.currentLessonByModule,
        [moduleId]: lessonId
      }
    }));
  };

  const setQuizScore = (moduleId, score, total) => {
    setProgress((prev) => ({
      ...prev,
      quizScores: {
        ...prev.quizScores,
        [moduleId]: { score, total, completedAt: Date.now() }
      }
    }));
  };

  const moduleProgress = useMemo(() => {
    return modules.reduce((acc, module) => {
      const total = module.lessons.length;
      const done = module.lessons.filter((lesson) => progress.completedLessons[lesson.id]).length;
      acc[module.id] = {
        total,
        done,
        percent: total === 0 ? 0 : Math.round((done / total) * 100)
      };
      return acc;
    }, {});
  }, [modules, progress.completedLessons]);

  const overall = useMemo(() => {
    const allLessons = modules.flatMap((module) => module.lessons);
    const done = allLessons.filter((lesson) => progress.completedLessons[lesson.id]).length;
    const total = allLessons.length;
    return {
      done,
      total,
      percent: total === 0 ? 0 : Math.round((done / total) * 100)
    };
  }, [modules, progress.completedLessons]);

  return {
    progress,
    moduleProgress,
    overall,
    completeLesson,
    setQuizScore
  };
}
