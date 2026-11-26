import { useState } from 'react';
import { Link, useOutletContext, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ClipboardList, Globe, GlobeLock, Pencil, Plus, Trash2 } from 'lucide-react';
import { getErrorMessage } from '../../api/errors.js';
import {
  createAssignment,
  deleteAssignment,
  getCourseAssignments,
  publishAssignment,
  unpublishAssignment,
  updateAssignment,
} from '../../api/instructor.api.js';
import { AssignmentFormModal } from '../../components/instructor/AssignmentFormModal.jsx';
import { ActionMenu } from '../../components/ui/ActionMenu.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { ErrorState } from '../../components/ui/ErrorState.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { useToast } from '../../hooks/useToast.js';
import { PATHS } from '../../routes/paths.js';
import { formatDateTime } from '../../utils/dates.js';
import { pluralize } from '../../utils/format.js';
import { queryKeys } from '../../utils/query-keys.js';

export function AssignmentsTab() {
  const { courseId } = useParams();
  const { course } = useOutletContext();
  const queryClient = useQueryClient();
  const toast = useToast();

  const [modalState, setModalState] = useState({ open: false, assignment: null });
  const [confirmState, setConfirmState] = useState({
    open: false,
    mode: null,
    assignment: null,
  });

  const assignmentsQuery = useQuery({
    queryKey: queryKeys.instructorAssignments(courseId),
    queryFn: () => getCourseAssignments(courseId),
  });

  function invalidateAssignments(assignmentId) {
    queryClient.invalidateQueries({
      queryKey: queryKeys.instructorAssignments(courseId),
    });
    if (assignmentId) {
      queryClient.invalidateQueries({
        queryKey: queryKeys.instructorAssignment(assignmentId),
      });
    }
    queryClient.invalidateQueries({ queryKey: ['assignments'] });
  }

  const createMut = useMutation({
    mutationFn: (payload) => createAssignment(courseId, payload),
    onSuccess: (created) => {
      invalidateAssignments(created.id);
      setModalState({ open: false, assignment: null });
      toast.success('Assignment created', `"${created.title}" saved as draft.`);
    },
  });

  const updateMut = useMutation({
    mutationFn: ({ id, payload }) => updateAssignment(id, payload),
    onSuccess: (updated) => {
      invalidateAssignments(updated.id);
      setModalState({ open: false, assignment: null });
      toast.success('Assignment updated');
    },
  });

  const publishMut = useMutation({
    mutationFn: (id) => publishAssignment(id),
    onSuccess: (updated) => {
      invalidateAssignments(updated.id);
      toast.success('Assignment published', `"${updated.title}" is now visible to students.`);
    },
    onError: (err) => toast.error('Cannot publish assignment', getErrorMessage(err)),
  });

  const unpublishMut = useMutation({
    mutationFn: (id) => unpublishAssignment(id),
    onSuccess: (updated) => {
      invalidateAssignments(updated.id);
      setConfirmState({ open: false, mode: null, assignment: null });
      toast.info('Assignment unpublished', `"${updated.title}" moved to draft.`);
    },
    onError: (err) => {
      setConfirmState({ open: false, mode: null, assignment: null });
      toast.error('Cannot unpublish assignment', getErrorMessage(err));
    },
  });

  const deleteMut = useMutation({
    mutationFn: (id) => deleteAssignment(id),
    onSuccess: () => {
      invalidateAssignments();
      setConfirmState({ open: false, mode: null, assignment: null });
      toast.success('Assignment deleted');
    },
    onError: (err) => {
      setConfirmState({ open: false, mode: null, assignment: null });
      toast.error('Cannot delete assignment', getErrorMessage(err));
    },
  });

  if (assignmentsQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-28 w-full" />
      </div>
    );
  }

  if (assignmentsQuery.isError) {
    return (
      <ErrorState
        title="Could not load assignments"
        description={getErrorMessage(assignmentsQuery.error)}
        onRetry={() => assignmentsQuery.refetch()}
      />
    );
  }

  const assignments = assignmentsQuery.data || [];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-h2 font-semibold text-ink">Assignments</h2>
          <p className="text-small text-muted mt-0.5">
            Create written or link assignments and grade student submissions.
          </p>
        </div>
        <Button icon={Plus} onClick={() => setModalState({ open: true, assignment: null })}>
          New assignment
        </Button>
      </div>

      {assignments.length === 0 ? (
        <EmptyState
          title="No assignments yet"
          description="Create an assignment with instructions, optional due date, and max score."
          actionLabel="New assignment"
          onAction={() => setModalState({ open: true, assignment: null })}
        />
      ) : (
        <div className="space-y-3">
          {assignments.map((assignment) => (
            <Card
              key={assignment.id}
              className="flex flex-col md:flex-row md:items-center md:justify-between gap-4"
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    to={PATHS.instructorAssignmentSubmissions(assignment.id)}
                    className="text-h3 font-semibold text-ink hover:text-primary transition-colors truncate"
                  >
                    {assignment.title}
                  </Link>
                  <Badge variant={assignment.isPublished ? 'success' : 'neutral'}>
                    {assignment.isPublished ? 'Published' : 'Draft'}
                  </Badge>
                </div>

                <p className="text-caption text-muted">
                  {assignment.moduleTitle || 'Course-level'}
                </p>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-small text-muted tabular-nums pt-1">
                  <span>
                    {assignment.dueDate
                      ? `Due ${formatDateTime(assignment.dueDate)}`
                      : 'No due date'}
                  </span>
                  <span>Max {assignment.maxScore} pts</span>
                  <span>{pluralize(assignment.submissionCount, 'submission')}</span>
                  <span>{assignment.gradedCount} graded</span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 flex-wrap">
                <Button
                  as={Link}
                  to={PATHS.instructorAssignmentSubmissions(assignment.id)}
                  variant="secondary"
                  size="sm"
                  icon={ClipboardList}
                >
                  Submissions
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  icon={Pencil}
                  onClick={() => setModalState({ open: true, assignment })}
                >
                  Edit
                </Button>
                <ActionMenu
                  ariaLabel={`Actions for ${assignment.title}`}
                  items={[
                    assignment.isPublished
                      ? {
                          id: 'unpublish',
                          label: 'Unpublish',
                          icon: GlobeLock,
                          onClick: () =>
                            setConfirmState({
                              open: true,
                              mode: 'unpublish',
                              assignment,
                            }),
                        }
                      : {
                          id: 'publish',
                          label: 'Publish',
                          icon: Globe,
                          onClick: () => publishMut.mutate(assignment.id),
                        },
                    {
                      id: 'delete',
                      label: 'Delete',
                      icon: Trash2,
                      destructive: true,
                      dividerBefore: true,
                      disabled: assignment.submissionCount > 0,
                      onClick: () => setConfirmState({ open: true, mode: 'delete', assignment }),
                    },
                  ]}
                />
              </div>
            </Card>
          ))}
        </div>
      )}

      <AssignmentFormModal
        isOpen={modalState.open}
        onClose={() => setModalState({ open: false, assignment: null })}
        modules={course.modules || []}
        initialAssignment={modalState.assignment}
        loading={createMut.isPending || updateMut.isPending}
        onSubmit={(payload) => {
          if (modalState.assignment) {
            return updateMut.mutateAsync({
              id: modalState.assignment.id,
              payload,
            });
          }
          return createMut.mutateAsync(payload);
        }}
      />

      <ConfirmDialog
        isOpen={confirmState.open}
        onClose={() => setConfirmState({ open: false, mode: null, assignment: null })}
        onConfirm={() => {
          if (!confirmState.assignment) return;
          if (confirmState.mode === 'unpublish') {
            unpublishMut.mutate(confirmState.assignment.id);
          } else if (confirmState.mode === 'delete') {
            deleteMut.mutate(confirmState.assignment.id);
          }
        }}
        title={
          confirmState.mode === 'delete'
            ? `Delete "${confirmState.assignment?.title}"?`
            : `Unpublish "${confirmState.assignment?.title}"?`
        }
        description={
          confirmState.mode === 'delete'
            ? 'This assignment will be permanently removed.'
            : 'Students will no longer see this assignment while it is a draft.'
        }
        confirmLabel={confirmState.mode === 'delete' ? 'Delete assignment' : 'Unpublish'}
        variant={confirmState.mode === 'delete' ? 'trash' : 'info'}
        destructive={confirmState.mode === 'delete'}
        loading={unpublishMut.isPending || deleteMut.isPending}
      />
    </div>
  );
}
