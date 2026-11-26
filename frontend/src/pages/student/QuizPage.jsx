import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getErrorMessage, normalizeError } from '../../api/errors.js';
import { getCourseLearn } from '../../api/learning.api.js';
import {
  getMyQuizAttempts,
  getQuiz,
  startQuizAttempt,
  submitQuizAttempt,
} from '../../api/quizzes.api.js';
import { Container } from '../../components/layout/Container.jsx';
import { PageHeader } from '../../components/layout/PageHeader.jsx';
import { QuizIntro } from '../../components/quiz/QuizIntro.jsx';
import { QuizTaking } from '../../components/quiz/QuizTaking.jsx';
import { ErrorState } from '../../components/ui/ErrorState.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { ROLES } from '../../constants/roles.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { useToast } from '../../hooks/useToast.js';
import { PATHS } from '../../routes/paths.js';
import { roleHome } from '../../routes/roleHome.js';
import {
  clearAttemptDraft,
  readAttemptDraft,
  writeAttemptDraft,
} from '../../utils/attemptDraft.js';
import { queryKeys } from '../../utils/query-keys.js';
import { isPositiveIntParam } from '../../utils/validation.js';

export function QuizPage() {
  const { quizId } = useParams();
  return <QuizPageInner key={quizId} quizId={quizId} />;
}

function QuizPageInner({ quizId }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const toast = useToast();
  const { role } = useAuth();
  const isPreviewMode = role !== ROLES.STUDENT;
  const validQuizId = isPositiveIntParam(quizId);

  const [activeAttempt, setActiveAttempt] = useState(null);
  const [selections, setSelections] = useState({});
  const [startError, setStartError] = useState(null);
  const [submitError, setSubmitError] = useState(null);

  const quizQuery = useQuery({
    queryKey: queryKeys.quiz(quizId),
    queryFn: () => getQuiz(quizId),
    enabled: validQuizId,
  });

  const quiz = quizQuery.data;
  useDocumentTitle(quiz?.title || 'Quiz');

  const courseQuery = useQuery({
    queryKey: queryKeys.learn(quiz?.courseId),
    queryFn: () => getCourseLearn(quiz.courseId),
    enabled: Boolean(quiz?.courseId),
  });

  const attemptsQuery = useQuery({
    queryKey: queryKeys.myAttempts(quizId),
    queryFn: () => getMyQuizAttempts(quizId),
    enabled: validQuizId && role === ROLES.STUDENT && quizQuery.isSuccess,
  });

  const startMutation = useMutation({
    mutationFn: () => startQuizAttempt(quizId),
    onSuccess: (attempt) => {
      setStartError(null);
      setActiveAttempt(attempt);
      setSelections(readAttemptDraft(attempt.attemptId));
    },
    onError: (err) => {
      setStartError(getErrorMessage(err));
    },
  });

  const submitMutation = useMutation({
    mutationFn: () => {
      const answers = (activeAttempt?.questions || []).map((q) => ({
        questionId: q.id,
        selectedOptionIds: selections[q.id] || [],
      }));
      return submitQuizAttempt(activeAttempt.attemptId, { answers });
    },
    onSuccess: (result) => {
      clearAttemptDraft(activeAttempt.attemptId);
      queryClient.setQueryData(queryKeys.attempt(result.attemptId), result);
      queryClient.invalidateQueries({ queryKey: queryKeys.quiz(quizId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.myAttempts(quizId) });
      if (quiz?.courseId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.quizzes(quiz.courseId),
        });
      }
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
      queryClient.invalidateQueries({ queryKey: queryKeys.grades });
      toast.success('Quiz submitted', `You scored ${result.scorePercent}%.`);
      navigate(PATHS.quizResult(quizId, result.attemptId), {
        replace: true,
      });
    },
    onError: (err) => {
      const msg = getErrorMessage(err);
      setSubmitError(msg);
      toast.error('Could not submit quiz', msg);
    },
  });

  function handleSelectOption(question, optionId) {
    setSelections((prev) => {
      const current = prev[question.id] || [];
      let nextIds;
      if (question.type === 'MultipleChoice') {
        nextIds = current.includes(optionId)
          ? current.filter((id) => id !== optionId)
          : [...current, optionId];
      } else {
        nextIds = [optionId];
      }
      const next = { ...prev, [question.id]: nextIds };
      if (activeAttempt?.attemptId) {
        writeAttemptDraft(activeAttempt.attemptId, next);
      }
      return next;
    });
  }

  if (!validQuizId) {
    return (
      <div className="py-12">
        <Container className="max-w-[760px]">
          <ErrorState
            title="Invalid quiz link"
            description="The quiz ID in this URL is not valid."
            secondaryLabel="Back to home"
            onSecondary={() => navigate(roleHome(role))}
          />
        </Container>
      </div>
    );
  }

  if (quizQuery.isLoading) {
    return (
      <div className="py-8">
        <Container className="max-w-[760px] space-y-6">
          <Skeleton className="h-5 w-48" />
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-64 w-full rounded-card" />
        </Container>
      </div>
    );
  }

  if (quizQuery.isError) {
    const normalized = normalizeError(quizQuery.error);
    const is403 = normalized.status === 403;
    const is404 = normalized.status === 404;

    return (
      <div className="py-12">
        <Container className="max-w-[760px]">
          <ErrorState
            title={
              is403
                ? normalized.title ||
                  (isPreviewMode ? 'Access denied' : 'You are not enrolled in this course')
                : is404
                  ? 'Quiz not found'
                  : 'Could not load quiz'
            }
            description={getErrorMessage(quizQuery.error)}
            onRetry={is403 || is404 ? undefined : () => quizQuery.refetch()}
            secondaryLabel="Back to home"
            onSecondary={() => navigate(roleHome(role))}
          />
        </Container>
      </div>
    );
  }

  const courseTitle = courseQuery.data?.title || 'Course';

  return (
    <div className="py-8">
      <Container className="max-w-[760px]">
        <PageHeader
          breadcrumbs={[
            { label: courseTitle, to: PATHS.learn(quiz.courseId) },
            { label: quiz.title },
          ]}
          title={quiz.title}
          className="mb-6"
        />

        {activeAttempt ? (
          <QuizTaking
            attempt={activeAttempt}
            selections={selections}
            onSelectOption={handleSelectOption}
            onSubmit={() => submitMutation.mutateAsync()}
            isSubmitting={submitMutation.isPending}
            submitError={submitError}
          />
        ) : (
          <QuizIntro
            quiz={quiz}
            attemptsData={attemptsQuery.data}
            attemptsError={attemptsQuery.isError}
            onRetryAttempts={() => attemptsQuery.refetch()}
            isPreviewMode={isPreviewMode}
            isStarting={startMutation.isPending}
            startError={startError}
            onStart={() => startMutation.mutate()}
          />
        )}
      </Container>
    </div>
  );
}
