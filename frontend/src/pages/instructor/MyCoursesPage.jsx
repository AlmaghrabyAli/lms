import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Globe, GlobeLock, Pencil, Plus, Trash2 } from 'lucide-react';
import { getErrorMessage } from '../../api/errors.js';
import {
  createInstructorCourse,
  deleteInstructorCourse,
  getInstructorCourses,
  publishInstructorCourse,
  unpublishInstructorCourse,
  updateInstructorCourse,
} from '../../api/instructor.api.js';
import { LevelBadge } from '../../components/course/LevelBadge.jsx';
import { ThumbnailPlaceholder } from '../../components/course/ThumbnailPlaceholder.jsx';
import { CourseFormModal } from '../../components/instructor/CourseFormModal.jsx';
import { Container } from '../../components/layout/Container.jsx';
import { PageHeader } from '../../components/layout/PageHeader.jsx';
import { ActionMenu } from '../../components/ui/ActionMenu.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { ErrorState } from '../../components/ui/ErrorState.jsx';
import { Pagination } from '../../components/ui/Pagination.jsx';
import { TableSkeleton } from '../../components/ui/Skeleton.jsx';
import { Table } from '../../components/ui/Table.jsx';
import { useToast } from '../../hooks/useToast.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { PAGE_SIZES } from '../../constants/limits.js';
import { PATHS } from '../../routes/paths.js';
import { formatDate } from '../../utils/dates.js';
import { queryKeys } from '../../utils/query-keys.js';

