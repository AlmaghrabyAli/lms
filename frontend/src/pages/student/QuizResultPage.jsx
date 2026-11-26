import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getErrorMessage, normalizeError } from '../../api/errors.js';
import { getCourseLearn } from '../../api/learning.api.js';
import { getAttemptResult, getQuiz } from '../../api/quizzes.api.js';
import { Container } from '../../components/layout/Container.jsx';
import { PageHeader } from '../../components/layout/PageHeader.jsx';
import { QuestionReview } from '../../components/quiz/QuestionReview.jsx';
import { ScoreSummary } from '../../components/quiz/ScoreSummary.jsx';
import { ErrorState } from '../../components/ui/ErrorState.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { useToast } from '../../hooks/useToast.js';
import { PATHS } from '../../routes/paths.js';
import { queryKeys } from '../../utils/query-keys.js';
import { isPositiveIntParam } from '../../utils/validation.js';

export function QuizResultPage() {
  const { quizId, attemptId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const validQuizId = isPositiveIntParam(quizId);
  const validAttemptId = isPositiveIntParam(attemptId);
  const paramsValid = validQuizId && validAttemptId;

  const attemptQuery = useQuery({
    queryKey: queryKeys.attempt(attemptId),
    queryFn: () => getAttemptResult(attemptId),
    enabled: paramsValid,
  });

  const result = attemptQuery.data;
  useDocumentTitle(result?.quizTitle ? `${result.quizTitle} result` : 'Quiz result');

  const quizQuery = useQuery({
    queryKey: queryKeys.quiz(quizId),
    queryFn: () => getQuiz(quizId),
    enabled: paramsValid,
  });

  const courseQuery = useQuery({
    queryKey: queryKeys.learn(result?.courseId),
    queryFn: () => getCourseLearn(result.courseId),
    enabled: Boolean(result?.courseId),
  });

  useEffect(() => {
    if (attemptQuery.isError) {
      const normalized = normalizeError(attemptQuery.error);
      if (normalized.status === 409 && normalized.title === 'Attempt not submitted yet') {
        toast.info('Attempt in progress', 'Submit your attempt to view results.');
        navigate(PATHS.quiz(quizId), { replace: true });
      }
    }
  }, [attemptQuery.isError, attemptQuery.error, navigate, quizId, toast]);

  if (!paramsValid) {
    return (
      <div className="py-12">
        <Container className="max-w-[760px]">
          <ErrorState
            title="Invalid quiz result link"
            description="The quiz or attempt ID in this URL is not valid."
            secondaryLabel="Back to my learning"
            onSecondary={() => navigate(PATHS.myLearning)}
          />
        </Container>
      </div>
    );
  }

  if (attemptQuery.isLoading) {
    return (
      <div className="py-8">
        <Container className="max-w-[760px] space-y-6">
          <Skeleton className="h-5 w-48" />
          <Skeleton className="h-72 w-full rounded-card" />
          <Skeleton className="h-44 w-full rounded-card" />
        </Container>
      </div>
    );
  }

  if (attemptQuery.isError) {
    const normalized = normalizeError(attemptQuery.error);
    return (
      <div className="py-12">
        <Container className="max-w-[760px]">
          <ErrorState
            title={normalized.status === 404 ? 'Attempt not found' : 'Could not load quiz result'}
            description={getErrorMessage(attemptQuery.error)}
            onRetry={normalized.status === 404 ? undefined : () => attemptQuery.refetch()}
            secondaryLabel="Back to quiz"
            onSecondary={() => navigate(PATHS.quiz(quizId))}
          />
        </Container>
      </div>
    );
  }

  const courseTitle = courseQuery.data?.title || 'Course';
  const quizMeta = quizQuery.data;
  const canRetake = !quizMeta || quizMeta.attemptsLeft === null || quizMeta.attemptsLeft > 0;

  return (
    <div className="py-8">
      <Container className="max-w-[760px] space-y-8">
        <PageHeader
          breadcrumbs={[
            { label: courseTitle, to: PATHS.learn(result.courseId) },
            { label: result.quizTitle, to: PATHS.quiz(quizId) },
            { label: 'Result' },
          ]}
          title="Quiz results"
          className="mb-0"
        />

        <ScoreSummary result={result} canRetake={canRetake} />
        <QuestionReview questions={result.questions} />
      </Container>
    </div>
  );
}
