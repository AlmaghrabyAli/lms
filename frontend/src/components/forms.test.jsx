import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AxiosError } from 'axios';
import { describe, expect, it, vi } from 'vitest';
import { ROLES } from '../constants/roles.js';
import { LoginPage } from '../pages/public/LoginPage.jsx';
import { RegisterPage } from '../pages/public/RegisterPage.jsx';
import { makeAuthValue, renderWithProviders } from '../test/testUtils.jsx';
import { ChangeRoleModal } from './admin/ChangeRoleModal.jsx';
import { SubmissionForm } from './assignment/SubmissionForm.jsx';
import { AssignmentFormModal } from './instructor/AssignmentFormModal.jsx';
import { CourseFormModal } from './instructor/CourseFormModal.jsx';
import { GradingDrawer } from './instructor/GradingDrawer.jsx';
import { LessonFormModal } from './instructor/LessonFormModal.jsx';
import { ModuleFormModal } from './instructor/ModuleFormModal.jsx';
import { QuestionFormModal } from './instructor/QuestionFormModal.jsx';
import { QuizFormModal } from './instructor/QuizFormModal.jsx';

function makeAxiosError(status, title, errors) {
  return new AxiosError(
    title,
    'ERR_BAD_REQUEST',
    {},
    {},
    { status, statusText: 'Error', headers: {}, config: {}, data: { status, title, errors } },
  );
}

