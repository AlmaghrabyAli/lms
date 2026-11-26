import { useState } from 'react';
import { Link, useNavigate, useOutletContext, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { BarChart2, Globe, GlobeLock, Lock, Pencil, Plus, Trash2 } from 'lucide-react';
import { getErrorMessage } from '../../api/errors.js';
import {
  createQuiz,
  deleteQuiz,
  getCourseQuizzes,
  publishQuiz,
  unpublishQuiz,
} from '../../api/instructor.api.js';
import { QuizFormModal } from '../../components/instructor/QuizFormModal.jsx';
import { ActionMenu } from '../../components/ui/ActionMenu.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { ErrorState } from '../../components/ui/ErrorState.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { useToast } from '../../hooks/useToast.js';
import { PATHS } from '../../routes/paths.js';
import { pluralize } from '../../utils/format.js';
import { queryKeys } from '../../utils/query-keys.js';

export function QuizzesTab() {
  const { courseId } = useParams();
  const { course } = useOutletContext();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const toast = useToast();

  const [createOpen, setCreateOpen] = useState(false);
  const [confirmState, setConfirmState] = useState({
    open: false,
    mode: null,
    quiz: null,
  });

  const quizzesQuery = useQuery({
    queryKey: queryKeys.instructorQuizzes(courseId),
    queryFn: () => getCourseQuizzes(courseId),
  });

  function invalidateQuizzes(quizId) {
    queryClient.invalidateQueries({ queryKey: queryKeys.instructorQuizzes(courseId) });
    if (quizId) {
      queryClient.invalidateQueries({ queryKey: queryKeys.instructorQuiz(quizId) });
    }
    queryClient.invalidateQueries({ queryKey: ['quizzes'] });
  }

  const createMut = useMutation({
    mutationFn: (payload) => createQuiz(courseId, payload),
    onSuccess: (created) => {
      invalidateQuizzes(created.id);
      setCreateOpen(false);
      toast.success('Quiz created', 'Add questions before publishing.');
      navigate(PATHS.instructorQuiz(created.id));
    },
  });

  const publishMut = useMutation({
    mutationFn: (quizId) => publishQuiz(quizId),
    onSuccess: (updated) => {
      invalidateQuizzes(updated.id);
      toast.success('Quiz published', `"${updated.title}" is now visible to students.`);
    },
    onError: (err) => {
      toast.error('Cannot publish quiz', getErrorMessage(err));
    },
  });

  const unpublishMut = useMutation({
    mutationFn: (quizId) => unpublishQuiz(quizId),
    onSuccess: (updated) => {
      invalidateQuizzes(updated.id);
      setConfirmState({ open: false, mode: null, quiz: null });
      toast.info('Quiz unpublished', `"${updated.title}" moved back to draft.`);
    },
    onError: (err) => {
      setConfirmState({ open: false, mode: null, quiz: null });
      toast.error('Cannot unpublish quiz', getErrorMessage(err));
    },
  });

  const deleteMut = useMutation({
    mutationFn: (quizId) => deleteQuiz(quizId),
    onSuccess: () => {
      invalidateQuizzes();
      setConfirmState({ open: false, mode: null, quiz: null });
      toast.success('Quiz deleted');
    },
    onError: (err) => {
      setConfirmState({ open: false, mode: null, quiz: null });
      toast.error('Cannot delete quiz', getErrorMessage(err));
    },
  });

  if (quizzesQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-28 w-full" />
      </div>
    );
  }

  if (quizzesQuery.isError) {
    return (
      <ErrorState
        title="Could not load quizzes"
        description={getErrorMessage(quizzesQuery.error)}
        onRetry={() => quizzesQuery.refetch()}
      />
    );
  }

  const quizzes = quizzesQuery.data || [];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-h2 font-semibold text-ink">Quizzes</h2>
          <p className="text-small text-muted mt-0.5">
            Create assessments, manage questions, and review student scores.
          </p>
        </div>
        <Button icon={Plus} onClick={() => setCreateOpen(true)}>
          New quiz
        </Button>
      </div>

      {quizzes.length === 0 ? (
        <EmptyState
          title="No quizzes yet"
          description="Create your first quiz to check student understanding across this course."
          actionLabel="New quiz"
          onAction={() => setCreateOpen(true)}
        />
      ) : (
        <div className="space-y-3">
          {quizzes.map((quiz) => (
            <Card
              key={quiz.id}
              className="flex flex-col md:flex-row md:items-center md:justify-between gap-4"
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    to={PATHS.instructorQuiz(quiz.id)}
                    className="text-h3 font-semibold text-ink hover:text-primary transition-colors truncate"
                  >
                    {quiz.title}
                  </Link>
                  <Badge variant={quiz.isPublished ? 'success' : 'neutral'}>
                    {quiz.isPublished ? 'Published' : 'Draft'}
                  </Badge>
                  {quiz.isLocked && (
                    <Badge variant="warning" icon={Lock}>
                      Locked
                    </Badge>
                  )}
                </div>

                <p className="text-caption text-muted">{quiz.moduleTitle || 'Course-level'}</p>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-small text-muted tabular-nums pt-1">
                  <span>{pluralize(quiz.questionCount, 'question')}</span>
                  <span>{pluralize(quiz.totalPoints, 'pt', 'pts')}</span>
                  <span>Pass {quiz.passingScorePercent}%</span>
                  <span>
                    {quiz.maxAttempts
                      ? `${pluralize(quiz.maxAttempts, 'attempt')} max`
                      : 'Unlimited attempts'}
                  </span>
                  <span>{pluralize(quiz.attemptCount, 'attempt')} taken</span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 flex-wrap">
                <Button
                  as={Link}
                  to={PATHS.instructorQuiz(quiz.id)}
                  variant="secondary"
                  size="sm"
                  icon={Pencil}
                >
                  Edit
                </Button>
                <Button
                  as={Link}
                  to={PATHS.instructorQuizResults(quiz.id)}
                  variant="ghost"
                  size="sm"
                  icon={BarChart2}
                >
                  Results
                </Button>
                <ActionMenu
                  ariaLabel={`Actions for ${quiz.title}`}
                  items={[
                    quiz.isPublished
                      ? {
                          id: 'unpublish',
                          label: 'Unpublish',
                          icon: GlobeLock,
                          onClick: () => setConfirmState({ open: true, mode: 'unpublish', quiz }),
                        }
                      : {
                          id: 'publish',
                          label: 'Publish',
                          icon: Globe,
                          onClick: () => publishMut.mutate(quiz.id),
                        },
                    {
                      id: 'delete',
                      label: 'Delete',
                      icon: Trash2,
                      destructive: true,
                      dividerBefore: true,
                      disabled: quiz.isLocked,
                      onClick: () => setConfirmState({ open: true, mode: 'delete', quiz }),
                    },
                  ]}
                />
              </div>
            </Card>
          ))}
        </div>
      )}

      <QuizFormModal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        modules={course.modules || []}
        loading={createMut.isPending}
        onSubmit={(payload) => createMut.mutateAsync(payload)}
      />

      <ConfirmDialog
        isOpen={confirmState.open}
        onClose={() => setConfirmState({ open: false, mode: null, quiz: null })}
        onConfirm={() => {
          if (!confirmState.quiz) return;
          if (confirmState.mode === 'unpublish') {
            unpublishMut.mutate(confirmState.quiz.id);
          } else if (confirmState.mode === 'delete') {
            deleteMut.mutate(confirmState.quiz.id);
          }
        }}
        title={
          confirmState.mode === 'delete'
            ? `Delete "${confirmState.quiz?.title}"?`
            : `Unpublish "${confirmState.quiz?.title}"?`
        }
        description={
          confirmState.mode === 'delete'
            ? 'This quiz and all of its questions will be permanently deleted.'
            : 'Students will no longer see or start new attempts for this quiz while it is a draft.'
        }
        confirmLabel={confirmState.mode === 'delete' ? 'Delete quiz' : 'Unpublish'}
        variant={confirmState.mode === 'delete' ? 'trash' : 'info'}
        destructive={confirmState.mode === 'delete'}
        loading={unpublishMut.isPending || deleteMut.isPending}
      />
    </div>
  );
}
