import { CourseCard } from './CourseCard.jsx';
import { CourseCardSkeleton } from './CourseCardSkeleton.jsx';

export function CourseGrid({ courses, loading = false, skeletonCount = 6 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
      {loading
        ? Array.from({ length: skeletonCount }).map((_, idx) => <CourseCardSkeleton key={idx} />)
        : courses.map((course) => <CourseCard key={course.id} course={course} />)}
    </div>
  );
}