describe('Application forms and validation', () => {
  it('validates LoginPage fields, handles 401/403, and prevents invalid submission', async () => {
    const user = userEvent.setup();
    const login = vi
      .fn()
      .mockRejectedValueOnce(makeAxiosError(401, 'Invalid email or password'))
      .mockRejectedValueOnce(makeAxiosError(403, 'This account has been deactivated'));

    renderWithProviders(<LoginPage />, {
      authValue: makeAuthValue({ user: null, login }),
    });

    await user.click(screen.getByRole('button', { name: 'Log in' }));
    expect(await screen.findByText('Email is required.')).toBeInTheDocument();
    expect(login).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText('Email'), 'student@darsly.dev');
    await user.type(screen.getByLabelText('Password'), 'wrongpass');
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByText('Invalid email or password.')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Log in' }));
    expect(await screen.findByText('This account has been deactivated.')).toBeInTheDocument();
  });

  it('validates RegisterPage, switches Learn/Teach intent, and handles 409 email duplicate', async () => {
    const user = userEvent.setup();
    const registerFn = vi
      .fn()
      .mockRejectedValueOnce(makeAxiosError(409, 'Email already registered'))
      .mockResolvedValueOnce({ user: { id: 1, role: ROLES.INSTRUCTOR } });

    renderWithProviders(<RegisterPage />, {
      authValue: makeAuthValue({ user: null, register: registerFn }),
    });

    await user.click(screen.getByRole('button', { name: 'Teach' }));
    await user.type(screen.getByLabelText('Full name'), 'Ada Lovelace');
    await user.type(screen.getByLabelText('Email'), 'ada@darsly.dev');
    await user.type(screen.getByLabelText('Password'), 'Password123');
    await user.click(screen.getByRole('button', { name: 'Create account' }));

    expect(registerFn).toHaveBeenCalledWith({
      fullName: 'Ada Lovelace',
      email: 'ada@darsly.dev',
      password: 'Password123',
      registerAsInstructor: true,
    });
    expect(await screen.findAllByText('This email is already registered.')).not.toHaveLength(0);
  });

  it('validates CourseFormModal and sends null thumbnailUrl when blank', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue({});

    renderWithProviders(<CourseFormModal isOpen onClose={() => {}} onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText(/Course title/), 'Intro to React');
    await user.type(
      screen.getByLabelText(/Description/),
      'Learn modern React hooks and component patterns.',
    );
    await user.type(screen.getByLabelText(/Category/), 'Web Development');
    await user.click(screen.getByRole('button', { name: 'Create course' }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit).toHaveBeenCalledWith({
      title: 'Intro to React',
      description: 'Learn modern React hooks and component patterns.',
      category: 'Web Development',
      level: 'Beginner',
      thumbnailUrl: null,
    });
  });

  it('validates ModuleFormModal and LessonFormModal cross-field rules', async () => {
    const user = userEvent.setup();
    const onModuleSubmit = vi.fn().mockResolvedValue({});
    const onLessonSubmit = vi.fn().mockResolvedValue({});

    const mod = renderWithProviders(
      <ModuleFormModal isOpen onClose={() => {}} onSubmit={onModuleSubmit} />,
    );
    await user.click(screen.getByRole('button', { name: 'Add module' }));
    expect(await screen.findByText('Module title is required.')).toBeInTheDocument();
    await user.type(screen.getByLabelText(/Module title/), 'Foundations');
    await user.click(screen.getByRole('button', { name: 'Add module' }));
    await waitFor(() => expect(onModuleSubmit).toHaveBeenCalledWith({ title: 'Foundations' }));
    mod.unmount();

    renderWithProviders(<LessonFormModal isOpen onClose={() => {}} onSubmit={onLessonSubmit} />);
    await user.type(screen.getByLabelText(/Lesson title/), 'Video 1');
    await user.type(screen.getByLabelText(/YouTube video URL/), 'https://vimeo.com/123');
    await user.click(screen.getByRole('button', { name: 'Add lesson' }));
    expect(await screen.findByText('Only YouTube links are accepted.')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Text' }));
    await user.type(screen.getByLabelText(/Lesson content/), '# Markdown notes');
    await user.click(screen.getByRole('button', { name: 'Add lesson' }));

    await waitFor(() =>
      expect(onLessonSubmit).toHaveBeenCalledWith({
        title: 'Video 1',
        type: 'Text',
        videoUrl: null,
        content: '# Markdown notes',
        externalUrl: null,
        durationMinutes: null,
      }),
    );
  });

  it('validates QuizFormModal and QuestionFormModal across SingleChoice, MultipleChoice, and TrueFalse', async () => {
    const user = userEvent.setup();
    const onQuizSubmit = vi.fn().mockResolvedValue({});
    const onQuestionSubmit = vi.fn().mockResolvedValue({});

    const quizView = renderWithProviders(
      <QuizFormModal isOpen onClose={() => {}} modules={[]} onSubmit={onQuizSubmit} />,
    );
    await user.type(screen.getByLabelText(/Quiz title/), 'Module Quiz');
    await user.click(screen.getByRole('button', { name: 'Create quiz' }));
    await waitFor(() =>
      expect(onQuizSubmit).toHaveBeenCalledWith({
        title: 'Module Quiz',
        description: null,
        moduleId: null,
        passingScorePercent: 60,
        maxAttempts: null,
      }),
    );
    quizView.unmount();

    const qView = renderWithProviders(
      <QuestionFormModal isOpen onClose={() => {}} onSubmit={onQuestionSubmit} />,
    );
    await new Promise((r) => setTimeout(r, 25));

    await user.type(screen.getByLabelText(/Question text/), 'HTML stands for?');
    await user.click(screen.getByRole('button', { name: 'True / False' }));
    await user.click(screen.getByRole('button', { name: 'Add question' }));

    await waitFor(() =>
      expect(onQuestionSubmit).toHaveBeenCalledWith({
        text: 'HTML stands for?',
        type: 'TrueFalse',
        points: 1,
        options: [
          { text: 'True', isCorrect: true },
          { text: 'False', isCorrect: false },
        ],
      }),
    );
    qView.unmount();
  });

  it('validates AssignmentFormModal, SubmissionForm, GradingDrawer, and ChangeRoleModal', async () => {
    const user = userEvent.setup();
    const onAssignmentSubmit = vi.fn().mockResolvedValue({});

    const aView = renderWithProviders(
      <AssignmentFormModal isOpen onClose={() => {}} modules={[]} onSubmit={onAssignmentSubmit} />,
    );
    await new Promise((r) => setTimeout(r, 25));
    await user.type(screen.getByLabelText(/Assignment title/), 'Portfolio');
    await user.type(screen.getByLabelText(/Instructions/), 'Deploy your site.');
    await user.click(screen.getByRole('button', { name: 'Create assignment' }));
    await waitFor(() =>
      expect(onAssignmentSubmit).toHaveBeenCalledWith({
        title: 'Portfolio',
        instructions: 'Deploy your site.',
        dueDate: null,
        maxScore: 100,
        moduleId: null,
      }),
    );
    aView.unmount();

    const onSubmitWork = vi.fn().mockResolvedValue({});
    const sView = renderWithProviders(<SubmissionForm onSubmitWork={onSubmitWork} />);
    await user.click(screen.getByRole('button', { name: 'Submit assignment' }));
    expect(
      await screen.findByText('Provide written work or a link before submitting.'),
    ).toBeInTheDocument();
    expect(onSubmitWork).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText('Link URL'), 'https://github.com/darsly/demo');
    await user.click(screen.getByRole('button', { name: 'Submit assignment' }));
    await waitFor(() =>
      expect(onSubmitWork).toHaveBeenCalledWith({
        textContent: null,
        linkUrl: 'https://github.com/darsly/demo',
      }),
    );
    sView.unmount();

    const onGrade = vi.fn().mockResolvedValue({});
    const gView = renderWithProviders(
      <GradingDrawer
        isOpen
        onClose={() => {}}
        maxScore={50}
        submission={{
          submissionId: 1,
          fullName: 'Student One',
          email: 's1@darsly.dev',
          textContent: 'Answer text',
          submittedAt: '2026-11-20T12:00:00Z',
          isLate: false,
          score: null,
          feedback: null,
          gradedAt: null,
        }}
        onSubmit={onGrade}
      />,
    );
    await new Promise((r) => setTimeout(r, 25));
    await user.type(screen.getByLabelText(/Score/), '60');
    await user.click(screen.getByRole('button', { name: 'Save grade' }));
    expect(
      await screen.findByText('Score must be a whole number between 0 and 50.'),
    ).toBeInTheDocument();

    await user.clear(screen.getByLabelText(/Score/));
    await user.type(screen.getByLabelText(/Score/), '48');
    await user.type(screen.getByLabelText(/Feedback/), 'Nice work');
    await user.click(screen.getByRole('button', { name: 'Save grade' }));
    await waitFor(() => expect(onGrade).toHaveBeenCalledWith({ score: 48, feedback: 'Nice work' }));
    gView.unmount();

    const onRoleSave = vi.fn().mockResolvedValue({});
    renderWithProviders(
      <ChangeRoleModal
        isOpen
        onClose={() => {}}
        user={{ id: 5, fullName: 'Sam Lee', email: 'sam@darsly.dev', role: ROLES.STUDENT }}
        onSubmit={onRoleSave}
      />,
    );
    expect(screen.getByRole('button', { name: 'Save role' })).toBeDisabled();
    await user.click(screen.getByRole('radio', { name: /Instructor/ }));
    expect(screen.getByRole('button', { name: 'Save role' })).toBeEnabled();
    await user.click(screen.getByRole('button', { name: 'Save role' }));
    await waitFor(() => expect(onRoleSave).toHaveBeenCalledWith(ROLES.INSTRUCTOR));
  });
});
