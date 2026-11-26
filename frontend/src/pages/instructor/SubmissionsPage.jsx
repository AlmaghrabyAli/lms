import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil } from 'lucide-react';
import { getErrorMessage, normalizeError } from '../../api/errors.js';
import {
  getAssignmentDetail,
  getAssignmentSubmissions,
  getInstructorCourse,
  gradeSubmission,
  updateAssignment,
} from '../../api/instructor.api.js';
import { AssignmentFormModal } from '../../components/instructor/AssignmentFormModal.jsx';
import { GradingDrawer } from '../../components/instructor/GradingDrawer.jsx';
import { Container } from '../../components/layout/Container.jsx';
import { PageHeader } from '../../components/layout/PageHeader.jsx';
import { Avatar } from '../../components/ui/Avatar.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { ErrorState } from '../../components/ui/ErrorState.jsx';
import { SegmentedControl } from '../../components/ui/SegmentedControl.jsx';
import { Skeleton, TableSkeleton } from '../../components/ui/Skeleton.jsx';
import { Table } from '../../components/ui/Table.jsx';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { useToast } from '../../hooks/useToast.js';
import { PATHS } from '../../routes/paths.js';
import { formatDateTime } from '../../utils/dates.js';
import { formatScore } from '../../utils/format.js';
import { queryKeys } from '../../utils/query-keys.js';
import { isPositiveIntParam } from '../../utils/validation.js';

