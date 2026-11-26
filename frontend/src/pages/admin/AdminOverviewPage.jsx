import { useQuery } from '@tanstack/react-query';
import {
  BookOpen,
  ClipboardCheck,
  FileSpreadsheet,
  FileText,
  GraduationCap,
  UserPlus,
  Users,
  UserX,
} from 'lucide-react';
import { getAdminStats } from '../../api/admin.api.js';
import { getErrorMessage } from '../../api/errors.js';
import { Container } from '../../components/layout/Container.jsx';
import { PageHeader } from '../../components/layout/PageHeader.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { ErrorState } from '../../components/ui/ErrorState.jsx';
import { ProgressBar } from '../../components/ui/ProgressBar.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { StatCard } from '../../components/ui/StatCard.jsx';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { computeProgressPercent } from '../../utils/progress.js';
import { queryKeys } from '../../utils/query-keys.js';

export function AdminOverviewPage() {
  useDocumentTitle('Platform overview');

  const statsQuery = useQuery({
    queryKey: queryKeys.adminStats,
    queryFn: getAdminStats,
  });

  if (statsQuery.isLoading) {
    return (
      <Container className="py-8 space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <Skeleton key={idx} className="h-28 w-full" />
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
        <Skeleton className="h-64 w-full" />
      </Container>
    );
  }

  if (statsQuery.isError || !statsQuery.data) {
    return (
      <Container className="py-8">
        <ErrorState
          title="Could not load platform statistics"
          description={getErrorMessage(statsQuery.error)}
          onRetry={() => statsQuery.refetch()}
        />
      </Container>
    );
  }

  const stats = statsQuery.data;
  const pendingSubmissions = Math.max(
    0,
    (stats.totalSubmissions || 0) - (stats.gradedSubmissions || 0),
  );
  const gradedPercent = computeProgressPercent(
    stats.gradedSubmissions || 0,
    stats.totalSubmissions || 0,
  );
  const topCourses = stats.topCourses || [];
  const maxEnrollments = Math.max(1, ...topCourses.map((c) => Number(c.enrollmentCount) || 0));

  return (
    <Container className="py-8">
      <PageHeader title="Overview" subtitle="Platform statistics" />

      <div className="space-y-6">
        <section
          aria-label="Primary metrics"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <StatCard
            icon={Users}
            label="Total users"
            value={stats.totalUsers}
            subtext={`${stats.students} students · ${stats.instructors} instructors · ${stats.admins} admins`}
          />
          <StatCard
            icon={UserPlus}
            label="New users (7d)"
            value={stats.newUsersLast7Days}
            subtext="Joined in the last 7 days"
            subtextTone="success"
          />
          <StatCard
            icon={BookOpen}
            label="Courses"
            value={stats.totalCourses}
            subtext={`${stats.publishedCourses} published · ${stats.draftCourses} draft`}
          />
          <StatCard
            icon={GraduationCap}
            label="Enrollments"
            value={stats.totalEnrollments}
            subtext={`+${stats.enrollmentsLast7Days} in the last 7 days`}
            subtextTone="success"
          />
        </section>

        <section
          aria-label="Content metrics"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <StatCard icon={FileText} label="Total lessons" value={stats.totalLessons} />
          <StatCard icon={ClipboardCheck} label="Total quizzes" value={stats.totalQuizzes} />
          <StatCard
            icon={FileSpreadsheet}
            label="Total assignments"
            value={stats.totalAssignments}
          />
          <StatCard
            icon={UserX}
            label="Inactive users"
            value={stats.inactiveUsers}
            subtextTone={stats.inactiveUsers > 0 ? 'warning' : 'muted'}
            subtext={stats.inactiveUsers > 0 ? 'Deactivated accounts' : 'All users active'}
          />
        </section>

        <section aria-label="Assessment activity" className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="space-y-2">
            <p className="text-small font-medium text-muted">Quiz attempts submitted</p>
            <p className="text-h1 font-bold text-ink tabular-nums">{stats.quizAttemptsSubmitted}</p>
            <p className="text-caption text-muted">
              Completed quiz attempts across published courses.
            </p>
          </Card>

          <Card className="space-y-3">
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-small font-medium text-muted">Assignment submissions</p>
              <span className="text-h2 font-bold text-ink tabular-nums">
                {stats.totalSubmissions}
              </span>
            </div>
            <ProgressBar
              value={gradedPercent}
              ariaLabel="Graded submissions"
              labelText={`${gradedPercent}% graded`}
            />
            <p className="text-caption text-muted tabular-nums">
              {stats.gradedSubmissions} graded · {pendingSubmissions} pending grading
            </p>
          </Card>
        </section>

        <Card className="space-y-5">
          <div>
            <h2 className="text-h2 font-semibold text-ink">Top courses</h2>
            <p className="text-small text-muted mt-0.5">
              Most enrolled courses across the platform
            </p>
          </div>

          {topCourses.length === 0 ? (
            <EmptyState
              title="No enrollments yet"
              description="Top courses by enrollment will appear once students start enrolling."
            />
          ) : (
            <ul className="space-y-4">
              {topCourses.map((course, idx) => {
                const count = Number(course.enrollmentCount) || 0;
                const widthPct = Math.round((count / maxEnrollments) * 100);
                return (
                  <li key={course.courseId} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-4 text-small">
                      <span className="font-semibold text-ink truncate">
                        {idx + 1}. {course.title}
                      </span>
                      <span className="text-muted font-semibold tabular-nums shrink-0">
                        {count} enrolled
                      </span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-surface border border-line/60 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-primary transition-all duration-300"
                        style={{ width: `${Math.max(widthPct, count > 0 ? 4 : 0)}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>
    </Container>
  );
}
