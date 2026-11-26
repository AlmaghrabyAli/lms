import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Users } from 'lucide-react';
import { getErrorMessage } from '../../api/errors.js';
import { getCourseStudents } from '../../api/instructor.api.js';
import { Avatar } from '../../components/ui/Avatar.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { ErrorState } from '../../components/ui/ErrorState.jsx';
import { Pagination } from '../../components/ui/Pagination.jsx';
import { ProgressBar } from '../../components/ui/ProgressBar.jsx';
import { TableSkeleton } from '../../components/ui/Skeleton.jsx';
import { Table } from '../../components/ui/Table.jsx';
import { PAGE_SIZES } from '../../constants/limits.js';
import { formatDate } from '../../utils/dates.js';
import { pluralize } from '../../utils/format.js';
import { queryKeys } from '../../utils/query-keys.js';

export function StudentsTab() {
  const { courseId } = useParams();
  const [page, setPage] = useState(1);

  const params = { page, pageSize: PAGE_SIZES.COURSE_STUDENTS };
  const studentsQuery = useQuery({
    queryKey: queryKeys.instructorStudents(courseId, params),
    queryFn: () => getCourseStudents(courseId, params),
  });

  if (studentsQuery.isLoading) {
    return <TableSkeleton rows={6} />;
  }

  if (studentsQuery.isError) {
    return (
      <ErrorState
        title="Could not load enrolled students"
        description={getErrorMessage(studentsQuery.error)}
        onRetry={() => studentsQuery.refetch()}
      />
    );
  }

  const data = studentsQuery.data;
  const students = data?.items || [];

  const columns = [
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
      key: 'enrolledAt',
      header: 'Enrolled',
      render: (row) => (
        <span className="text-muted whitespace-nowrap">{formatDate(row.enrolledAt)}</span>
      ),
    },
    {
      key: 'lastActivityAt',
      header: 'Last activity',
      render: (row) => (
        <span className="text-muted whitespace-nowrap">
          {row.lastActivityAt ? formatDate(row.lastActivityAt) : '—'}
        </span>
      ),
    },
    {
      key: 'progressPercent',
      header: 'Progress',
      mobileFullWidth: true,
      render: (row) => (
        <div className="min-w-[160px] space-y-1">
          <ProgressBar value={row.progressPercent} ariaLabel={`${row.fullName} completion`} />
          <p className="text-caption text-muted tabular-nums">
            {row.completedLessons} / {row.totalLessons} lessons
          </p>
        </div>
      ),
    },
    {
      key: 'isCompleted',
      header: 'Status',
      render: (row) => (
        <Badge variant={row.isCompleted ? 'success' : 'neutral'}>
          {row.isCompleted ? 'Completed' : 'In progress'}
        </Badge>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-h2 font-semibold text-ink">Enrolled students</h2>
        <Badge variant="neutral">{pluralize(data.totalCount, 'student')} enrolled</Badge>
      </div>

      {students.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No students enrolled yet"
          description="Once students enroll in this published course, their progress and activity will appear here."
        />
      ) : (
        <div className="space-y-4">
          <Table columns={columns} data={students} keyField="userId" />
          <Pagination page={data.page} totalPages={data.totalPages} onPageChange={setPage} />
        </div>
      )}
    </div>
  );
}
