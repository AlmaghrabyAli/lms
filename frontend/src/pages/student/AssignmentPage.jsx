import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ClipboardList } from 'lucide-react';
import { getAssignment, submitAssignment } from '../../api/assignments.api.js';
import { getErrorMessage, normalizeError } from '../../api/errors.js';
import { getCourseLearn } from '../../api/learning.api.js';
import { AssignmentDetails } from '../../components/assignment/AssignmentDetails.jsx';
import { SubmissionForm } from '../../components/assignment/SubmissionForm.jsx';
import { SubmissionView } from '../../components/assignment/SubmissionView.jsx';
import { Container } from '../../components/layout/Container.jsx';
import { PageHeader } from '../../components/layout/PageHeader.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { ErrorState } from '../../components/ui/ErrorState.jsx';
import { InlineAlert } from '../../components/ui/InlineAlert.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { ROLES } from '../../constants/roles.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { useToast } from '../../hooks/useToast.js';
import { PATHS } from '../../routes/paths.js';
import { roleHome } from '../../routes/roleHome.js';
import { queryKeys } from '../../utils/query-keys.js';
import { isPositiveIntParam } from '../../utils/validation.js';

export function AssignmentPage() {
  const { assignmentId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const toast = useToast();
  const { role } = useAuth();
  const isPreviewMode = role !== ROLES.STUDENT;
  const validAssignmentId = isPositiveIntParam(assignmentId);

  const [isEditing, setIsEditing] = useState(false);

  const assignmentQuery = useQuery({
    queryKey: queryKeys.assignment(assignmentId),
    queryFn: () => getAssignment(assignmentId),
    enabled: validAssignmentId,
  });

  const assignment = assignmentQuery.data;
  useDocumentTitle(assignment?.title || 'Assignment');

  const courseQuery = useQuery({
    queryKey: queryKeys.learn(assignment?.courseId),
    queryFn: () => getCourseLearn(assignment.courseId),
    enabled: Boolean(assignment?.courseId),
  });

  const submitMutation = useMutation({
    mutationFn: (payload) => submitAssignment(assignmentId, payload),
    onSuccess: (submission) => {
      setIsEditing(false);
      queryClient.setQueryData(queryKeys.assignment(assignmentId), (prev) =>
        prev
          ? {
              ...prev,
              status: submission.gradedAt ? 'Graded' : 'Submitted',
              mySubmission: submission,
            }
          : prev,
      );
      if (assignment?.courseId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.assignments(assignment.courseId),
        });
      }
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
      queryClient.invalidateQueries({ queryKey: queryKeys.grades });
      toast.success('Submission saved', 'Your work has been submitted.');
    },
    onError: (err) => {
      const normalized = normalizeError(err);
      if (normalized.status === 409) {
        setIsEditing(false);
        queryClient.invalidateQueries({
          queryKey: queryKeys.assignment(assignmentId),
        });
        toast.error('Submission locked', getErrorMessage(err));
      }
    },
  });

  if (!validAssignmentId) {
    return (
      <div className="py-12">
        <Container>
          <ErrorState
            title="Invalid assignment link"
            description="The assignment ID in this URL is not valid."
            secondaryLabel="Back to home"
            onSecondary={() => navigate(roleHome(role))}
          />
        </Container>
      </div>
    );
  }

  if (assignmentQuery.isLoading) {
    return (
      <div className="py-8">
        <Container className="space-y-6">
          <Skeleton className="h-5 w-56" />
          <Skeleton className="h-9 w-72" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-6">
              <Skeleton className="h-44 w-full rounded-card" />
              <Skeleton className="h-72 w-full rounded-card" />
            </div>
            <div className="lg:col-span-4">
              <Skeleton className="h-60 w-full rounded-card" />
            </div>
          </div>
        </Container>
      </div>
    );
  }

  if (assignmentQuery.isError) {
    const normalized = normalizeError(assignmentQuery.error);
    const is403 = normalized.status === 403;
    const is404 = normalized.status === 404;

    return (
      <div className="py-12">
        <Container>
          <ErrorState
            title={
              is403
                ? normalized.title ||
                  (isPreviewMode ? 'Access denied' : 'You are not enrolled in this course')
                : is404
                  ? 'Assignment not found'
                  : 'Could not load assignment'
            }
            description={getErrorMessage(assignmentQuery.error)}
            onRetry={is403 || is404 ? undefined : () => assignmentQuery.refetch()}
            secondaryLabel="Back to home"
            onSecondary={() => navigate(roleHome(role))}
          />
        </Container>
      </div>
    );
  }

  const courseTitle = courseQuery.data?.title || 'Course';
  const isGraded = assignment.status === 'Graded';
  const isSubmitted = assignment.status === 'Submitted';

  return (
    <div className="py-8">
      <Container>
        <PageHeader
          breadcrumbs={[
            { label: courseTitle, to: PATHS.learn(assignment.courseId) },
            { label: assignment.title },
          ]}
          title={assignment.title}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-6">
            {isPreviewMode && (
              <InlineAlert variant="info">
                Preview mode: only students can complete lessons, take quizzes and submit
                assignments.
              </InlineAlert>
            )}

            <Card className="space-y-3">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-control bg-primary-tint text-primary inline-flex items-center justify-center shrink-0">
                  <ClipboardList className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <h2 className="text-h3 font-semibold text-ink">Instructions</h2>
              </div>
              <p className="text-body text-ink whitespace-pre-wrap leading-7">
                {assignment.instructions}
              </p>
            </Card>

            {!isPreviewMode && (
              <>
                {(assignment.status === 'NotSubmitted' || isEditing) && (
                  <SubmissionForm
                    initialSubmission={assignment.mySubmission}
                    isEditing={isEditing}
                    onCancel={() => setIsEditing(false)}
                    onSubmitWork={(payload) => submitMutation.mutateAsync(payload)}
                    isSubmitting={submitMutation.isPending}
                  />
                )}

                {(isSubmitted || isGraded) && !isEditing && assignment.mySubmission && (
                  <SubmissionView
                    submission={assignment.mySubmission}
                    isGraded={isGraded}
                    isPreviewMode={isPreviewMode}
                    onEdit={() => setIsEditing(true)}
                  />
                )}
              </>
            )}
          </div>

          <aside className="lg:col-span-4">
            <AssignmentDetails assignment={assignment} courseTitle={courseTitle} />
          </aside>
        </div>
      </Container>
    </div>
  );
}
