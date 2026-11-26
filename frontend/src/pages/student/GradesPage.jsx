import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ClipboardList, HelpCircle } from 'lucide-react';
import { getErrorMessage } from '../../api/errors.js';
import { getGrades } from '../../api/me.api.js';
import { Container } from '../../components/layout/Container.jsx';
import { PageHeader } from '../../components/layout/PageHeader.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { ErrorState } from '../../components/ui/ErrorState.jsx';
import { Modal } from '../../components/ui/Modal.jsx';
import { TableSkeleton } from '../../components/ui/Skeleton.jsx';
import { Table } from '../../components/ui/Table.jsx';
import { Tabs } from '../../components/ui/Tabs.jsx';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { PATHS } from '../../routes/paths.js';
import { formatDate, formatDateTime } from '../../utils/dates.js';
import { formatScore, truncateText } from '../../utils/format.js';
import { queryKeys } from '../../utils/query-keys.js';

export function GradesPage() {
  useDocumentTitle('My grades');
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('assignments');
  const [selectedFeedback, setSelectedFeedback] = useState(null);

  const gradesQuery = useQuery({
    queryKey: queryKeys.grades,
    queryFn: getGrades,
  });

  const assignments = gradesQuery.data?.assignments || [];
  const quizzes = gradesQuery.data?.quizzes || [];

  const assignmentColumns = [
    {
      key: 'assignment',
      header: 'Assignment',
      render: (row) => (
        <div className="min-w-0">
          <p className="font-semibold text-ink">{row.assignmentTitle}</p>
          <p className="text-caption text-muted">{row.courseTitle}</p>
        </div>
      ),
    },
    {
      key: 'submittedAt',
      header: 'Submitted',
      render: (row) => (
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-ink whitespace-nowrap">{formatDate(row.submittedAt)}</span>
          {row.isLate && <Badge variant="danger">Late</Badge>}
        </div>
      ),
    },
    {
      key: 'score',
      header: 'Score',
      render: (row) =>
        row.gradedAt !== null && row.score !== null ? (
          <span className="font-semibold text-success-ink whitespace-nowrap">
            {formatScore(row.score, row.maxScore)}
          </span>
        ) : (
          <Badge variant="neutral">Pending</Badge>
        ),
    },
    {
      key: 'feedback',
      header: 'Feedback',
      mobileFullWidth: true,
      render: (row) => {
        if (!row.feedback) {
          return <span className="text-muted">—</span>;
        }
        return (
          <div className="flex items-center gap-2 max-w-[260px]">
            <span className="text-muted truncate">{truncateText(row.feedback, 60)}</span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedFeedback(row);
              }}
              aria-label={`View feedback for ${row.assignmentTitle}`}
              className="text-small font-semibold text-primary hover:underline shrink-0 cursor-pointer"
            >
              View
            </button>
          </div>
        );
      },
    },
    {
      key: 'gradedAt',
      header: 'Graded',
      render: (row) =>
        row.gradedAt ? (
          <span className="text-muted whitespace-nowrap">{formatDate(row.gradedAt)}</span>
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
        <Link
          to={PATHS.assignment(row.assignmentId)}
          onClick={(e) => e.stopPropagation()}
          className="text-small font-semibold text-primary hover:underline whitespace-nowrap"
        >
          Open
        </Link>
      ),
    },
  ];

  const quizColumns = [
    {
      key: 'quiz',
      header: 'Quiz',
      render: (row) => (
        <div className="min-w-0">
          <p className="font-semibold text-ink">{row.quizTitle}</p>
          <p className="text-caption text-muted">{row.courseTitle}</p>
        </div>
      ),
    },
    {
      key: 'attemptsUsed',
      header: 'Attempts',
      render: (row) => <span className="text-ink">{row.attemptsUsed}</span>,
    },
    {
      key: 'bestScorePercent',
      header: 'Best score',
      render: (row) => (
        <span className="font-semibold text-ink">
          {row.bestScorePercent !== null ? `${row.bestScorePercent}%` : '—'}
        </span>
      ),
    },
    {
      key: 'passed',
      header: 'Result',
      render: (row) => {
        if (row.passed) {
          return <Badge variant="success">Passed</Badge>;
        }
        if (row.attemptsUsed > 0 && row.bestScorePercent === null) {
          return <Badge variant="primary">In progress</Badge>;
        }
        return <Badge variant="danger">Failed</Badge>;
      },
    },
    {
      key: 'lastSubmittedAt',
      header: 'Last attempt',
      render: (row) => (
        <span className="text-muted whitespace-nowrap">
          {row.lastSubmittedAt ? formatDate(row.lastSubmittedAt) : '—'}
        </span>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      align: 'right',
      isAction: true,
      render: (row) => (
        <Link
          to={PATHS.quiz(row.quizId)}
          onClick={(e) => e.stopPropagation()}
          className="text-small font-semibold text-primary hover:underline whitespace-nowrap"
        >
          Open
        </Link>
      ),
    },
  ];

  return (
    <div className="py-8">
      <Container className="space-y-6">
        <PageHeader
          title="My grades"
          subtitle="Your assignment scores and quiz results"
          className="mb-0"
        />

        {gradesQuery.isLoading ? (
          <div className="space-y-6">
            <TableSkeleton rows={4} />
          </div>
        ) : gradesQuery.isError ? (
          <ErrorState
            title="Could not load your grades"
            description={getErrorMessage(gradesQuery.error)}
            onRetry={() => gradesQuery.refetch()}
          />
        ) : (
          <>
            <Tabs
              activeTab={activeTab}
              onChange={setActiveTab}
              tabs={[
                {
                  id: 'assignments',
                  label: 'Assignments',
                  icon: ClipboardList,
                  count: assignments.length,
                },
                {
                  id: 'quizzes',
                  label: 'Quizzes',
                  icon: HelpCircle,
                  count: quizzes.length,
                },
              ]}
            />

            {activeTab === 'assignments' ? (
              assignments.length === 0 ? (
                <EmptyState
                  icon={ClipboardList}
                  title="No submissions yet"
                  description="Your assignment scores and instructor feedback will appear here once you submit work."
                  actionLabel="Browse courses"
                  onAction={() => navigate(PATHS.home)}
                />
              ) : (
                <Table
                  columns={assignmentColumns}
                  data={assignments}
                  keyField="submissionId"
                  onRowClick={(row) => navigate(PATHS.assignment(row.assignmentId))}
                />
              )
            ) : quizzes.length === 0 ? (
              <EmptyState
                icon={HelpCircle}
                title="No quiz results yet"
                description="Take a quiz in one of your courses to see your scores here."
                actionLabel="Go to my learning"
                onAction={() => navigate(PATHS.myLearning)}
              />
            ) : (
              <Table
                columns={quizColumns}
                data={quizzes}
                keyField="quizId"
                onRowClick={(row) => navigate(PATHS.quiz(row.quizId))}
              />
            )}
          </>
        )}

        <Modal
          isOpen={Boolean(selectedFeedback)}
          onClose={() => setSelectedFeedback(null)}
          title={selectedFeedback?.assignmentTitle || 'Instructor feedback'}
          size={520}
          footer={
            <div className="flex items-center justify-end gap-3 w-full">
              {selectedFeedback && (
                <Button
                  as={Link}
                  to={PATHS.assignment(selectedFeedback.assignmentId)}
                  onClick={() => setSelectedFeedback(null)}
                  variant="secondary"
                >
                  Open assignment
                </Button>
              )}
              <Button variant="primary" onClick={() => setSelectedFeedback(null)}>
                Close
              </Button>
            </div>
          }
        >
          {selectedFeedback && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 p-3.5 rounded-control bg-surface border border-line tabular-nums">
                <div>
                  <p className="text-caption text-muted">Score</p>
                  <p className="text-h3 font-semibold text-success-ink">
                    {formatScore(selectedFeedback.score, selectedFeedback.maxScore)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-caption text-muted">Graded on</p>
                  <p className="text-small font-medium text-ink">
                    {formatDateTime(selectedFeedback.gradedAt)}
                  </p>
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="text-small font-semibold text-ink">Feedback</p>
                <p className="text-body text-ink whitespace-pre-wrap leading-7">
                  {selectedFeedback.feedback}
                </p>
              </div>
            </div>
          )}
        </Modal>
      </Container>
    </div>
  );
}
