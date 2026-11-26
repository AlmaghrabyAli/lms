import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, BookOpen, CheckCircle2, Layers } from 'lucide-react';
import { getCourseAssignments } from '../../api/assignments.api.js';
import { getErrorMessage, normalizeError } from '../../api/errors.js';
import {
  completeLesson,
  getCourseLearn,
  getLesson,
  uncompleteLesson,
} from '../../api/learning.api.js';
import { getCourseQuizzes } from '../../api/quizzes.api.js';
import { Container } from '../../components/layout/Container.jsx';
import { PlayerLayout } from '../../components/layout/PlayerLayout.jsx';
import { LessonActions } from '../../components/learning/LessonActions.jsx';
import { LessonView } from '../../components/learning/LessonView.jsx';
import { PlayerSidebar } from '../../components/learning/PlayerSidebar.jsx';
import { Avatar } from '../../components/ui/Avatar.jsx';
import { Drawer } from '../../components/ui/Drawer.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { ErrorState } from '../../components/ui/ErrorState.jsx';
import { InlineAlert } from '../../components/ui/InlineAlert.jsx';
import { Logo } from '../../components/ui/Logo.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { ROLES } from '../../constants/roles.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { useToast } from '../../hooks/useToast.js';
import { PATHS } from '../../routes/paths.js';
import { roleHome } from '../../routes/roleHome.js';
import { findFirstIncompleteLessonId } from '../../utils/progress.js';
import { queryKeys } from '../../utils/query-keys.js';
import { isPositiveIntParam } from '../../utils/validation.js';

