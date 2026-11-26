export const PATHS = Object.freeze({
  home: '/',
  login: '/login',
  register: '/register',
  myLearning: '/my-learning',
  myGrades: '/my-grades',
  instructor: '/instructor',
  instructorCourses: '/instructor/courses',
  admin: '/admin',
  adminUsers: '/admin/users',
  adminCourses: '/admin/courses',
  course: (slug) => `/courses/${encodeURIComponent(slug)}`,
  learn: (courseId, lessonId) =>
    lessonId !== undefined && lessonId !== null && lessonId !== ''
      ? `/learn/${courseId}/lessons/${lessonId}`
      : `/learn/${courseId}`,
  quiz: (quizId) => `/quizzes/${quizId}`,
  quizResult: (quizId, attemptId) => `/quizzes/${quizId}/result/${attemptId}`,
  assignment: (assignmentId) => `/assignments/${assignmentId}`,
  instructorCourse: (courseId) => `/instructor/courses/${courseId}`,
  instructorCourseQuizzes: (courseId) => `/instructor/courses/${courseId}/quizzes`,
  instructorCourseAssignments: (courseId) => `/instructor/courses/${courseId}/assignments`,
  instructorCourseStudents: (courseId) => `/instructor/courses/${courseId}/students`,
  instructorQuiz: (quizId) => `/instructor/quizzes/${quizId}`,
  instructorQuizResults: (quizId) => `/instructor/quizzes/${quizId}?tab=results`,
  instructorAssignmentSubmissions: (assignmentId) =>
    `/instructor/assignments/${assignmentId}/submissions`,
});
