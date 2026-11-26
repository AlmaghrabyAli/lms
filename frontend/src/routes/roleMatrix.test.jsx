import { screen, waitFor } from '@testing-library/react';
import { Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { apiClient } from '../api/client.js';
import { Navbar } from '../components/layout/Navbar.jsx';
import { ROLES } from '../constants/roles.js';
import { CourseDetailsPage } from '../pages/public/CourseDetailsPage.jsx';
import { AssignmentPage } from '../pages/student/AssignmentPage.jsx';
import { PlayerPage } from '../pages/student/PlayerPage.jsx';
import { QuizPage } from '../pages/student/QuizPage.jsx';
import { makeAuthValue, renderWithProviders } from '../test/testUtils.jsx';

const SAMPLE_COURSE_DETAIL = {
  id: 10,
  title: 'Intro to Web',
  slug: 'intro-to-web',
  description: 'Learn HTML and CSS from scratch.',
  thumbnailUrl: null,
  level: 'Beginner',
  category: 'Web Development',
  instructorName: 'Prof. Ada',
  createdAt: '2026-11-01T10:00:00',
  updatedAt: '2026-11-10T10:00:00',
  moduleCount: 1,
  lessonCount: 1,
  totalDurationMinutes: 15,
  modules: [
    {
      id: 1,
      title: 'Module 1',
      orderIndex: 1,
      lessons: [{ id: 101, title: 'Lesson 1', type: 'Text', durationMinutes: 15, orderIndex: 1 }],
    },
  ],
};

describe('Role matrix UI parity (Visitor, Student, Instructor, Admin)', () => {
  const originalAdapter = apiClient.defaults.adapter;

  afterEach(() => {
    apiClient.defaults.adapter = originalAdapter;
  });

  it('shows exact navbar links per role', () => {
    const visitor = renderWithProviders(<Navbar />, { authValue: makeAuthValue({ user: null }) });
    expect(screen.getByRole('link', { name: 'Courses' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'My learning' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Log in' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Sign up' })).toBeInTheDocument();
    visitor.unmount();

    const student = renderWithProviders(<Navbar />, {
      authValue: makeAuthValue({
        user: { id: 1, fullName: 'Demo Student', email: 's@darsly.dev', role: ROLES.STUDENT },
      }),
    });
    expect(screen.getByRole('link', { name: 'Courses' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'My learning' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'My grades' })).toBeInTheDocument();
    student.unmount();

    const instructor = renderWithProviders(<Navbar />, {
      authValue: makeAuthValue({
        user: { id: 2, fullName: 'Demo Instructor', email: 'i@darsly.dev', role: ROLES.INSTRUCTOR },
      }),
    });
    expect(screen.getByRole('link', { name: 'Courses' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'My courses' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'My learning' })).not.toBeInTheDocument();
    instructor.unmount();

    renderWithProviders(<Navbar />, {
      authValue: makeAuthValue({
        user: { id: 3, fullName: 'Demo Admin', email: 'a@darsly.dev', role: ROLES.ADMIN },
      }),
    });
    expect(screen.getByRole('link', { name: 'Overview' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Users' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Courses' })).toBeInTheDocument();
  });

  it('shows role-appropriate enrollment CTAs on CourseDetailsPage', async () => {
    apiClient.defaults.adapter = async (config) => {
      if (config.url.startsWith('/courses/')) {
        return { status: 200, statusText: 'OK', headers: {}, config, data: SAMPLE_COURSE_DETAIL };
      }
      if (config.url === '/me/enrollments') {
        return {
          status: 200,
          statusText: 'OK',
          headers: {},
          config,
          data: [
            {
              id: 50,
              courseId: 10,
              title: 'Intro to Web',
              slug: 'intro-to-web',
              progressPercent: 40,
              isAvailable: true,
            },
          ],
        };
      }
      return { status: 200, statusText: 'OK', headers: {}, config, data: [] };
    };

    const visitor = renderWithProviders(
      <Routes>
        <Route path="/courses/:slug" element={<CourseDetailsPage />} />
      </Routes>,
      { initialEntries: ['/courses/intro-to-web'], authValue: makeAuthValue({ user: null }) },
    );
    expect(await screen.findAllByRole('link', { name: 'Sign up to enroll' })).not.toHaveLength(0);
    visitor.unmount();

    const enrolledStudent = renderWithProviders(
      <Routes>
        <Route path="/courses/:slug" element={<CourseDetailsPage />} />
      </Routes>,
      {
        initialEntries: ['/courses/intro-to-web'],
        authValue: makeAuthValue({
          user: { id: 1, fullName: 'Student', email: 's@darsly.dev', role: ROLES.STUDENT },
        }),
      },
    );
    expect(await screen.findAllByRole('link', { name: 'Continue learning' })).not.toHaveLength(0);
    enrolledStudent.unmount();

    renderWithProviders(
      <Routes>
        <Route path="/courses/:slug" element={<CourseDetailsPage />} />
      </Routes>,
      {
        initialEntries: ['/courses/intro-to-web'],
        authValue: makeAuthValue({
          user: { id: 2, fullName: 'Instructor', email: 'i@darsly.dev', role: ROLES.INSTRUCTOR },
        }),
      },
    );
    expect(await screen.findAllByText('Only students can enroll in courses.')).not.toHaveLength(0);
  });

  it('enforces read-only preview mode for Instructors/Admins on PlayerPage, QuizPage, and AssignmentPage', async () => {
    apiClient.defaults.adapter = async (config) => {
      if (config.url === '/courses/10/learn') {
        return {
          status: 200,
          statusText: 'OK',
          headers: {},
          config,
          data: {
            courseId: 10,
            title: 'Intro to Web',
            slug: 'intro-to-web',
            progressPercent: 0,
            completedLessons: 0,
            totalLessons: 1,
            modules: [
              {
                id: 1,
                title: 'Module 1',
                orderIndex: 1,
                lessons: [
                  {
                    id: 101,
                    title: 'Lesson 1',
                    type: 'Text',
                    durationMinutes: 10,
                    orderIndex: 1,
                    isCompleted: false,
                  },
                ],
              },
            ],
          },
        };
      }
      if (config.url === '/lessons/101') {
        return {
          status: 200,
          statusText: 'OK',
          headers: {},
          config,
          data: {
            id: 101,
            courseId: 10,
            moduleId: 1,
            title: 'Lesson 1',
            type: 'Text',
            content: 'Hello world',
            isCompleted: false,
            previousLessonId: null,
            nextLessonId: null,
          },
        };
      }
      if (config.url === '/quizzes/7') {
        return {
          status: 200,
          statusText: 'OK',
          headers: {},
          config,
          data: {
            id: 7,
            courseId: 10,
            title: 'Module 1 Quiz',
            description: 'Check knowledge',
            questionCount: 3,
            totalPoints: 5,
            passingScorePercent: 60,
            maxAttempts: 2,
            attemptsUsed: 0,
            attemptsLeft: 2,
            bestScorePercent: null,
            passed: false,
            inProgressAttemptId: null,
          },
        };
      }
      if (config.url === '/assignments/8') {
        return {
          status: 200,
          statusText: 'OK',
          headers: {},
          config,
          data: {
            id: 8,
            courseId: 10,
            title: 'Project 1',
            instructions: 'Submit a repo URL.',
            dueDate: null,
            maxScore: 100,
            status: 'NotSubmitted',
            mySubmission: null,
          },
        };
      }
      return { status: 200, statusText: 'OK', headers: {}, config, data: [] };
    };

    const adminAuth = makeAuthValue({
      user: { id: 3, fullName: 'Admin', email: 'a@darsly.dev', role: ROLES.ADMIN },
    });

    const p = renderWithProviders(
      <Routes>
        <Route path="/learn/:courseId/lessons/:lessonId" element={<PlayerPage />} />
      </Routes>,
      { initialEntries: ['/learn/10/lessons/101'], authValue: adminAuth },
    );
    expect(
      await screen.findByText(
        'Preview mode: only students can complete lessons, take quizzes and submit assignments.',
      ),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Mark as complete/i })).not.toBeInTheDocument();
    p.unmount();

    const q = renderWithProviders(
      <Routes>
        <Route path="/quizzes/:quizId" element={<QuizPage />} />
      </Routes>,
      { initialEntries: ['/quizzes/7'], authValue: adminAuth },
    );
    await waitFor(() =>
      expect(screen.getByRole('heading', { name: 'Module 1 Quiz' })).toBeInTheDocument(),
    );
    expect(screen.queryByRole('button', { name: 'Start quiz' })).not.toBeInTheDocument();
    q.unmount();

    renderWithProviders(
      <Routes>
        <Route path="/assignments/:assignmentId" element={<AssignmentPage />} />
      </Routes>,
      { initialEntries: ['/assignments/8'], authValue: adminAuth },
    );
    await waitFor(() =>
      expect(screen.getByRole('heading', { name: 'Project 1' })).toBeInTheDocument(),
    );
    expect(screen.queryByRole('button', { name: 'Submit assignment' })).not.toBeInTheDocument();
  });
});
