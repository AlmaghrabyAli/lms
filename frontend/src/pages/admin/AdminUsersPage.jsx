import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Search, Users } from 'lucide-react';
import { getAdminUsers, updateUserActive, updateUserRole } from '../../api/admin.api.js';
import { getErrorMessage } from '../../api/errors.js';
import { ChangeRoleModal } from '../../components/admin/ChangeRoleModal.jsx';
import { Container } from '../../components/layout/Container.jsx';
import { PageHeader } from '../../components/layout/PageHeader.jsx';
import { Avatar } from '../../components/ui/Avatar.jsx';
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
import { ROLES, ROLE_LIST } from '../../constants/roles.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { useToast } from '../../hooks/useToast.js';
import { formatDate } from '../../utils/dates.js';
import { queryKeys } from '../../utils/query-keys.js';

const ROLE_BADGE_VARIANT = {
  [ROLES.STUDENT]: 'primary',
  [ROLES.INSTRUCTOR]: 'violet',
  [ROLES.ADMIN]: 'admin',
};

export function AdminUsersPage() {
  useDocumentTitle('Users · Admin');
  const { user: currentUser } = useAuth();
  const queryClient = useQueryClient();
  const toast = useToast();

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);

  const [roleModalUser, setRoleModalUser] = useState(null);
  const [activeDialogUser, setActiveDialogUser] = useState(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const queryParams = {
    search: debouncedSearch || undefined,
    role: roleFilter || undefined,
    isActive: statusFilter === '' ? undefined : statusFilter,
    page,
    pageSize: PAGE_SIZES.ADMIN_USERS,
  };

  const usersQuery = useQuery({
    queryKey: queryKeys.adminUsers(queryParams),
    queryFn: () => getAdminUsers(queryParams),
  });

  function invalidateUserCaches() {
    queryClient.invalidateQueries({ queryKey: ['admin-users'] });
    queryClient.invalidateQueries({ queryKey: queryKeys.adminStats });
  }

  const updateRoleMut = useMutation({
    mutationFn: ({ userId, role }) => updateUserRole(userId, role),
    onSuccess: (updated) => {
      invalidateUserCaches();
      setRoleModalUser(null);
      toast.success('Role updated', `${updated.fullName} is now ${updated.role}.`);
    },
  });

  const updateActiveMut = useMutation({
    mutationFn: ({ userId, isActive }) => updateUserActive(userId, isActive),
    onSuccess: (updated) => {
      invalidateUserCaches();
      setActiveDialogUser(null);
      toast.success(
        updated.isActive ? 'User activated' : 'User deactivated',
        `${updated.fullName}'s account status has been updated.`,
      );
    },
    onError: (err) => {
      setActiveDialogUser(null);
      toast.error('Cannot update user status', getErrorMessage(err));
    },
  });

  const hasFilters = Boolean(searchInput || roleFilter || statusFilter !== '');

  function handleClearFilters() {
    setSearchInput('');
    setDebouncedSearch('');
    setRoleFilter('');
    setStatusFilter('');
    setPage(1);
  }

  const data = usersQuery.data;
  const users = data?.items || [];

  const columns = [
    {
      key: 'fullName',
      header: 'User',
      render: (row) => {
        const isSelf = currentUser?.id === row.id;
        return (
          <div className="flex items-center gap-3 min-w-0">
            <Avatar name={row.fullName} size={32} />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="font-semibold text-ink truncate">{row.fullName}</p>
                {isSelf && <Badge variant="neutral">You</Badge>}
              </div>
              <p className="text-caption text-muted truncate">{row.email}</p>
            </div>
          </div>
        );
      },
    },
    {
      key: 'role',
      header: 'Role',
      render: (row) => (
        <Badge variant={ROLE_BADGE_VARIANT[row.role] || 'neutral'}>{row.role}</Badge>
      ),
    },
    {
      key: 'isActive',
      header: 'Status',
      render: (row) => (
        <Badge variant={row.isActive ? 'success' : 'danger'}>
          {row.isActive ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
    {
      key: 'coursesCount',
      header: 'Courses',
      align: 'right',
    },
    {
      key: 'enrollmentsCount',
      header: 'Enrollments',
      align: 'right',
    },
    {
      key: 'createdAt',
      header: 'Joined',
      render: (row) => (
        <span className="text-muted whitespace-nowrap">{formatDate(row.createdAt)}</span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      isAction: true,
      render: (row) => {
        const isSelf = currentUser?.id === row.id;
        return (
          <div className="inline-flex items-center justify-end gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={isSelf}
              title={isSelf ? 'You cannot modify your own account' : undefined}
              onClick={() => setRoleModalUser(row)}
            >
              Change role
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={isSelf}
              title={isSelf ? 'You cannot modify your own account' : undefined}
              onClick={() => setActiveDialogUser(row)}
            >
              {row.isActive ? 'Deactivate' : 'Activate'}
            </Button>
          </div>
        );
      },
    },
  ];

  return (
    <Container className="py-8">
      <PageHeader
        title="Users"
        subtitle="Manage roles and account access across the platform"
        badge={data ? <Badge variant="neutral">{data.totalCount} total</Badge> : undefined}
      />

      <div className="space-y-5">
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          <div className="flex-1 min-w-0">
            <Input
              leftIcon={Search}
              placeholder="Search by name or email"
              aria-label="Search users"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 md:flex items-center gap-3 shrink-0">
            <div className="md:w-44">
              <Select
                aria-label="Filter by role"
                value={roleFilter}
                onChange={(e) => {
                  setRoleFilter(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">All roles</option>
                {ROLE_LIST.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </Select>
            </div>
            <div className="md:w-44">
              <Select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">All statuses</option>
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </Select>
            </div>
          </div>
          {hasFilters && (
            <div className="flex justify-end shrink-0">
              <Button variant="ghost" size="sm" onClick={handleClearFilters}>
                Clear
              </Button>
            </div>
          )}
        </div>

        {usersQuery.isLoading ? (
          <TableSkeleton rows={8} />
        ) : usersQuery.isError ? (
          <ErrorState
            title="Could not load users"
            description={getErrorMessage(usersQuery.error)}
            onRetry={() => usersQuery.refetch()}
          />
        ) : users.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No users match your filters"
            description="Try adjusting your search term, role filter, or active status."
            actionLabel={hasFilters ? 'Clear filters' : undefined}
            actionVariant="secondary"
            onAction={hasFilters ? handleClearFilters : undefined}
          />
        ) : (
          <div className="space-y-4">
            <Table columns={columns} data={users} keyField="id" />
            <Pagination page={data.page} totalPages={data.totalPages} onPageChange={setPage} />
          </div>
        )}
      </div>

      <ChangeRoleModal
        isOpen={Boolean(roleModalUser)}
        onClose={() => setRoleModalUser(null)}
        user={roleModalUser}
        loading={updateRoleMut.isPending}
        onSubmit={(role) => updateRoleMut.mutateAsync({ userId: roleModalUser.id, role })}
      />

      <ConfirmDialog
        isOpen={Boolean(activeDialogUser)}
        onClose={() => setActiveDialogUser(null)}
        onConfirm={() => {
          if (!activeDialogUser) return;
          updateActiveMut.mutate({
            userId: activeDialogUser.id,
            isActive: !activeDialogUser.isActive,
          });
        }}
        title={
          activeDialogUser?.isActive
            ? `Deactivate ${activeDialogUser?.fullName}?`
            : `Activate ${activeDialogUser?.fullName}?`
        }
        description={
          activeDialogUser?.isActive
            ? 'This user will be blocked from signing in and their active session will expire immediately.'
            : 'This user will regain access to sign in with their account.'
        }
        confirmLabel={activeDialogUser?.isActive ? 'Deactivate user' : 'Activate user'}
        destructive={Boolean(activeDialogUser?.isActive)}
        loading={updateActiveMut.isPending}
      />
    </Container>
  );
}