export function PlayerPage() {
  const { courseId, lessonId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const toast = useToast();
  const { user, role } = useAuth();
  const isPreviewMode = role !== ROLES.STUDENT;
  const validCourseId = isPositiveIntParam(courseId);
  const validLessonId = !lessonId || isPositiveIntParam(lessonId);
  const paramsValid = validCourseId && validLessonId;

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [completedCourseId, setCompletedCourseId] = useState(null);
  const courseCompletedBanner = completedCourseId === String(courseId);
  const headingRef = useRef(null);

  const outlineQuery = useQuery({
    queryKey: queryKeys.learn(courseId),
    queryFn: () => getCourseLearn(courseId),
    enabled: paramsValid,
  });

  const quizzesQuery = useQuery({
    queryKey: queryKeys.quizzes(courseId),
    queryFn: () => getCourseQuizzes(courseId),
    enabled: paramsValid && outlineQuery.isSuccess,
  });

  const assignmentsQuery = useQuery({
    queryKey: queryKeys.assignments(courseId),
    queryFn: () => getCourseAssignments(courseId),
    enabled: paramsValid && outlineQuery.isSuccess,
  });

  const lessonQuery = useQuery({
    queryKey: queryKeys.lesson(lessonId),
    queryFn: () => getLesson(lessonId),
    enabled: Boolean(lessonId) && validLessonId && outlineQuery.isSuccess,
  });

  const outline = outlineQuery.data;
  const lesson = lessonQuery.data;

  useDocumentTitle(lesson?.title || outline?.title || 'Course player');

  useEffect(() => {
    if (lesson?.id && headingRef.current) {
      headingRef.current.focus({ preventScroll: true });
    }
  }, [lesson?.id]);

  const toggleCompleteMutation = useMutation({
    mutationFn: ({ targetLessonId, currentlyCompleted }) =>
      currentlyCompleted ? uncompleteLesson(targetLessonId) : completeLesson(targetLessonId),
    onSuccess: (progress) => {
      queryClient.setQueryData(queryKeys.lesson(progress.lessonId), (prev) =>
        prev ? { ...prev, isCompleted: progress.isLessonCompleted } : prev,
      );

      queryClient.setQueryData(queryKeys.learn(progress.courseId), (prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          completedLessons: progress.completedLessons,
          totalLessons: progress.totalLessons,
          progressPercent: progress.progressPercent,
          enrollmentCompletedAt: progress.enrollmentCompletedAt,
          modules: (prev.modules || []).map((mod) => ({
            ...mod,
            lessons: (mod.lessons || []).map((l) =>
              l.id === progress.lessonId ? { ...l, isCompleted: progress.isLessonCompleted } : l,
            ),
          })),
        };
      });

      queryClient.invalidateQueries({ queryKey: queryKeys.enrollments });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });

      if (progress.courseCompleted) {
        setCompletedCourseId(String(courseId));
      } else {
        setCompletedCourseId(null);
      }
    },
    onError: (err) => {
      toast.error('Could not update lesson', getErrorMessage(err));
    },
  });

  const backTarget = role === ROLES.STUDENT ? PATHS.myLearning : roleHome(role);
  const backLabel = role === ROLES.STUDENT ? 'Back to my learning' : 'Back to courses';

  const topBar = (
    <header className="h-[56px] bg-white border-b border-line px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4 sticky top-0 z-30 shrink-0">
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <Logo size="player" />
        <span className="text-line shrink-0" aria-hidden="true">
          |
        </span>
        <Link
          to={backTarget}
          className="inline-flex items-center gap-1.5 text-small font-medium text-muted hover:text-primary transition-colors shrink-0 rounded-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-border"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
          <span>{role === ROLES.STUDENT ? 'My learning' : 'Back'}</span>
        </Link>
        {outline?.title && (
          <>
            <span className="text-line hidden sm:inline" aria-hidden="true">
              /
            </span>
            <span className="text-small font-semibold text-ink truncate hidden sm:inline">
              {outline.title}
            </span>
          </>
        )}
      </div>

      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {outline && (
          <div className="inline-flex items-center gap-1.5 bg-primary-tint border border-primary-border px-3 py-1 rounded-full text-caption font-semibold text-primary tabular-nums">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>
              {outline.progressPercent}% · {outline.completedLessons} / {outline.totalLessons}{' '}
              lessons
            </span>
          </div>
        )}
        {user && <Avatar name={user.fullName} size={32} />}
      </div>
    </header>
  );

  if (!paramsValid) {
    return (
      <PlayerLayout topBar={topBar}>
        <main id="main-content" className="flex-1 py-12">
          <Container>
            <ErrorState
              title="Invalid course or lesson link"
              description="The course or lesson ID in this URL is not valid."
              secondaryLabel={backLabel}
              onSecondary={() => navigate(backTarget)}
            />
          </Container>
        </main>
      </PlayerLayout>
    );
  }

  if (outlineQuery.isLoading) {
    return (
      <PlayerLayout topBar={topBar}>
        <aside className="hidden lg:block w-[360px] bg-white border-r border-line p-4 space-y-4 shrink-0">
          <Skeleton className="h-6 w-36" />
          <Skeleton className="h-44 w-full rounded-card" />
          <Skeleton className="h-44 w-full rounded-card" />
        </aside>
        <main id="main-content" className="flex-1 p-6 sm:p-8">
          <div className="max-w-[840px] mx-auto space-y-6">
            <Skeleton className="h-6 w-28" />
            <Skeleton className="h-10 w-2/3" />
            <Skeleton className="aspect-video w-full rounded-card" />
          </div>
        </main>
      </PlayerLayout>
    );
  }

  if (outlineQuery.isError) {
    const normalized = normalizeError(outlineQuery.error);
    const is403 = normalized.status === 403;
    const is404 = normalized.status === 404;

    return (
      <PlayerLayout topBar={topBar}>
        <main id="main-content" className="flex-1 py-12">
          <Container>
            <ErrorState
              title={
                is403
                  ? normalized.title ||
                    (isPreviewMode ? 'Access denied' : 'You are not enrolled in this course')
                  : is404
                    ? 'Course not found'
                    : 'Could not load course'
              }
              description={
                is403 && !isPreviewMode
                  ? 'Enroll from the course catalog before opening lessons.'
                  : getErrorMessage(outlineQuery.error)
              }
              onRetry={is403 || is404 ? undefined : () => outlineQuery.refetch()}
              secondaryLabel={is403 && !isPreviewMode ? 'View courses' : backLabel}
              onSecondary={() => navigate(is403 && !isPreviewMode ? PATHS.home : backTarget)}
            />
          </Container>
        </main>
      </PlayerLayout>
    );
  }

  if (!lessonId) {
    const firstId = findFirstIncompleteLessonId(outline.modules);
    if (firstId !== null) {
      return <Navigate to={PATHS.learn(courseId, firstId)} replace />;
    }
    return (
      <PlayerLayout topBar={topBar}>
        <main id="main-content" className="flex-1 py-12">
          <Container>
            <EmptyState
              icon={BookOpen}
              title="No lessons yet"
              description="This course does not contain any lessons yet."
              actionLabel={backLabel}
              onAction={() => navigate(backTarget)}
            />
          </Container>
        </main>
      </PlayerLayout>
    );
  }

  const totalDurationMinutes = (outline.modules || []).reduce(
    (sum, mod) =>
      sum + (mod.lessons || []).reduce((mSum, l) => mSum + (Number(l.durationMinutes) || 0), 0),
    0,
  );

  const sidebarContent = (onSelectItem) => (
    <PlayerSidebar
      courseId={courseId}
      modules={outline.modules}
      currentLessonId={lessonId}
      quizzes={quizzesQuery.data || []}
      assignments={assignmentsQuery.data || []}
      totalDurationMinutes={totalDurationMinutes}
      totalLessons={outline.totalLessons}
      onSelectItem={onSelectItem}
    />
  );

  return (
    <PlayerLayout topBar={topBar}>
      <aside
        aria-label="Course navigation"
        className="hidden lg:flex flex-col w-[360px] bg-white border-r border-line shrink-0 sticky top-[56px] h-[calc(100vh-56px)] overflow-hidden"
      >
        {sidebarContent(undefined)}
      </aside>

      <main id="main-content" className="flex-1 px-4 sm:px-8 py-6 pb-28 lg:pb-10">
        <div className="max-w-[840px] mx-auto space-y-6">
          {isPreviewMode && (
            <InlineAlert variant="info">
              Preview mode: only students can complete lessons, take quizzes and submit assignments.
            </InlineAlert>
          )}

          {courseCompletedBanner && (
            <InlineAlert variant="success">
              You&apos;ve completed this course. Great work!
            </InlineAlert>
          )}

          {lessonQuery.isLoading ? (
            <div className="space-y-6">
              <Skeleton className="h-6 w-28" />
              <Skeleton className="h-10 w-2/3" />
              <Skeleton className="aspect-video w-full rounded-card" />
            </div>
          ) : lessonQuery.isError ? (
            <ErrorState
              title={
                normalizeError(lessonQuery.error).status === 404
                  ? 'Lesson not found'
                  : 'Could not load lesson'
              }
              description={getErrorMessage(lessonQuery.error)}
              onRetry={
                normalizeError(lessonQuery.error).status === 404
                  ? undefined
                  : () => lessonQuery.refetch()
              }
              secondaryLabel="Back to course start"
              onSecondary={() => navigate(PATHS.learn(courseId))}
            />
          ) : (
            <>
              <LessonView lesson={lesson} headingRef={headingRef} />

              <div className="hidden lg:block">
                <LessonActions
                  courseId={courseId}
                  previousLessonId={lesson.previousLessonId}
                  nextLessonId={lesson.nextLessonId}
                  isCompleted={lesson.isCompleted}
                  isToggling={toggleCompleteMutation.isPending}
                  isPreviewMode={isPreviewMode}
                  onToggleComplete={() =>
                    toggleCompleteMutation.mutate({
                      targetLessonId: lesson.id,
                      currentlyCompleted: lesson.isCompleted,
                    })
                  }
                />
              </div>
            </>
          )}
        </div>
      </main>

      <button
        type="button"
        onClick={() => setDrawerOpen(true)}
        className="lg:hidden fixed bottom-20 right-4 z-20 inline-flex items-center gap-2 h-10 px-4 rounded-full bg-ink text-white text-small font-semibold shadow-dropdown cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-border"
      >
        <Layers className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
        <span>Lessons</span>
      </button>

      {lesson && !lessonQuery.isError && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-20 bg-white border-t border-line p-3 shadow-dropdown">
          <LessonActions
            courseId={courseId}
            previousLessonId={lesson.previousLessonId}
            nextLessonId={lesson.nextLessonId}
            isCompleted={lesson.isCompleted}
            isToggling={toggleCompleteMutation.isPending}
            isPreviewMode={isPreviewMode}
            onToggleComplete={() =>
              toggleCompleteMutation.mutate({
                targetLessonId: lesson.id,
                currentlyCompleted: lesson.isCompleted,
              })
            }
          />
        </div>
      )}

      <Drawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        side="left"
        title="Course content"
      >
        {sidebarContent(() => setDrawerOpen(false))}
      </Drawer>
    </PlayerLayout>
  );
}
