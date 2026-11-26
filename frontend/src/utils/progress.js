export function computeProgressPercent(completedLessons, totalLessons) {
  if (!totalLessons || totalLessons <= 0) return 0;
  return Math.round((completedLessons / totalLessons) * 100);
}

export function findFirstIncompleteLessonId(modules) {
  if (!Array.isArray(modules) || modules.length === 0) return null;
  let firstLessonId = null;

  for (const mod of modules) {
    const lessons = Array.isArray(mod.lessons) ? mod.lessons : [];
    for (const lesson of lessons) {
      if (firstLessonId === null) {
        firstLessonId = lesson.id;
      }
      if (!lesson.isCompleted) {
        return lesson.id;
      }
    }
  }

  return firstLessonId;
}

export function countModuleCompleted(module) {
  const lessons = Array.isArray(module?.lessons) ? module.lessons : [];
  const completed = lessons.filter((l) => Boolean(l.isCompleted)).length;
  return { completed, total: lessons.length };
}
