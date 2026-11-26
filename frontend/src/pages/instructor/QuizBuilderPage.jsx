import { useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Globe, GlobeLock, Lock, Plus, Settings } from 'lucide-react';
import { getErrorMessage, normalizeError } from '../../api/errors.js';
import {
  createQuestion,
  deleteQuestion,
  getInstructorCourse,
  getQuizDetail,
  getQuizResults,
  publishQuiz,
  unpublishQuiz,
  updateQuestion,
  updateQuiz,
} from '../../api/instructor.api.js';
import { QuestionCardAdmin } from '../../components/instructor/QuestionCardAdmin.jsx';
import { QuestionFormModal } from '../../components/instructor/QuestionFormModal.jsx';
import { QuizFormModal } from '../../components/instructor/QuizFormModal.jsx';
import { Container } from '../../components/layout/Container.jsx';
import { PageHeader } from '../../components/layout/PageHeader.jsx';
import { Avatar } from '../../components/ui/Avatar.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { ErrorState } from '../../components/ui/ErrorState.jsx';
import { InlineAlert } from '../../components/ui/InlineAlert.jsx';
import { SegmentedControl } from '../../components/ui/SegmentedControl.jsx';
import { Skeleton, TableSkeleton } from '../../components/ui/Skeleton.jsx';
import { Table } from '../../components/ui/Table.jsx';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { useToast } from '../../hooks/useToast.js';
import { PATHS } from '../../routes/paths.js';
import { formatDateTime } from '../../utils/dates.js';
import { pluralize } from '../../utils/format.js';
import { queryKeys } from '../../utils/query-keys.js';
import { isPositiveIntParam } from '../../utils/validation.js';

