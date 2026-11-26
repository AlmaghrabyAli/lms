import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Award, BookOpen, CheckCircle2, ClipboardList, Clock, PlayCircle } from 'lucide-react';
import { getErrorMessage } from '../../api/errors.js';
import { getDashboard, getEnrollments } from '../../api/me.api.js';
import { Container } from '../../components/layout/Container.jsx';
import { PageHeader } from '../../components/layout/PageHeader.jsx';
import { EnrollmentCard } from '../../components/learning/EnrollmentCard.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { ErrorState } from '../../components/ui/ErrorState.jsx';
import { ProgressBar } from '../../components/ui/ProgressBar.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { StatCard } from '../../components/ui/StatCard.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { PATHS } from '../../routes/paths.js';
import { formatDate, formatShortDate, isPast } from '../../utils/dates.js';
import { getFirstName } from '../../utils/format.js';
import { queryKeys } from '../../utils/query-keys.js';

function DueBadge({ dueDate }) {
  if (!dueDate) {
    return <Badge variant="neutral">No due date</Badge>;
  }
  if (isPast(dueDate)) {
    return <Badge variant="danger">Overdue</Badge>;
  }
  return <Badge variant="neutral">Due {formatShortDate(dueDate)}</Badge>;
}

export function MyLearningPage() {
  useDocumentTitle('My learning');
  const navigate = useNavigate();
  const { user } = useAuth();
  const [showAll, setShowAll] = useState(false);

  const dashboardQuery = useQuery({
    queryKey: queryKeys.dashboard,
    queryFn: getDashboard,
  });

  const enrollmentsQuery = useQuery({
    queryKey: queryKeys.enrollments,
    queryFn: getEnrollments,
    enabled: showAll,
  });

  const firstName = getFirstName(user?.fullName || '');
  const dashboard = dashboardQuery.data;

  if (dashboardQuery.isLoading) {
    return (
      <div className="py-8">
        <Container className="space-y-8">
          <div className="space-y-2">
            <Skeleton className="h-9 w-48" />
            <Skeleton className="h-5 w-40" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-24 w-full rounded-card" />
            ))}
          </div>
          <Skeleton className="h-28 w-full rounded-card" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <Skeleton className="h-72 w-full rounded-card" />
              <Skeleton className="h-72 w-full rounded-card" />
            </div>
            <div className="lg:col-span-4 space-y-6">
              <Skeleton className="h-48 w-full rounded-card" />
              <Skeleton className="h-48 w-full rounded-card" />
            </div>
          </div>
        </Container>
      </div>
    );
  }

  if (dashboardQuery.isError) {
    return (
      <div className="py-8">
        <Container>
          <PageHeader
            title="My learning"
            subtitle={firstName ? `Welcome back, ${firstName}` : undefined}
          />
          <ErrorState
            title="Could not load your dashboard"
            description={getErrorMessage(dashboardQuery.error)}
            onRetry={() => dashboardQuery.refetch()}
          />
        </Container>
      </div>
    );
  }

  if (dashboard.enrolledCount === 0) {
    return (
      <div className="py-8">
        <Container>
          <PageHeader
            title="My learning"
            subtitle={firstName ? `Welcome back, ${firstName}` : undefined}
          />
          <EmptyState
            icon={BookOpen}
            title="You haven’t enrolled in any course yet"
            description="Browse the catalog and start learning."
            actionLabel="Browse courses"
            onAction={() => navigate(PATHS.home)}
          />
        </Container>
      </div>
    );
  }

  const displayedEnrollments =
    showAll && enrollmentsQuery.data ? enrollmentsQuery.data : dashboard.enrollments || [];

  const canShowAll = !showAll && dashboard.enrolledCount > (dashboard.enrollments?.length || 0);

  return (
    <div className="py-8">
      <Container className="space-y-8">
        <PageHeader
          title="My learning"
          subtitle={firstName ? `Welcome back, ${firstName}` : undefined}
          actions={
            <Button as={Link} to={PATHS.home} variant="secondary">
              Browse courses
            </Button>
          }
          className="mb-0"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          <StatCard icon={BookOpen} label="Enrolled courses" value={dashboard.enrolledCount} />
          <StatCard icon={CheckCircle2} label="Completed" value={dashboard.completedCount} />
          <StatCard icon={Clock} label="In progress" value={dashboard.inProgressCount} />
          <StatCard
            icon={PlayCircle}
            label="Completed lessons"
            value={dashboard.completedLessonsCount}
          />
        </div>

        {dashboard.continueLearning && (
          <div className="bg-primary-tint border border-primary-border rounded-card p-5 md:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="space-y-2 flex-1 min-w-0">
              <span className="text-caption font-semibold uppercase tracking-wider text-primary">
                Continue learning
              </span>
              <h2 className="text-h2 font-semibold text-ink truncate">
                {dashboard.continueLearning.courseTitle}
              </h2>
              <p className="text-small text-muted truncate">
                Up next: {dashboard.continueLearning.nextLessonTitle}
              </p>
              <div className="max-w-md pt-1">
                <ProgressBar
                  value={dashboard.continueLearning.progressPercent}
                  ariaLabel="Course progress"
                />
              </div>
            </div>

            <Button
              as={Link}
              to={PATHS.learn(
                dashboard.continueLearning.courseId,
                dashboard.continueLearning.nextLessonId,
              )}
              variant="primary"
              className="shrink-0"
            >
              Continue learning
            </Button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <section className="lg:col-span-8 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-h2 font-semibold text-ink">My courses</h2>
              {canShowAll && (
                <Button
                  variant="ghost"
                  size="sm"
                  loading={enrollmentsQuery.isFetching}
                  onClick={() => setShowAll(true)}
                >
                  Show all courses
                </Button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
              {displayedEnrollments.map((enrollment) => (
                <EnrollmentCard key={enrollment.id} enrollment={enrollment} />
              ))}
            </div>
          </section>

          <aside className="lg:col-span-4 space-y-6">
            <Card className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-h3 font-semibold text-ink">Upcoming assignments</h2>
                <ClipboardList
                  className="w-5 h-5 text-muted"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </div>

              {(dashboard.upcomingAssignments || []).length === 0 ? (
                <p className="text-small text-muted py-4 text-center">No upcoming assignments</p>
              ) : (
                <ul className="divide-y divide-line">
                  {dashboard.upcomingAssignments.map((item) => (
                    <li key={item.assignmentId} className="py-3 first:pt-0 last:pb-0">
                      <Link
                        to={PATHS.assignment(item.assignmentId)}
                        className="group flex items-start justify-between gap-3 rounded-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-border"
                      >
                        <div className="min-w-0">
                          <p className="text-small font-semibold text-ink group-hover:text-primary transition-colors truncate">
                            {item.title}
                          </p>
                          <p className="text-caption text-muted truncate">{item.courseTitle}</p>
                        </div>
                        <DueBadge dueDate={item.dueDate} />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <Card className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-h3 font-semibold text-ink">Recent quiz results</h2>
                <Award className="w-5 h-5 text-muted" strokeWidth={1.75} aria-hidden="true" />
              </div>

              {(dashboard.recentQuizResults || []).length === 0 ? (
                <p className="text-small text-muted py-4 text-center">No quiz results yet</p>
              ) : (
                <ul className="divide-y divide-line">
                  {dashboard.recentQuizResults.map((item) => (
                    <li key={item.attemptId} className="py-3 first:pt-0 last:pb-0">
                      <Link
                        to={PATHS.quizResult(item.quizId, item.attemptId)}
                        className="group flex items-start justify-between gap-3 rounded-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-border"
                      >
                        <div className="min-w-0">
                          <p className="text-small font-semibold text-ink group-hover:text-primary transition-colors truncate">
                            {item.quizTitle}
                          </p>
                          <p className="text-caption text-muted truncate">
                            {item.courseTitle} · {formatDate(item.submittedAt)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0 tabular-nums">
                          <span className="text-small font-semibold text-ink">
                            {item.scorePercent}%
                          </span>
                          <Badge variant={item.passed ? 'success' : 'danger'}>
                            {item.passed ? 'Passed' : 'Failed'}
                          </Badge>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </aside>
        </div>
      </Container>
    </div>
  );
}
