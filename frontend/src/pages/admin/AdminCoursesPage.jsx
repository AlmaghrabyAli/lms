import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { BookOpen, Search } from 'lucide-react';
import { getAdminCourses, unpublishAdminCourse } from '../../api/admin.api.js';
import { getErrorMessage } from '../../api/errors.js';
import { LevelBadge } from '../../components/course/LevelBadge.jsx';
import { Container } from '../../components/layout/Container.jsx';
import { PageHeader } from '../../components/layout/PageHeader.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { ErrorState } from '../../components/ui/ErrorState.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { Pagination } from '../../components/ui/Pagination.jsx';
import { Select } from '../../components/ui/Select.jsx';
import { TableSkeleton } from '../../components/ui/Skeleton.jsx';
import { Table } from '../../components/ui/Table.jsx';
import { PAGE_SIZES } from '../../constants/limits.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { useToast } from '../../hooks/useToast.js';
import { PATHS } from '../../routes/paths.js';
import { formatDate } from '../../utils/dates.js';
import { queryKeys } from '../../utils/query-keys.js';

export function AdminCoursesPage() {
  useDocumentTitle('Courses · Admin');
  const queryClient = useQueryClient();
  const toast = useToast();

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [unpublishTarget, setUnpublishTarget] = useState(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const queryParams = {
    search: debouncedSearch || undefined,
    status: statusFilter || undefined,
    page,
    pageSize: PAGE_SIZES.ADMIN_COURSES,
  };

  const coursesQuery = useQuery({
    queryKey: queryKeys.adminCourses(queryParams),
    queryFn: () => getAdminCourses(queryParams),
  });

  const unpublishMut = useMutation({
    mutationFn: (courseId) => unpublishAdminCourse(courseId),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['admin-courses'] });
      queryClient.invalidateQueries({ queryKey: queryKeys.adminStats });
      queryClient.invalidateQueries({ queryKey: ['instructor-courses'] });
      queryClient.invalidateQueries({ queryKey: queryKeys.instructorCourse(updated.id) });
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      queryClient.invalidateQueries({ queryKey: queryKeys.categories });
      queryClient.invalidateQueries({ queryKey: queryKeys.enrollments });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
      setUnpublishTarget(null);
      toast.info('Course unpublished', `"${updated.title}" has been moved to draft.`);
    },
    onError: (err) => {
      setUnpublishTarget(null);
      toast.error('Cannot unpublish course', getErrorMessage(err));
    },
  });

  const hasFilters = Boolean(searchInput || statusFilter);

  function handleClearFilters() {
    setSearchInput('');
    setDebouncedSearch('');
    setStatusFilter('');
    setPage(1);
  }

  const data = coursesQuery.data;
  const courses = data?.items || [];

  const columns = [
    {
      key: 'title',
      header: 'Course',
      render: (row) => (
        <div className="min-w-0 max-w-[200px]">
          <p className="font-semibold text-ink truncate">{row.title}</p>
          <p className="text-caption text-muted truncate">/{row.slug}</p>
        </div>
      ),
    },
    {
      key: 'instructorName',
      header: 'Instructor',
      render: (row) => <span className="text-ink whitespace-nowrap">{row.instructorName}</span>,
    },
    {
      key: 'category',
      header: 'Category',
      render: (row) => <span className="text-muted">{row.category}</span>,
    },
    {
      key: 'level',
      header: 'Level',
      render: (row) => <LevelBadge level={row.level} />,
    },
    {
      key: 'isPublished',
      header: 'Status',
      render: (row) => (
        <Badge variant={row.isPublished ? 'success' : 'neutral'}>
          {row.isPublished ? 'Published' : 'Draft'}
        </Badge>
      ),
    },
    {
      key: 'enrollmentCount',
      header: 'Enrollments',
      align: 'right',
    },
    {
      key: 'lessonCount',
      header: 'Lessons',
      align: 'right',
    },
    {
      key: 'updatedAt',
      header: 'Updated',
      render: (row) => (
        <span className="text-muted whitespace-nowrap">{formatDate(row.updatedAt)}</span>
      ),
    },
    {
      key: 'actions',
      header: 'Action',
      align: 'right',
      isAction: true,
      render: (row) =>
        row.isPublished ? (
          <div className="inline-flex items-center justify-end gap-2">
            <Button as={Link} to={PATHS.course(row.slug)} variant="ghost" size="sm">
              View
            </Button>
            <Button variant="secondary" size="sm" onClick={() => setUnpublishTarget(row)}>
              Unpublish
            </Button>
          </div>
        ) : (
          <span className="text-muted">—</span>
        ),
    },
  ];

  return (
    <Container className="py-8">
      <PageHeader
        title="Courses"
        subtitle="Review all platform courses and unpublish items when needed"
        badge={data ? <Badge variant="neutral">{data.totalCount} total</Badge> : undefined}
      />

      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="flex-1 min-w-0">
            <Input
              leftIcon={Search}
              placeholder="Search by course title or instructor"
              aria-label="Search courses"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>
          <div className="sm:w-48 shrink-0">
            <Select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All statuses</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </Select>
          </div>
          {hasFilters && (
            <div className="flex justify-end shrink-0">
              <Button variant="ghost" size="sm" onClick={handleClearFilters}>
                Clear
              </Button>
            </div>
          )}
        </div>

        {coursesQuery.isLoading ? (
          <TableSkeleton rows={8} />
        ) : coursesQuery.isError ? (
          <ErrorState
            title="Could not load courses"
            description={getErrorMessage(coursesQuery.error)}
            onRetry={() => coursesQuery.refetch()}
          />
        ) : courses.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="No courses match your filters"
            description="Try adjusting your search query or publication status filter."
            actionLabel={hasFilters ? 'Clear filters' : undefined}
            actionVariant="secondary"
            onAction={hasFilters ? handleClearFilters : undefined}
          />
        ) : (
          <div className="space-y-4">
            <Table columns={columns} data={courses} keyField="id" compact />
            <Pagination page={data.page} totalPages={data.totalPages} onPageChange={setPage} />
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={Boolean(unpublishTarget)}
        onClose={() => setUnpublishTarget(null)}
        onConfirm={() => {
          if (unpublishTarget) {
            unpublishMut.mutate(unpublishTarget.id);
          }
        }}
        title={`Unpublish "${unpublishTarget?.title}"?`}
        description="This immediately removes the course from the public catalog while keeping instructor content and existing enrollments intact."
        confirmLabel="Unpublish course"
        destructive
        loading={unpublishMut.isPending}
      />
    </Container>
  );
}