export function QuizBuilderPage() {
  const { quizId } = useParams();
  const validQuizId = isPositiveIntParam(quizId);
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const toast = useToast();

  const viewMode = searchParams.get('tab') === 'results' ? 'results' : 'questions';
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [questionModal, setQuestionModal] = useState({ open: false, question: null });
  const [confirmState, setConfirmState] = useState({
    open: false,
    mode: null,
    question: null,
  });

  const quizQuery = useQuery({
    queryKey: queryKeys.instructorQuiz(quizId),
    queryFn: () => getQuizDetail(quizId),
    enabled: validQuizId,
  });

  const quiz = quizQuery.data;

  const courseQuery = useQuery({
    queryKey: queryKeys.instructorCourse(quiz?.courseId),
    queryFn: () => getInstructorCourse(quiz.courseId),
    enabled: Boolean(quiz?.courseId),
  });

  const resultsQuery = useQuery({
    queryKey: queryKeys.instructorQuizResults(quizId),
    queryFn: () => getQuizResults(quizId),
    enabled: validQuizId && Boolean(quiz) && viewMode === 'results',
  });

  useDocumentTitle(quiz ? `${quiz.title} · Quiz builder` : 'Quiz builder');

  function handleViewChange(nextView) {
    if (nextView === 'results') {
      setSearchParams({ tab: 'results' }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  }

  function invalidateQuiz() {
    queryClient.invalidateQueries({ queryKey: queryKeys.instructorQuiz(quizId) });
    if (quiz?.courseId) {
      queryClient.invalidateQueries({
        queryKey: queryKeys.instructorQuizzes(quiz.courseId),
      });
    }
    queryClient.invalidateQueries({ queryKey: ['quizzes'] });
  }

  const updateSettingsMut = useMutation({
    mutationFn: (payload) => updateQuiz(quizId, payload),
    onSuccess: () => {
      invalidateQuiz();
      setSettingsOpen(false);
      toast.success('Quiz settings updated');
    },
  });

  const publishMut = useMutation({
    mutationFn: () => publishQuiz(quizId),
    onSuccess: () => {
      invalidateQuiz();
      toast.success('Quiz published', 'Students can now take this quiz.');
    },
    onError: (err) => {
      toast.error('Cannot publish quiz', getErrorMessage(err));
    },
  });

  const unpublishMut = useMutation({
    mutationFn: () => unpublishQuiz(quizId),
    onSuccess: () => {
      invalidateQuiz();
      setConfirmState({ open: false, mode: null, question: null });
      toast.info('Quiz unpublished', 'Moved back to draft.');
    },
    onError: (err) => {
      setConfirmState({ open: false, mode: null, question: null });
      toast.error('Cannot unpublish quiz', getErrorMessage(err));
    },
  });

  const createQuestionMut = useMutation({
    mutationFn: (payload) => createQuestion(quizId, payload),
    onSuccess: () => {
      invalidateQuiz();
      setQuestionModal({ open: false, question: null });
      toast.success('Question added');
    },
  });

  const updateQuestionMut = useMutation({
    mutationFn: ({ id, payload }) => updateQuestion(id, payload),
    onSuccess: () => {
      invalidateQuiz();
      setQuestionModal({ open: false, question: null });
      toast.success('Question updated');
    },
  });

  const deleteQuestionMut = useMutation({
    mutationFn: (questionId) => deleteQuestion(questionId),
    onSuccess: () => {
      invalidateQuiz();
      setConfirmState({ open: false, mode: null, question: null });
      toast.success('Question deleted');
    },
    onError: (err) => {
      setConfirmState({ open: false, mode: null, question: null });
      toast.error('Cannot delete question', getErrorMessage(err));
    },
  });

  if (!validQuizId) {
    return (
      <Container className="py-8">
        <ErrorState
          title="Invalid quiz URL"
          description="The requested quiz ID is not valid."
          secondaryLabel="Back to My courses"
          onSecondary={() => navigate(PATHS.instructorCourses)}
        />
      </Container>
    );
  }

  if (quizQuery.isLoading) {
    return (
      <Container className="py-8 space-y-6">
        <Skeleton className="h-5 w-64" />
        <Skeleton className="h-10 w-80 max-w-full" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-56 w-full" />
      </Container>
    );
  }

  if (quizQuery.isError || !quiz) {
    const errStatus = normalizeError(quizQuery.error).status;
    const isMissing = !quizQuery.error || errStatus === 404 || errStatus === 403;
    return (
      <Container className="py-8">
        <ErrorState
          title={
            errStatus === 403
              ? 'Access denied'
              : isMissing
                ? 'Quiz not found'
                : 'Could not load quiz'
          }
          description={
            quizQuery.error
              ? getErrorMessage(quizQuery.error)
              : 'This quiz does not exist or belongs to another instructor.'
          }
          onRetry={isMissing ? undefined : () => quizQuery.refetch()}
          secondaryLabel="Back to My courses"
          onSecondary={() => navigate(PATHS.instructorCourses)}
        />
      </Container>
    );
  }

  const course = courseQuery.data;
  const questions = quiz.questions || [];
  const results = resultsQuery.data || [];

  const resultsColumns = [
    {
      key: 'fullName',
      header: 'Student',
      render: (row) => (
        <div className="flex items-center gap-3 min-w-0">
          <Avatar name={row.fullName} size={32} />
          <div className="min-w-0">
            <p className="font-semibold text-ink truncate">{row.fullName}</p>
            <p className="text-caption text-muted truncate">{row.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'attemptsCount',
      header: 'Attempts',
      align: 'right',
    },
    {
      key: 'bestScorePercent',
      header: 'Best score',
      align: 'right',
      render: (row) => <span className="font-semibold">{row.bestScorePercent}%</span>,
    },
    {
      key: 'passed',
      header: 'Result',
      render: (row) => (
        <Badge variant={row.passed ? 'success' : 'danger'}>
          {row.passed ? 'Passed' : 'Failed'}
        </Badge>
      ),
    },
    {
      key: 'lastSubmittedAt',
      header: 'Last attempt',
      render: (row) => (
        <span className="text-muted whitespace-nowrap">
          {row.lastSubmittedAt ? formatDateTime(row.lastSubmittedAt) : '—'}
        </span>
      ),
    },
  ];

  return (
    <Container className="py-8">
      <PageHeader
        breadcrumbs={[
          { label: 'My courses', to: PATHS.instructorCourses },
          {
            label: course?.title || 'Course',
            to: PATHS.instructorCourse(quiz.courseId),
          },
          {
            label: 'Quizzes',
            to: PATHS.instructorCourseQuizzes(quiz.courseId),
          },
          { label: quiz.title },
        ]}
        title={quiz.title}
        badge={
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={quiz.isPublished ? 'success' : 'neutral'}>
              {quiz.isPublished ? 'Published' : 'Draft'}
            </Badge>
            {quiz.isLocked && (
              <Badge variant="warning" icon={Lock}>
                Locked
              </Badge>
            )}
          </div>
        }
        subtitle={quiz.description || undefined}
        actions={
          <>
            <Button
              variant="secondary"
              icon={Settings}
              disabled={quiz.isLocked}
              title={
                quiz.isLocked
                  ? 'Settings are locked after students attempt this quiz'
                  : 'Edit quiz settings'
              }
              onClick={() => setSettingsOpen(true)}
            >
              Edit settings
            </Button>
            {quiz.isPublished ? (
              <Button
                variant="secondary"
                icon={GlobeLock}
                onClick={() => setConfirmState({ open: true, mode: 'unpublish', question: null })}
              >
                Unpublish
              </Button>
            ) : (
              <Button
                variant="primary"
                icon={Globe}
                loading={publishMut.isPending}
                onClick={() => publishMut.mutate()}
              >
                Publish quiz
              </Button>
            )}
          </>
        }
      />

      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <SegmentedControl
            value={viewMode}
            onChange={handleViewChange}
            ariaLabel="Quiz workspace view"
            options={[
              { value: 'questions', label: 'Questions' },
              { value: 'results', label: 'Results' },
            ]}
          />
        </div>

        {quiz.isLocked && (
          <InlineAlert variant="warning" title="Quiz is locked">
            Students have already attempted this quiz ({pluralize(quiz.attemptCount, 'attempt')}).
            Questions and settings can no longer be edited, though you can still publish or
            unpublish it.
          </InlineAlert>
        )}

        <Card className="grid grid-cols-2 sm:grid-cols-4 gap-4 tabular-nums">
          <div>
            <p className="text-caption text-muted">Questions</p>
            <p className="text-h3 font-semibold text-ink mt-0.5">{questions.length}</p>
          </div>
          <div>
            <p className="text-caption text-muted">Total points</p>
            <p className="text-h3 font-semibold text-ink mt-0.5">{quiz.totalPoints}</p>
          </div>
          <div>
            <p className="text-caption text-muted">Pass mark</p>
            <p className="text-h3 font-semibold text-ink mt-0.5">{quiz.passingScorePercent}%</p>
          </div>
          <div>
            <p className="text-caption text-muted">Max attempts</p>
            <p className="text-h3 font-semibold text-ink mt-0.5">
              {quiz.maxAttempts ?? 'Unlimited'}
            </p>
          </div>
        </Card>

        {viewMode === 'questions' ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-h2 font-semibold text-ink">Questions</h2>
              <Button
                icon={Plus}
                disabled={quiz.isLocked}
                onClick={() => setQuestionModal({ open: true, question: null })}
              >
                Add question
              </Button>
            </div>

            {questions.length === 0 ? (
              <EmptyState
                title="No questions yet"
                description="Add at least one question with answer choices before publishing this quiz."
                actionLabel={quiz.isLocked ? undefined : 'Add first question'}
                onAction={
                  quiz.isLocked ? undefined : () => setQuestionModal({ open: true, question: null })
                }
              />
            ) : (
              <div className="space-y-4">
                {questions.map((q, idx) => (
                  <QuestionCardAdmin
                    key={q.id}
                    question={q}
                    index={idx}
                    isLocked={quiz.isLocked}
                    onEdit={(question) => setQuestionModal({ open: true, question })}
                    onDelete={(question) =>
                      setConfirmState({ open: true, mode: 'delete-question', question })
                    }
                  />
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <h2 className="text-h2 font-semibold text-ink">Student results</h2>

            {resultsQuery.isLoading ? (
              <TableSkeleton rows={5} />
            ) : resultsQuery.isError ? (
              <ErrorState
                title="Could not load results"
                description={getErrorMessage(resultsQuery.error)}
                onRetry={() => resultsQuery.refetch()}
              />
            ) : results.length === 0 ? (
              <EmptyState
                title="No attempts submitted yet"
                description="Once students submit attempts for this quiz, their best scores and pass status will appear here."
              />
            ) : (
              <Table columns={resultsColumns} data={results} keyField="userId" />
            )}
          </div>
        )}
      </div>

      <QuizFormModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        modules={course?.modules || []}
        initialQuiz={quiz}
        loading={updateSettingsMut.isPending}
        onSubmit={(payload) => updateSettingsMut.mutateAsync(payload)}
      />

      <QuestionFormModal
        isOpen={questionModal.open}
        onClose={() => setQuestionModal({ open: false, question: null })}
        initialQuestion={questionModal.question}
        loading={createQuestionMut.isPending || updateQuestionMut.isPending}
        onSubmit={(payload) => {
          if (questionModal.question) {
            return updateQuestionMut.mutateAsync({
              id: questionModal.question.id,
              payload,
            });
          }
          return createQuestionMut.mutateAsync(payload);
        }}
      />

      <ConfirmDialog
        isOpen={confirmState.open}
        onClose={() => setConfirmState({ open: false, mode: null, question: null })}
        onConfirm={() => {
          if (confirmState.mode === 'unpublish') {
            unpublishMut.mutate();
          } else if (confirmState.mode === 'delete-question' && confirmState.question) {
            deleteQuestionMut.mutate(confirmState.question.id);
          }
        }}
        title={
          confirmState.mode === 'unpublish' ? `Unpublish "${quiz.title}"?` : 'Delete this question?'
        }
        description={
          confirmState.mode === 'unpublish'
            ? 'Students will no longer see this quiz until you publish it again.'
            : 'This permanently removes the question and its answer options.'
        }
        confirmLabel={confirmState.mode === 'unpublish' ? 'Unpublish' : 'Delete question'}
        variant={confirmState.mode === 'delete-question' ? 'trash' : 'info'}
        destructive={confirmState.mode === 'delete-question'}
        loading={unpublishMut.isPending || deleteQuestionMut.isPending}
      />
    </Container>
  );
}
