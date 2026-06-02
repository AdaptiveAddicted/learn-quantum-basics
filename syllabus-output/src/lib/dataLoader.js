import syllabus from '../data/syllabus.json';
import audioManifest from '../data/audio-manifest.json';

const lessonModules = import.meta.glob('../data/lessons/*.json', { eager: true });
const quizModules = import.meta.glob('../data/quizzes/*.json', { eager: true });

function toDefaultExport(record) {
  return Object.values(record).map((mod) => mod.default || mod);
}

const lessons = toDefaultExport(lessonModules);
const quizzes = toDefaultExport(quizModules);

const lessonsByModule = Object.fromEntries(lessons.map((item) => [item.moduleId, item]));
const quizzesByModule = Object.fromEntries(quizzes.map((item) => [item.moduleId, item]));

export function getSyllabus() {
  return syllabus;
}

export function getModuleById(moduleId) {
  return syllabus.modules.find((module) => module.id === moduleId) || null;
}

export function getLessonsByModule(moduleId) {
  return lessonsByModule[moduleId]?.lessons || [];
}

export function getLesson(moduleId, lessonId) {
  const moduleLessons = getLessonsByModule(moduleId);
  return moduleLessons.find((lesson) => lesson.lessonId === lessonId) || null;
}

export function getQuizByModule(moduleId) {
  return quizzesByModule[moduleId] || null;
}

export function getAudioManifest() {
  return audioManifest;
}

export function getAllModuleIds() {
  return syllabus.modules.map((module) => module.id);
}
