import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { User } from 'lucide-react';
import { enrollInCourse, getCourseBySlug } from '../../api/courses.api.js';
import { getErrorMessage, normalizeError } from '../../api/errors.js';
import { getEnrollments } from '../../api/me.api.js';
import { CourseMeta } from '../../components/course/CourseMeta.jsx';
import { LevelBadge } from '../../components/course/LevelBadge.jsx';
import { OutlineAccordion } from '../../components/course/OutlineAccordion.jsx';
import { ThumbnailPlaceholder } from '../../components/course/ThumbnailPlaceholder.jsx';
import { Container } from '../../components/layout/Container.jsx';
import { PageHeader } from '../../components/layout/PageHeader.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { ErrorState } from '../../components/ui/ErrorState.jsx';
import { InlineAlert } from '../../components/ui/InlineAlert.jsx';
import { ProgressBar } from '../../components/ui/ProgressBar.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { ROLES } from '../../constants/roles.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { useToast } from '../../hooks/useToast.js';
import { PATHS } from '../../routes/paths.js';
import { formatDate } from '../../utils/dates.js';
import { formatDuration } from '../../utils/format.js';
import { queryKeys } from '../../utils/query-keys.js';

export function CourseDetailsPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const toast = useToast();
  const { isAuthenticated, role } = useAuth();

  const courseQuery = useQuery({
    queryKey: queryKeys.course(slug),
    queryFn: () => getCourseBySlug(slug),
    enabled: Boolean(slug),
  });

  const course = courseQuery.data;
  useDocumentTitle(course?.title || 'Course details');

  const enrollmentsQuery = useQuery({
    queryKey: queryKeys.enrollments,
    queryFn: getEnrollments,
    enabled: isAuthenticated && role === ROLES.STUDENT,
  });

  const enrollment =
    role === ROLES.STUDENT && course
      ? (enrollmentsQuery.data || []).find((e) => e.courseId === course.id)
      : null;

  const enrollMutation = useMutation({
    mutationFn: () => enrollInCourse(course.id),
    onSuccess: (createdEnrollment) => {
      queryClient.setQueryData(queryKeys.enrollments, (prev) => {
        const list = Array.isArray(prev) ? prev : [];
        if (list.some((item) => item.courseId === createdEnrollment.courseId)) {
          return list;
        }
        return [createdEnrollment, ...list];
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
      toast.success("You're enrolled", `Started ${course.title}.`);
    },
    onError: (err) => {
      toast.error('Enrollment failed', getErrorMessage(err));
    },
  });

  const fromState = { from: `${location.pathname}${location.search}` };

  function renderCtaBlock(compact = false) {
    if (!course) return null;

    if (!isAuthenticated) {
      return (
        <div className={compact ? 'flex items-center gap-2 w-full' : 'space-y-2.5'}>
          <Button
            as={Link}
            to={PATHS.register}
            state={fromState}
            variant="primary"
            fullWidth={!compact}
            className={compact ? 'flex-1' : undefined}
          >
            Sign up to enroll
          </Button>
          <Button
            as={Link}
            to={PATHS.login}
            state={fromState}
            variant={compact ? 'secondary' : 'ghost'}
            fullWidth={!compact}
          >
            Log in
          </Button>
        </div>
      );
    }

    if (role !== ROLES.STUDENT) {
      return <InlineAlert variant="info">Only students can enroll in courses.</InlineAlert>;
    }

    if (enrollmentsQuery.isLoading) {
      return <Skeleton className="h-10 w-full" />;
    }

    if (enrollment) {
      if (!enrollment.isAvailable) {
        return (
          <Button variant="secondary" fullWidth disabled>
            Unavailable
          </Button>
        );
      }
      return (
        <div className="space-y-3 w-full">
          {!compact && (
            <ProgressBar
              value={enrollment.progressPercent}
              labelPosition="top"
              ariaLabel="Your progress"
            />
          )}
          <Button as={Link} to={PATHS.learn(course.id)} variant="primary" fullWidth>
            Continue learning
          </Button>
        </div>
      );
    }

    return (
      <Button
        variant="primary"
        fullWidth
        loading={enrollMutation.isPending}
        onClick={() => enrollMutation.mutate()}
      >
        Enroll now
      </Button>
    );
  }

  if (courseQuery.isLoading) {
    return (
      <div className="bg-white py-8">
        <Container className="space-y-8">
          <Skeleton className="h-5 w-48" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-4">
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-10 w-3/4" />
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-48 w-full rounded-card" />
            </div>
            <div className="lg:col-span-4">
              <Skeleton className="h-96 w-full rounded-card" />
            </div>
          </div>
        </Container>
      </div>
    );
  }

  if (courseQuery.isError) {
    const normalized = normalizeError(courseQuery.error);
    const is404 = normalized.status === 404;
    return (
      <div className="bg-white py-12">
        <Container>
          <ErrorState
            title={is404 ? 'Course not found' : 'Could not load course'}
            description={
              is404
                ? 'This course may have been unpublished or the link is incorrect.'
                : getErrorMessage(courseQuery.error)
            }
            onRetry={is404 ? undefined : () => courseQuery.refetch()}
            secondaryLabel="Browse courses"
            onSecondary={() => navigate(PATHS.home)}
          />
        </Container>
      </div>
    );
  }

  return (
    <div className="bg-white py-8 pb-24 lg:pb-12">
      <Container>
        <PageHeader
          breadcrumbs={[{ label: 'Courses', to: PATHS.home }, { label: course.title }]}
          title={course.title}
          badge={
            <div className="flex items-center gap-2">
              <LevelBadge level={course.level} />
              <span className="text-small text-muted">{course.category}</span>
            </div>
          }
          className="mb-6"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-8">
            <div className="space-y-4">
              <p className="text-body text-ink leading-7">{course.description}</p>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-small text-muted pt-1">
                <span className="inline-flex items-center gap-1.5 text-ink font-medium">
                  <User className="w-4 h-4 text-muted" strokeWidth={1.75} aria-hidden="true" />
                  <span>Taught by {course.instructorName}</span>
                </span>
                <CourseMeta
                  moduleCount={course.moduleCount}
                  lessonCount={course.lessonCount}
                  totalDurationMinutes={course.totalDurationMinutes}
                />
              </div>
            </div>

            <section className="space-y-4">
              <h2 className="text-h2 font-semibold text-ink">Course content</h2>
              <OutlineAccordion modules={course.modules} />
            </section>
          </div>

          <aside className="lg:col-span-4 lg:sticky lg:top-[88px]">
            <Card padding={false} className="overflow-hidden">
              <ThumbnailPlaceholder
                thumbnailUrl={course.thumbnailUrl}
                title={course.title}
                className="border-b border-line"
              />

              <div className="p-6 space-y-5">
                <div className="flex items-center justify-between">
                  <span className="text-h3 font-semibold text-ink">Free to join</span>
                </div>

                {renderCtaBlock(false)}

                <dl className="pt-4 border-t border-line space-y-2.5 text-small tabular-nums">
                  <div className="flex items-center justify-between">
                    <dt className="text-muted">Modules</dt>
                    <dd className="font-medium text-ink">{course.moduleCount}</dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-muted">Lessons</dt>
                    <dd className="font-medium text-ink">{course.lessonCount}</dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-muted">Total duration</dt>
                    <dd className="font-medium text-ink">
                      {course.totalDurationMinutes > 0
                        ? formatDuration(course.totalDurationMinutes)
                        : '0 min'}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-muted">Level</dt>
                    <dd className="font-medium text-ink">{course.level}</dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-muted">Updated</dt>
                    <dd className="font-medium text-ink">{formatDate(course.updatedAt)}</dd>
                  </div>
                </dl>
              </div>
            </Card>
          </aside>
        </div>
      </Container>

      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-20 bg-white border-t border-line px-4 py-3 shadow-dropdown">
        {renderCtaBlock(true)}
      </div>
    </div>
  );
}