export function MyCoursesPage() {
  useDocumentTitle('My courses');
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const toast = useToast();

  const [page, setPage] = useState(1);
  const [courseModal, setCourseModal] = useState({ open: false, course: null });
  const [confirmState, setConfirmState] = useState({
    open: false,
    mode: null,
    course: null,
  });

  const params = { page, pageSize: PAGE_SIZES.INSTRUCTOR_COURSES };
  const coursesQuery = useQuery({
    queryKey: queryKeys.instructorCourses(params),
    queryFn: () => getInstructorCourses(params),
  });

  function invalidateCourseCaches(courseId) {
    queryClient.invalidateQueries({ queryKey: ['instructor-courses'] });
    if (courseId) {
      queryClient.invalidateQueries({ queryKey: queryKeys.instructorCourse(courseId) });
    }
    queryClient.invalidateQueries({ queryKey: ['courses'] });
    queryClient.invalidateQueries({ queryKey: queryKeys.categories });
  }

  const createMutation = useMutation({
    mutationFn: (payload) => createInstructorCourse(payload),
    onSuccess: (created) => {
      invalidateCourseCaches(created.id);
      setCourseModal({ open: false, course: null });
      toast.success('Course created', `"${created.title}" is saved as a draft.`);
      navigate(PATHS.instructorCourse(created.id));
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }) => updateInstructorCourse(id, payload),
    onSuccess: (updated) => {
      invalidateCourseCaches(updated.id);
      setCourseModal({ open: false, course: null });
      toast.success('Course updated', `"${updated.title}" changes saved.`);
    },
  });

  const publishMutation = useMutation({
    mutationFn: (id) => publishInstructorCourse(id),
    onSuccess: (updated) => {
      invalidateCourseCaches(updated.id);
      toast.success('Course published', `"${updated.title}" is now visible in the catalog.`);
    },
    onError: (err) => {
      toast.error('Cannot publish course', getErrorMessage(err));
    },
  });

  const unpublishMutation = useMutation({
    mutationFn: (id) => unpublishInstructorCourse(id),
    onSuccess: (updated) => {
      invalidateCourseCaches(updated.id);
      setConfirmState({ open: false, mode: null, course: null });
      toast.info('Course unpublished', `"${updated.title}" moved back to draft.`);
    },
    onError: (err) => {
      setConfirmState({ open: false, mode: null, course: null });
      toast.error('Cannot unpublish course', getErrorMessage(err));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => deleteInstructorCourse(id),
    onSuccess: (_data, deletedId) => {
      const deletedTitle = confirmState.course?.title || 'Course';
      invalidateCourseCaches(deletedId);
      setConfirmState({ open: false, mode: null, course: null });
      toast.success('Course deleted', `"${deletedTitle}" has been removed.`);
    },
    onError: (err) => {
      setConfirmState({ open: false, mode: null, course: null });
      toast.error('Cannot delete course', getErrorMessage(err));
    },
  });

  const data = coursesQuery.data;
  const items = data?.items || [];

  const columns = [
    {
      key: 'title',
      header: 'Course',
      render: (course) => (
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-14 h-9 rounded-control overflow-hidden shrink-0 border border-line">
            <ThumbnailPlaceholder
              thumbnailUrl={course.thumbnailUrl}
              title={course.title}
              className="w-full h-full aspect-auto"
            />
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-ink truncate max-w-[260px]">{course.title}</p>
            <p className="text-caption text-muted truncate">{course.category}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'level',
      header: 'Level',
      render: (course) => <LevelBadge level={course.level} />,
    },
    {
      key: 'isPublished',
      header: 'Status',
      render: (course) => (
        <Badge variant={course.isPublished ? 'success' : 'neutral'}>
          {course.isPublished ? 'Published' : 'Draft'}
        </Badge>
      ),
    },
    {
      key: 'moduleCount',
      header: 'Modules',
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
      render: (course) => (
        <span className="text-muted whitespace-nowrap">{formatDate(course.updatedAt)}</span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      isAction: true,
      render: (course) => (
        <div className="inline-flex items-center justify-end gap-1.5">
          <Button as={Link} to={PATHS.instructorCourse(course.id)} variant="secondary" size="sm">
            Manage
          </Button>
          <ActionMenu
            ariaLabel={`Actions for ${course.title}`}
            items={[
              {
                id: 'edit',
                label: 'Edit details',
                icon: Pencil,
                onClick: () => setCourseModal({ open: true, course }),
              },
              course.isPublished
                ? {
                    id: 'unpublish',
                    label: 'Unpublish',
                    icon: GlobeLock,
                    onClick: () => setConfirmState({ open: true, mode: 'unpublish', course }),
                  }
                : {
                    id: 'publish',
                    label: 'Publish',
                    icon: Globe,
                    onClick: () => publishMutation.mutate(course.id),
                  },
              {
                id: 'delete',
                label: 'Delete',
                icon: Trash2,
                destructive: true,
                dividerBefore: true,
                disabled: course.isPublished,
                onClick: () => setConfirmState({ open: true, mode: 'delete', course }),
              },
            ]}
          />
        </div>
      ),
    },
  ];

  return (
    <Container className="py-8">
      <PageHeader
        title="My courses"
        subtitle="Create, publish and manage your courses"
        actions={
          <Button icon={Plus} onClick={() => setCourseModal({ open: true, course: null })}>
            New course
          </Button>
        }
      />

      {coursesQuery.isLoading ? (
        <TableSkeleton rows={6} />
      ) : coursesQuery.isError ? (
        <ErrorState
          title="Could not load your courses"
          description={getErrorMessage(coursesQuery.error)}
          onRetry={() => coursesQuery.refetch()}
        />
      ) : items.length === 0 ? (
        <EmptyState
          title="No courses yet"
          description="Create your first draft course, add modules and lessons, then publish it for students."
          actionLabel="New course"
          onAction={() => setCourseModal({ open: true, course: null })}
        />
      ) : (
        <div className="space-y-4">
          <Table
            columns={columns}
            data={items}
            keyField="id"
            onRowClick={(course) => navigate(PATHS.instructorCourse(course.id))}
          />
          <Pagination page={data.page} totalPages={data.totalPages} onPageChange={setPage} />
        </div>
      )}

      <CourseFormModal
        isOpen={courseModal.open}
        onClose={() => setCourseModal({ open: false, course: null })}
        initialCourse={courseModal.course}
        loading={createMutation.isPending || updateMutation.isPending}
        onSubmit={(payload) => {
          if (courseModal.course) {
            return updateMutation.mutateAsync({
              id: courseModal.course.id,
              payload,
            });
          }
          return createMutation.mutateAsync(payload);
        }}
      />

      <ConfirmDialog
        isOpen={confirmState.open}
        onClose={() => setConfirmState({ open: false, mode: null, course: null })}
        onConfirm={() => {
          if (!confirmState.course) return;
          if (confirmState.mode === 'unpublish') {
            unpublishMutation.mutate(confirmState.course.id);
          } else if (confirmState.mode === 'delete') {
            deleteMutation.mutate(confirmState.course.id);
          }
        }}
        title={
          confirmState.mode === 'delete'
            ? `Delete "${confirmState.course?.title}"?`
            : `Unpublish "${confirmState.course?.title}"?`
        }
        description={
          confirmState.mode === 'delete'
            ? 'This permanently removes the draft course and all of its modules and lessons.'
            : 'Students will no longer see this course in the public catalog until you publish it again.'
        }
        confirmLabel={confirmState.mode === 'delete' ? 'Delete course' : 'Unpublish'}
        variant={confirmState.mode === 'delete' ? 'trash' : 'info'}
        destructive={confirmState.mode === 'delete'}
        loading={unpublishMutation.isPending || deleteMutation.isPending}
      />
    </Container>
  );
}
