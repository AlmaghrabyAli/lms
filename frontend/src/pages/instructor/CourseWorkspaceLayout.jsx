import { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  BookOpen,
  ClipboardCheck,
  ExternalLink,
  FileSpreadsheet,
  Globe,
  GlobeLock,
  Play,
  Users,
} from 'lucide-react';
import { getErrorMessage, normalizeError } from '../../api/errors.js';
import {
  getInstructorCourse,
  publishInstructorCourse,
  unpublishInstructorCourse,
} from '../../api/instructor.api.js';
import { Container } from '../../components/layout/Container.jsx';
import { PageHeader } from '../../components/layout/PageHeader.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx';
import { ErrorState } from '../../components/ui/ErrorState.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { Tabs } from '../../components/ui/Tabs.jsx';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { useToast } from '../../hooks/useToast.js';
import { PATHS } from '../../routes/paths.js';
import { queryKeys } from '../../utils/query-keys.js';
import { isPositiveIntParam } from '../../utils/validation.js';

export function CourseWorkspaceLayout() {
  const { courseId } = useParams();
  const validCourseId = isPositiveIntParam(courseId);
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const toast = useToast();
  const [unpublishOpen, setUnpublishOpen] = useState(false);

  const courseQuery = useQuery({
    queryKey: queryKeys.instructorCourse(courseId),
    queryFn: () => getInstructorCourse(courseId),
    enabled: validCourseId,
  });

  const course = courseQuery.data;
  useDocumentTitle(course ? `${course.title} · Manage course` : 'Manage course');

  function invalidateAll() {
    queryClient.invalidateQueries({ queryKey: queryKeys.instructorCourse(courseId) });
    queryClient.invalidateQueries({ queryKey: ['instructor-courses'] });
    queryClient.invalidateQueries({ queryKey: ['courses'] });
    queryClient.invalidateQueries({ queryKey: queryKeys.categories });
  }

  const publishMutation = useMutation({
    mutationFn: () => publishInstructorCourse(courseId),
    onSuccess: (updated) => {
      invalidateAll();
      toast.success('Course published', `"${updated.title}" is now live in the catalog.`);
    },
    onError: (err) => {
      toast.error('Cannot publish course', getErrorMessage(err));
    },
  });

  const unpublishMutation = useMutation({
    mutationFn: () => unpublishInstructorCourse(courseId),
    onSuccess: (updated) => {
      invalidateAll();
      setUnpublishOpen(false);
      toast.info('Course unpublished', `"${updated.title}" is now a draft.`);
    },
    onError: (err) => {
      setUnpublishOpen(false);
      toast.error('Cannot unpublish course', getErrorMessage(err));
    },
  });

  if (!validCourseId) {
    return (
      <Container className="py-8">
        <ErrorState
          title="Invalid course URL"
          description="The requested course ID is not valid."
          secondaryLabel="Back to My courses"
          onSecondary={() => navigate(PATHS.instructorCourses)}
        />
      </Container>
    );
  }

  if (courseQuery.isLoading) {
    return (
      <Container className="py-8 space-y-6">
        <Skeleton className="h-5 w-48" />
        <Skeleton className="h-10 w-80 max-w-full" />
        <Skeleton className="h-11 w-full" />
        <Skeleton className="h-64 w-full" />
      </Container>
    );
  }

  if (courseQuery.isError || !course) {
    const errStatus = normalizeError(courseQuery.error).status;
    const isMissing = !courseQuery.error || errStatus === 404 || errStatus === 403;
    return (
      <Container className="py-8">
        <ErrorState
          title={
            errStatus === 403
              ? 'Access denied'
              : isMissing
                ? 'Course not found'
                : 'Could not load course'
          }
          description={
            courseQuery.error
              ? getErrorMessage(courseQuery.error)
              : 'This course does not exist or belongs to another instructor.'
          }
          onRetry={isMissing ? undefined : () => courseQuery.refetch()}
          secondaryLabel="Back to My courses"
          onSecondary={() => navigate(PATHS.instructorCourses)}
        />
      </Container>
    );
  }

  const basePath = PATHS.instructorCourse(courseId);
  const subPath = location.pathname.replace(/\/+$/, '');
  let activeTab = 'content';
  if (subPath.endsWith('/quizzes')) activeTab = 'quizzes';
  else if (subPath.endsWith('/assignments')) activeTab = 'assignments';
  else if (subPath.endsWith('/students')) activeTab = 'students';

  const tabs = [
    { id: 'content', label: 'Content', icon: BookOpen },
    { id: 'quizzes', label: 'Quizzes', icon: ClipboardCheck },
    { id: 'assignments', label: 'Assignments', icon: FileSpreadsheet },
    { id: 'students', label: 'Students', icon: Users },
  ];

  function handleTabChange(nextId) {
    if (nextId === 'content') navigate(basePath);
    else navigate(`${basePath}/${nextId}`);
  }

  return (
    <Container className="py-8">
      <PageHeader
        breadcrumbs={[
          { label: 'My courses', to: PATHS.instructorCourses },
          { label: course.title },
        ]}
        title={course.title}
        badge={
          <Badge variant={course.isPublished ? 'success' : 'neutral'}>
            {course.isPublished ? 'Published' : 'Draft'}
          </Badge>
        }
        actions={
          <>
            {course.isPublished && (
              <>
                <Button as={Link} to={PATHS.learn(course.id)} variant="secondary" icon={Play}>
                  Preview player
                </Button>
                <Button
                  as={Link}
                  to={PATHS.course(course.slug)}
                  variant="secondary"
                  icon={ExternalLink}
                >
                  View public page
                </Button>
              </>
            )}
            {course.isPublished ? (
              <Button variant="secondary" icon={GlobeLock} onClick={() => setUnpublishOpen(true)}>
                Unpublish
              </Button>
            ) : (
              <Button
                variant="primary"
                icon={Globe}
                loading={publishMutation.isPending}
                onClick={() => publishMutation.mutate()}
              >
                Publish course
              </Button>
            )}
          </>
        }
      />

      <Tabs tabs={tabs} activeTab={activeTab} onChange={handleTabChange} className="mb-8" />

      <Outlet context={{ course, refetchCourse: courseQuery.refetch }} />

      <ConfirmDialog
        isOpen={unpublishOpen}
        onClose={() => setUnpublishOpen(false)}
        onConfirm={() => unpublishMutation.mutate()}
        title={`Unpublish "${course.title}"?`}
        description="It will be hidden from the public catalog until you publish it again."
        confirmLabel="Unpublish"
        loading={unpublishMutation.isPending}
      />
    </Container>
  );
}