export function SubmissionsPage() {
  const { assignmentId } = useParams();
  const validAssignmentId = isPositiveIntParam(assignmentId);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const toast = useToast();

  const [filter, setFilter] = useState('all');
  const [selectedSub, setSelectedSub] = useState(null);
  const [editOpen, setEditOpen] = useState(false);

  const assignmentQuery = useQuery({
    queryKey: queryKeys.instructorAssignment(assignmentId),
    queryFn: () => getAssignmentDetail(assignmentId),
    enabled: validAssignmentId,
  });

  const assignment = assignmentQuery.data;

  const courseQuery = useQuery({
    queryKey: queryKeys.instructorCourse(assignment?.courseId),
    queryFn: () => getInstructorCourse(assignment.courseId),
    enabled: Boolean(assignment?.courseId),
  });

  const submissionsQuery = useQuery({
    queryKey: queryKeys.instructorSubmissions(assignmentId),
    queryFn: () => getAssignmentSubmissions(assignmentId),
    enabled: validAssignmentId && Boolean(assignment),
  });

  useDocumentTitle(assignment ? `${assignment.title} · Submissions` : 'Submissions');

  const gradeMut = useMutation({
    mutationFn: ({ submissionId, payload }) => gradeSubmission(submissionId, payload),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.instructorSubmissions(assignmentId),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.instructorAssignment(assignmentId),
      });
      if (assignment?.courseId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.instructorAssignments(assignment.courseId),
        });
      }
      queryClient.invalidateQueries({ queryKey: queryKeys.grades });
      setSelectedSub(null);
      toast.success('Grade saved', `Updated grade for ${updated.fullName}.`);
    },
  });

  const updateAssignmentMut = useMutation({
    mutationFn: (payload) => updateAssignment(assignmentId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.instructorAssignment(assignmentId),
      });
      if (assignment?.courseId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.instructorAssignments(assignment.courseId),
        });
      }
      setEditOpen(false);
      toast.success('Assignment updated');
    },
  });

  if (!validAssignmentId) {
    return (
      <Container className="py-8">
        <ErrorState
          title="Invalid assignment URL"
          description="The requested assignment ID is not valid."
          secondaryLabel="Back to My courses"
          onSecondary={() => navigate(PATHS.instructorCourses)}
        />
      </Container>
    );
  }

  if (assignmentQuery.isLoading) {
    return (
      <Container className="py-8 space-y-6">
        <Skeleton className="h-5 w-64" />
        <Skeleton className="h-10 w-80 max-w-full" />
        <TableSkeleton rows={5} />
      </Container>
    );
  }

  if (assignmentQuery.isError || !assignment) {
    const errStatus = normalizeError(assignmentQuery.error).status;
    const isMissing = !assignmentQuery.error || errStatus === 404 || errStatus === 403;
    return (
      <Container className="py-8">
        <ErrorState
          title={
            errStatus === 403
              ? 'Access denied'
              : isMissing
                ? 'Assignment not found'
                : 'Could not load assignment'
          }
          description={
            assignmentQuery.error
              ? getErrorMessage(assignmentQuery.error)
              : 'This assignment does not exist or belongs to another instructor.'
          }
          onRetry={isMissing ? undefined : () => assignmentQuery.refetch()}
          secondaryLabel="Back to My courses"
          onSecondary={() => navigate(PATHS.instructorCourses)}
        />
      </Container>
    );
  }

  const course = courseQuery.data;
  const allSubmissions = submissionsQuery.data || [];
  const pendingCount = allSubmissions.filter((s) => s.gradedAt === null).length;
  const gradedCount = allSubmissions.length - pendingCount;

  const filtered = allSubmissions.filter((s) => {
    if (filter === 'pending') return s.gradedAt === null;
    if (filter === 'graded') return s.gradedAt !== null;
    return true;
  });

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
      key: 'submittedAt',
      header: 'Submitted',
      render: (row) => (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-muted whitespace-nowrap">{formatDateTime(row.submittedAt)}</span>
          {row.isLate && <Badge variant="danger">Late</Badge>}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <Badge variant={row.gradedAt ? 'success' : 'primary'}>
          {row.gradedAt ? 'Graded' : 'Submitted'}
        </Badge>
      ),
    },
    {
      key: 'score',
      header: 'Score',
      align: 'right',
      render: (row) =>
        row.gradedAt ? (
          <span className="font-semibold text-ink">
            {formatScore(row.score, assignment.maxScore)}
          </span>
        ) : (
          <span className="text-muted">—</span>
        ),
    },
    {
      key: 'action',
      header: 'Action',
      align: 'right',
      isAction: true,
      render: (row) => (
        <Button
          variant={row.gradedAt ? 'secondary' : 'primary'}
          size="sm"
          onClick={() => setSelectedSub(row)}
        >
          {row.gradedAt ? 'Update grade' : 'Grade'}
        </Button>
      ),
    },
  ];

  return (
    <Container className="py-8">
      <PageHeader
        breadcrumbs={[
          { label: 'My courses', to: PATHS.instructorCourses },
          {
            label: course?.title || 'Course',
            to: PATHS.instructorCourse(assignment.courseId),
          },
          {
            label: 'Assignments',
            to: PATHS.instructorCourseAssignments(assignment.courseId),
          },
          { label: assignment.title },
        ]}
        title={assignment.title}
        badge={
          <Badge variant={assignment.isPublished ? 'success' : 'neutral'}>
            {assignment.isPublished ? 'Published' : 'Draft'}
          </Badge>
        }
        subtitle={`${
          assignment.dueDate ? `Due ${formatDateTime(assignment.dueDate)}` : 'No due date'
        } · Max score: ${assignment.maxScore} pts`}
        actions={
          <Button variant="secondary" icon={Pencil} onClick={() => setEditOpen(true)}>
            Edit assignment
          </Button>
        }
      />

      <div className="space-y-5">
        <SegmentedControl
          value={filter}
          onChange={setFilter}
          ariaLabel="Filter submissions"
          options={[
            { value: 'all', label: `All (${allSubmissions.length})` },
            { value: 'pending', label: `Needs grading (${pendingCount})` },
            { value: 'graded', label: `Graded (${gradedCount})` },
          ]}
        />

        {submissionsQuery.isLoading ? (
          <TableSkeleton rows={5} />
        ) : submissionsQuery.isError ? (
          <ErrorState
            title="Could not load submissions"
            description={getErrorMessage(submissionsQuery.error)}
            onRetry={() => submissionsQuery.refetch()}
          />
        ) : allSubmissions.length === 0 ? (
          <EmptyState
            title="No submissions yet"
            description="Student work will appear here as soon as learners submit this assignment."
          />
        ) : filtered.length === 0 ? (
          <EmptyState
            title={
              filter === 'pending' ? 'All submissions are graded' : 'No graded submissions yet'
            }
            description={
              filter === 'pending'
                ? 'Switch back to All to review or update existing grades.'
                : 'Grade pending submissions from the Needs grading filter.'
            }
            actionLabel="Show all submissions"
            actionVariant="secondary"
            onAction={() => setFilter('all')}
          />
        ) : (
          <Table columns={columns} data={filtered} keyField="submissionId" />
        )}
      </div>

      <GradingDrawer
        isOpen={Boolean(selectedSub)}
        onClose={() => setSelectedSub(null)}
        submission={selectedSub}
        maxScore={assignment.maxScore}
        loading={gradeMut.isPending}
        onSubmit={(payload) =>
          gradeMut.mutateAsync({
            submissionId: selectedSub.submissionId,
            payload,
          })
        }
      />

      <AssignmentFormModal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        modules={course?.modules || []}
        initialAssignment={assignment}
        loading={updateAssignmentMut.isPending}
        onSubmit={(payload) => updateAssignmentMut.mutateAsync(payload)}
      />
    </Container>
  );
}
