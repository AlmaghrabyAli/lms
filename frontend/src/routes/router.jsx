import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AppLayout } from '../components/layout/AppLayout.jsx';
import { ROLES } from '../constants/roles.js';
import { AdminCoursesPage } from '../pages/admin/AdminCoursesPage.jsx';
import { AdminOverviewPage } from '../pages/admin/AdminOverviewPage.jsx';
import { AdminUsersPage } from '../pages/admin/AdminUsersPage.jsx';
import { AssignmentsTab } from '../pages/instructor/AssignmentsTab.jsx';
import { ContentTab } from '../pages/instructor/ContentTab.jsx';
import { CourseWorkspaceLayout } from '../pages/instructor/CourseWorkspaceLayout.jsx';
import { MyCoursesPage } from '../pages/instructor/MyCoursesPage.jsx';
import { QuizBuilderPage } from '../pages/instructor/QuizBuilderPage.jsx';
import { QuizzesTab } from '../pages/instructor/QuizzesTab.jsx';
import { StudentsTab } from '../pages/instructor/StudentsTab.jsx';
import { SubmissionsPage } from '../pages/instructor/SubmissionsPage.jsx';
import { CatalogPage } from '../pages/public/CatalogPage.jsx';
import { CourseDetailsPage } from '../pages/public/CourseDetailsPage.jsx';
import { LoginPage } from '../pages/public/LoginPage.jsx';
import { NotFoundPage } from '../pages/public/NotFoundPage.jsx';
import { RegisterPage } from '../pages/public/RegisterPage.jsx';
import { AssignmentPage } from '../pages/student/AssignmentPage.jsx';
import { GradesPage } from '../pages/student/GradesPage.jsx';
import { MyLearningPage } from '../pages/student/MyLearningPage.jsx';
import { PlayerPage } from '../pages/student/PlayerPage.jsx';
import { QuizPage } from '../pages/student/QuizPage.jsx';
import { QuizResultPage } from '../pages/student/QuizResultPage.jsx';
import { PATHS } from './paths.js';
import { ProtectedRoute } from './ProtectedRoute.jsx';
import { RoleRoute } from './RoleRoute.jsx';
import { RootShell } from './RootShell.jsx';
import { RouteErrorBoundary } from './RouteErrorBoundary.jsx';

export const router = createBrowserRouter([
  {
    element: <RootShell />,
    errorElement: <RouteErrorBoundary />,
    children: [
      {
        element: <AppLayout showFooter background="white" />,
        errorElement: <RouteErrorBoundary />,
        children: [
          { path: PATHS.home, element: <CatalogPage /> },
          { path: '/courses/:slug', element: <CourseDetailsPage /> },
        ],
      },
      {
        path: PATHS.login,
        element: <LoginPage />,
        errorElement: <RouteErrorBoundary />,
      },
      {
        path: PATHS.register,
        element: <RegisterPage />,
        errorElement: <RouteErrorBoundary />,
      },
      {
        element: <ProtectedRoute />,
        errorElement: <RouteErrorBoundary />,
        children: [
          {
            path: '/learn/:courseId/lessons/:lessonId?',
            element: <PlayerPage />,
          },
          {
            path: '/learn/:courseId',
            element: <PlayerPage />,
          },
          {
            element: <AppLayout background="surface" />,
            children: [
              {
                element: <RoleRoute roles={[ROLES.STUDENT]} />,
                children: [
                  { path: PATHS.myLearning, element: <MyLearningPage /> },
                  { path: PATHS.myGrades, element: <GradesPage /> },
                  {
                    path: '/quizzes/:quizId/result/:attemptId',
                    element: <QuizResultPage />,
                  },
                ],
              },
              { path: '/quizzes/:quizId', element: <QuizPage /> },
              { path: '/assignments/:assignmentId', element: <AssignmentPage /> },
              {
                element: <RoleRoute roles={[ROLES.INSTRUCTOR]} />,
                children: [
                  {
                    path: PATHS.instructor,
                    element: <Navigate to={PATHS.instructorCourses} replace />,
                  },
                  {
                    path: PATHS.instructorCourses,
                    element: <MyCoursesPage />,
                  },
                  {
                    path: '/instructor/courses/:courseId',
                    element: <CourseWorkspaceLayout />,
                    children: [
                      { index: true, element: <ContentTab /> },
                      { path: 'quizzes', element: <QuizzesTab /> },
                      { path: 'assignments', element: <AssignmentsTab /> },
                      { path: 'students', element: <StudentsTab /> },
                    ],
                  },
                  {
                    path: '/instructor/quizzes/:quizId',
                    element: <QuizBuilderPage />,
                  },
                  {
                    path: '/instructor/assignments/:assignmentId/submissions',
                    element: <SubmissionsPage />,
                  },
                ],
              },
              {
                element: <RoleRoute roles={[ROLES.ADMIN]} />,
                children: [
                  { path: PATHS.admin, element: <AdminOverviewPage /> },
                  { path: PATHS.adminUsers, element: <AdminUsersPage /> },
                  { path: PATHS.adminCourses, element: <AdminCoursesPage /> },
                ],
              },
            ],
          },
        ],
      },
      {
        element: <AppLayout background="surface" />,
        children: [{ path: '*', element: <NotFoundPage /> }],
      },
    ],
  },
]);
