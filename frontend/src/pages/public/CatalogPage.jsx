import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { BookOpen, Search } from 'lucide-react';
import { getCategories, getCourses } from '../../api/courses.api.js';
import { getErrorMessage } from '../../api/errors.js';
import { CourseGrid } from '../../components/course/CourseGrid.jsx';
import { Container } from '../../components/layout/Container.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { ErrorState } from '../../components/ui/ErrorState.jsx';
import { Pagination } from '../../components/ui/Pagination.jsx';
import { SegmentedControl } from '../../components/ui/SegmentedControl.jsx';
import { Select } from '../../components/ui/Select.jsx';
import { COURSE_LEVELS } from '../../constants/roles.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { buildCatalogSearchParams, parseCatalogParams } from '../../utils/catalogParams.js';
import { pluralize } from '../../utils/format.js';
import { queryKeys } from '../../utils/query-keys.js';

const LEVEL_OPTIONS = [
  { label: 'All', value: '' },
  ...COURSE_LEVELS.map((lvl) => ({ label: lvl, value: lvl })),
];

export function CatalogPage() {
  useDocumentTitle('Courses');

  const [searchParams, setSearchParams] = useSearchParams();
  const queryParams = parseCatalogParams(searchParams);
  const { search: searchParam, category: categoryParam, level: levelParam } = queryParams;

  const [searchInput, setSearchInput] = useState(searchParam);
  const [prevSearchParam, setPrevSearchParam] = useState(searchParam);
  const headingRef = useRef(null);
  const gridTopRef = useRef(null);

  if (searchParam !== prevSearchParam) {
    setPrevSearchParam(searchParam);
    setSearchInput(searchParam);
  }

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  const categoriesQuery = useQuery({
    queryKey: queryKeys.categories,
    queryFn: getCategories,
  });

  const coursesQuery = useQuery({
    queryKey: queryKeys.courses(queryParams),
    queryFn: () => getCourses(queryParams),
    placeholderData: keepPreviousData,
  });

  function updateFilters(updates) {
    setSearchParams(buildCatalogSearchParams(searchParams, updates));
  }

  function handleSearchSubmit(e) {
    e.preventDefault();
    updateFilters({ search: searchInput.trim(), page: '' });
  }

  function handleClearFilters() {
    setSearchInput('');
    setSearchParams({});
  }

  function handlePageChange(nextPage) {
    updateFilters({ page: nextPage > 1 ? nextPage : '' });
    gridTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  const hasActiveFilters = Boolean(searchParam || categoryParam || levelParam);
  const data = coursesQuery.data;
  const items = data?.items || [];
  const totalCount = data?.totalCount ?? 0;

  return (
    <div className="flex-1 flex flex-col bg-white">
      <section className="bg-surface border-b border-line py-12 md:py-16">
        <Container className="text-center">
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="text-[28px] leading-[36px] md:text-display font-bold text-ink focus:outline-none"
          >
            Learn new skills, one lesson at a time
          </h1>
          <p className="text-body text-muted max-w-2xl mx-auto mt-3">
            Browse free courses from our instructors, track your progress, and test yourself with
            quizzes and assignments.
          </p>

          <form
            onSubmit={handleSearchSubmit}
            className="mt-8 max-w-[640px] mx-auto flex items-center gap-2 rounded-control border border-line bg-white p-1.5 pl-3.5 shadow-card focus-within:border-primary focus-within:ring-2 focus-within:ring-primary-border"
            role="search"
          >
            <Search
              className="w-5 h-5 text-subtle shrink-0 pointer-events-none"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Search courses"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search courses by title or description"
              className="flex-1 min-w-0 h-9 bg-transparent text-body text-ink placeholder:text-subtle focus:outline-none"
            />
            <Button type="submit" size="md" className="h-9 px-4 shrink-0">
              Search
            </Button>
          </form>
        </Container>
      </section>

      <section ref={gridTopRef} className="py-8 md:py-10 flex-1">
        <Container className="space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-wrap">
              <div className="w-full sm:w-52">
                <Select
                  aria-label="Filter by category"
                  value={categoryParam}
                  onChange={(e) => updateFilters({ category: e.target.value, page: '' })}
                >
                  <option value="">All categories</option>
                  {(categoriesQuery.data || []).map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </Select>
              </div>

              <SegmentedControl
                ariaLabel="Filter by course level"
                options={LEVEL_OPTIONS}
                value={levelParam}
                onChange={(val) => updateFilters({ level: val, page: '' })}
              />
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-3">
              {!coursesQuery.isLoading && !coursesQuery.isError && (
                <span className="text-small text-muted tabular-nums">
                  {pluralize(totalCount, 'course')}
                </span>
              )}
              {hasActiveFilters && (
                <Button variant="ghost" size="sm" onClick={handleClearFilters}>
                  Clear filters
                </Button>
              )}
            </div>
          </div>

          {coursesQuery.isLoading ? (
            <CourseGrid loading skeletonCount={6} />
          ) : coursesQuery.isError ? (
            <ErrorState
              title="Could not load courses"
              description={getErrorMessage(coursesQuery.error)}
              onRetry={() => coursesQuery.refetch()}
            />
          ) : items.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title={
                hasActiveFilters ? 'No courses match your filters' : 'No courses available yet'
              }
              description={
                hasActiveFilters
                  ? 'Try adjusting your search or clearing the active filters.'
                  : 'Check back soon for new courses from our instructors.'
              }
              actionLabel={hasActiveFilters ? 'Clear filters' : undefined}
              actionVariant="secondary"
              onAction={hasActiveFilters ? handleClearFilters : undefined}
            />
          ) : (
            <>
              <CourseGrid courses={items} />
              <Pagination
                page={data?.page || 1}
                totalPages={data?.totalPages || 0}
                onPageChange={handlePageChange}
              />
            </>
          )}
        </Container>
      </section>
    </div>
  );
}
