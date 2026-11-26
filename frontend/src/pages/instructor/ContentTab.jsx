import { useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { getErrorMessage } from '../../api/errors.js';
import {
  createLesson,
  createModule,
  deleteInstructorCourse,
  deleteLesson,
  deleteModule,
  moveLesson,
  moveModule,
  updateInstructorCourse,
  updateLesson,
  updateModule,
} from '../../api/instructor.api.js';
import { LevelBadge } from '../../components/course/LevelBadge.jsx';
import { ThumbnailPlaceholder } from '../../components/course/ThumbnailPlaceholder.jsx';
import { CourseFormModal } from '../../components/instructor/CourseFormModal.jsx';
import { LessonFormModal } from '../../components/instructor/LessonFormModal.jsx';
import { ModuleCard } from '../../components/instructor/ModuleCard.jsx';
import { ModuleFormModal } from '../../components/instructor/ModuleFormModal.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { useToast } from '../../hooks/useToast.js';
import { PATHS } from '../../routes/paths.js';
import { formatDate } from '../../utils/dates.js';
import { pluralize } from '../../utils/format.js';
import { queryKeys } from '../../utils/query-keys.js';

export function ContentTab() {
  const { course } = useOutletContext();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const toast = useToast();

  const [courseModalOpen, setCourseModalOpen] = useState(false);
  const [moduleModal, setModuleModal] = useState({ open: false, module: null });
  const [lessonModal, setLessonModal] = useState({
    open: false,
    moduleId: null,
    lesson: null,
  });
  const [confirmState, setConfirmState] = useState({
    open: false,
    type: null,
    target: null,
  });
  const [movingModuleId, setMovingModuleId] = useState(null);
  const [movingLessonId, setMovingLessonId] = useState(null);

  const modules = course.modules || [];
  const totalLessons = modules.reduce((sum, m) => sum + (m.lessons?.length || 0), 0);

  function invalidateCourse() {
    queryClient.invalidateQueries({ queryKey: queryKeys.instructorCourse(course.id) });
    queryClient.invalidateQueries({ queryKey: ['instructor-courses'] });
    queryClient.invalidateQueries({ queryKey: ['courses'] });
    queryClient.invalidateQueries({ queryKey: queryKeys.categories });
  }

  const updateCourseMut = useMutation({
    mutationFn: (payload) => updateInstructorCourse(course.id, payload),
    onSuccess: () => {
      invalidateCourse();
      setCourseModalOpen(false);
      toast.success('Course updated', 'Course details saved.');
    },
  });

  const deleteCourseMut = useMutation({
    mutationFn: () => deleteInstructorCourse(course.id),
    onSuccess: () => {
      invalidateCourse();
      setConfirmState({ open: false, type: null, target: null });
      toast.success('Course deleted', `"${course.title}" has been removed.`);
      navigate(PATHS.instructorCourses, { replace: true });
    },
    onError: (err) => {
      setConfirmState({ open: false, type: null, target: null });
      toast.error('Cannot delete course', getErrorMessage(err));
    },
  });

  const createModuleMut = useMutation({
    mutationFn: (payload) => createModule(course.id, payload),
    onSuccess: () => {
      invalidateCourse();
      setModuleModal({ open: false, module: null });
      toast.success('Module added');
    },
  });

  const updateModuleMut = useMutation({
    mutationFn: ({ id, payload }) => updateModule(id, payload),
    onSuccess: () => {
      invalidateCourse();
      setModuleModal({ open: false, module: null });
      toast.success('Module renamed');
    },
  });

  const deleteModuleMut = useMutation({
    mutationFn: (moduleId) => deleteModule(moduleId),
    onSuccess: () => {
      invalidateCourse();
      setConfirmState({ open: false, type: null, target: null });
      toast.success('Module deleted');
    },
    onError: (err) => {
      setConfirmState({ open: false, type: null, target: null });
      toast.error('Cannot delete module', getErrorMessage(err));
    },
  });

  const moveModuleMut = useMutation({
    mutationFn: ({ id, direction }) => moveModule(id, direction),
    onMutate: ({ id }) => setMovingModuleId(id),
    onSettled: () => setMovingModuleId(null),
    onSuccess: () => invalidateCourse(),
    onError: (err) => toast.error('Could not reorder module', getErrorMessage(err)),
  });

  const createLessonMut = useMutation({
    mutationFn: ({ moduleId, payload }) => createLesson(moduleId, payload),
    onSuccess: () => {
      invalidateCourse();
      setLessonModal({ open: false, moduleId: null, lesson: null });
      toast.success('Lesson added');
    },
  });

  const updateLessonMut = useMutation({
    mutationFn: ({ lessonId, payload }) => updateLesson(lessonId, payload),
    onSuccess: () => {
      invalidateCourse();
      setLessonModal({ open: false, moduleId: null, lesson: null });
      toast.success('Lesson updated');
    },
  });

  const deleteLessonMut = useMutation({
    mutationFn: (lessonId) => deleteLesson(lessonId),
    onSuccess: () => {
      invalidateCourse();
      setConfirmState({ open: false, type: null, target: null });
      toast.success('Lesson deleted');
    },
    onError: (err) => {
      setConfirmState({ open: false, type: null, target: null });
      toast.error('Cannot delete lesson', getErrorMessage(err));
    },
  });

  const moveLessonMut = useMutation({
    mutationFn: ({ id, direction }) => moveLesson(id, direction),
    onMutate: ({ id }) => setMovingLessonId(id),
    onSettled: () => setMovingLessonId(null),
    onSuccess: () => invalidateCourse(),
    onError: (err) => toast.error('Could not reorder lesson', getErrorMessage(err)),
  });

  const confirmBusy =
    deleteCourseMut.isPending || deleteModuleMut.isPending || deleteLessonMut.isPending;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-h2 font-semibold text-ink">Curriculum</h2>
            <p className="text-small text-muted mt-0.5 tabular-nums">
              {pluralize(modules.length, 'module')} · {pluralize(totalLessons, 'lesson')}
            </p>
          </div>
          <Button icon={Plus} onClick={() => setModuleModal({ open: true, module: null })}>
            Add module
          </Button>
        </div>

        {modules.length === 0 ? (
          <EmptyState
            title="No modules yet"
            description="Organize your course into modules and add video, text, or link lessons before publishing."
            actionLabel="Add first module"
            onAction={() => setModuleModal({ open: true, module: null })}
          />
        ) : (
          <div className="space-y-4">
            {modules.map((mod, idx) => (
              <ModuleCard
                key={mod.id}
                module={mod}
                index={idx}
                totalModules={modules.length}
                movingModuleId={movingModuleId}
                movingLessonId={movingLessonId}
                onMoveModule={(id, direction) => moveModuleMut.mutate({ id, direction })}
                onEditModule={(m) => setModuleModal({ open: true, module: m })}
                onDeleteModule={(m) => setConfirmState({ open: true, type: 'module', target: m })}
                onAddLesson={(m) => setLessonModal({ open: true, moduleId: m.id, lesson: null })}
                onMoveLesson={(id, direction) => moveLessonMut.mutate({ id, direction })}
                onEditLesson={(m, lesson) => setLessonModal({ open: true, moduleId: m.id, lesson })}
                onDeleteLesson={(_m, lesson) =>
                  setConfirmState({ open: true, type: 'lesson', target: lesson })
                }
              />
            ))}
          </div>
        )}
      </div>

      <aside className="lg:col-span-4 lg:sticky lg:top-24">
        <Card padding={false} className="overflow-hidden">
          <ThumbnailPlaceholder thumbnailUrl={course.thumbnailUrl} title={course.title} />

          <div className="p-5 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <LevelBadge level={course.level} />
              <span className="text-caption font-medium text-muted">{course.category}</span>
            </div>

            <p className="text-small text-muted leading-6 break-words">{course.description}</p>

            <dl className="grid grid-cols-2 gap-3 pt-3 border-t border-line text-small">
              <div>
                <dt className="text-caption text-muted">Created</dt>
                <dd className="font-medium text-ink mt-0.5">{formatDate(course.createdAt)}</dd>
              </div>
              <div>
                <dt className="text-caption text-muted">Updated</dt>
                <dd className="font-medium text-ink mt-0.5">{formatDate(course.updatedAt)}</dd>
              </div>
            </dl>

            <div className="pt-2 space-y-2">
              <Button
                variant="secondary"
                fullWidth
                icon={Pencil}
                onClick={() => setCourseModalOpen(true)}
              >
                Edit details
              </Button>
              {!course.isPublished && (
                <Button
                  variant="danger"
                  fullWidth
                  icon={Trash2}
                  onClick={() => setConfirmState({ open: true, type: 'course', target: course })}
                >
                  Delete course
                </Button>
              )}
            </div>
          </div>
        </Card>
      </aside>

      <CourseFormModal
        isOpen={courseModalOpen}
        onClose={() => setCourseModalOpen(false)}
        initialCourse={course}
        loading={updateCourseMut.isPending}
        onSubmit={(payload) => updateCourseMut.mutateAsync(payload)}
      />

      <ModuleFormModal
        isOpen={moduleModal.open}
        onClose={() => setModuleModal({ open: false, module: null })}
        initialModule={moduleModal.module}
        loading={createModuleMut.isPending || updateModuleMut.isPending}
        onSubmit={(payload) => {
          if (moduleModal.module) {
            return updateModuleMut.mutateAsync({
              id: moduleModal.module.id,
              payload,
            });
          }
          return createModuleMut.mutateAsync(payload);
        }}
      />

      <LessonFormModal
        isOpen={lessonModal.open}
        onClose={() => setLessonModal({ open: false, moduleId: null, lesson: null })}
        initialLesson={lessonModal.lesson}
        loading={createLessonMut.isPending || updateLessonMut.isPending}
        onSubmit={(payload) => {
          if (lessonModal.lesson) {
            return updateLessonMut.mutateAsync({
              lessonId: lessonModal.lesson.id,
              payload,
            });
          }
          return createLessonMut.mutateAsync({
            moduleId: lessonModal.moduleId,
            payload,
          });
        }}
      />

      <ConfirmDialog
        isOpen={confirmState.open}
        onClose={() => setConfirmState({ open: false, type: null, target: null })}
        onConfirm={() => {
          if (!confirmState.target) return;
          if (confirmState.type === 'module') {
            deleteModuleMut.mutate(confirmState.target.id);
          } else if (confirmState.type === 'lesson') {
            deleteLessonMut.mutate(confirmState.target.id);
          } else if (confirmState.type === 'course') {
            deleteCourseMut.mutate();
          }
        }}
        title={
          confirmState.type === 'course'
            ? `Delete "${confirmState.target?.title}"?`
            : confirmState.type === 'module'
              ? `Delete module "${confirmState.target?.title}"?`
              : `Delete lesson "${confirmState.target?.title}"?`
        }
        description={
          confirmState.type === 'course'
            ? 'This permanently removes this draft course and all modules, lessons, quizzes, and assignments inside it.'
            : confirmState.type === 'module'
              ? 'All lessons in this module will also be removed. Linked quizzes or assignments become course-level.'
              : 'This lesson will be permanently removed from the module.'
        }
        confirmLabel={
          confirmState.type === 'course'
            ? 'Delete course'
            : confirmState.type === 'module'
              ? 'Delete module'
              : 'Delete lesson'
        }
        variant="trash"
        destructive
        loading={confirmBusy}
      />
    </div>
  );
}
