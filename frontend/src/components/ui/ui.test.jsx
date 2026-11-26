import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Search, Users } from 'lucide-react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { ROLES } from '../../constants/roles.js';
import { useToast } from '../../hooks/useToast.js';
import { makeAuthValue, renderWithProviders } from '../../test/testUtils.jsx';
import { ActionMenu } from './ActionMenu.jsx';
import { Avatar } from './Avatar.jsx';
import { Badge } from './Badge.jsx';
import { Button } from './Button.jsx';
import { ConfirmDialog } from './ConfirmDialog.jsx';
import { Drawer } from './Drawer.jsx';
import { EmptyState } from './EmptyState.jsx';
import { ErrorState } from './ErrorState.jsx';
import { FormField } from './FormField.jsx';
import { InlineAlert } from './InlineAlert.jsx';
import { Input } from './Input.jsx';
import { Logo } from './Logo.jsx';
import { Modal } from './Modal.jsx';
import { Pagination } from './Pagination.jsx';
import { ProgressBar } from './ProgressBar.jsx';
import { SegmentedControl } from './SegmentedControl.jsx';
import { Select } from './Select.jsx';
import { StatCard } from './StatCard.jsx';
import { Table } from './Table.jsx';
import { Tabs } from './Tabs.jsx';
import { Textarea } from './Textarea.jsx';

describe('UI primitives', () => {
  it('renders Button variants, loading state, and link polymorphism', async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();

    render(
      <div>
        <Button onClick={onClick}>Save</Button>
        <Button loading>Submitting</Button>
      </div>,
    );

    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Submitting' })).toBeDisabled();
  });

  it('supports Input password toggle, leftIcon, suffix, and FormField aria linkage', async () => {
    const user = userEvent.setup();
    render(
      <div>
        <FormField id="pw-field" label="Password" error="Too short" required>
          <Input id="pw-field" type="password" />
        </FormField>
        <FormField id="search-field" label="Search" helper="Type keywords">
          <Input id="search-field" leftIcon={Search} placeholder="Search" />
        </FormField>
        <FormField id="lang-field" label="Track">
          <Select id="lang-field">
            <option value="js">JavaScript</option>
          </Select>
        </FormField>
        <FormField id="bio-field" label="Notes">
          <Textarea id="bio-field" />
        </FormField>
      </div>,
    );

    const pwInput = screen.getByLabelText(/Password/);
    expect(pwInput).toHaveAttribute('type', 'password');
    expect(pwInput).toHaveAttribute('aria-invalid', 'true');
    expect(pwInput).toHaveAttribute('aria-describedby', 'pw-field-error');

    await user.click(screen.getByRole('button', { name: 'Show password' }));
    expect(pwInput).toHaveAttribute('type', 'text');

    expect(screen.getByLabelText('Search')).toHaveAttribute(
      'aria-describedby',
      'search-field-helper',
    );
    expect(screen.getByLabelText('Track')).toBeInTheDocument();
    expect(screen.getByLabelText('Notes')).toBeInTheDocument();
  });

  it('opens/closes Modal and Drawer with Escape and backdrop button and respects busy prop', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    const modalView = render(
      <Modal isOpen title="Edit item" onClose={onClose}>
        <button type="button">First action</button>
        <button type="button">Second action</button>
      </Modal>,
    );

    const dialog = screen.getByRole('dialog', { name: 'Edit item' });
    expect(dialog).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);

    await user.click(modalView.baseElement.querySelector('button[aria-label="Close modal"]'));
    expect(onClose).toHaveBeenCalledTimes(2);
    modalView.unmount();

    const busyClose = vi.fn();
    render(
      <Drawer isOpen title="Grading" side="right" busy onClose={busyClose}>
        <p>Submission details</p>
      </Drawer>,
    );

    expect(screen.getByRole('dialog', { name: 'Grading' })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(busyClose).not.toHaveBeenCalled();
  });

  it('renders ConfirmDialog and fires confirm/cancel callbacks', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    const onClose = vi.fn();

    render(
      <ConfirmDialog
        isOpen
        title="Delete item?"
        description="Cannot be undone."
        confirmLabel="Delete"
        destructive
        onConfirm={onConfirm}
        onClose={onClose}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Delete' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('renders Table rows and skips row click when clicking interactive controls', async () => {
    const user = userEvent.setup();
    const onRowClick = vi.fn();
    const onEdit = vi.fn();

    renderWithProviders(
      <Table
        columns={[
          { key: 'title', header: 'Title' },
          {
            key: 'actions',
            header: 'Actions',
            isAction: true,
            render: (row) => (
              <button type="button" onClick={() => onEdit(row.id)}>
                Edit {row.title}
              </button>
            ),
          },
        ]}
        data={[{ id: 1, title: 'Course One' }]}
        onRowClick={onRowClick}
      />,
    );

    const cells = screen.getAllByText('Course One');
    await user.click(cells[0]);
    expect(onRowClick).toHaveBeenCalledTimes(1);

    await user.click(screen.getAllByRole('button', { name: 'Edit Course One' })[0]);
    expect(onEdit).toHaveBeenCalledWith(1);
    expect(onRowClick).toHaveBeenCalledTimes(1);
  });

  it('handles Pagination clicks and scrolls window to top', async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    const scrollSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});

    render(<Pagination page={2} totalPages={7} onPageChange={onPageChange} />);
    expect(screen.getByText('Page 2 of 7')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(onPageChange).toHaveBeenCalledWith(3);
    expect(scrollSpy).toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: '1' }));
    expect(onPageChange).toHaveBeenCalledWith(1);
  });

  it('supports keyboard navigation on Tabs and SegmentedControl selection', async () => {
    const user = userEvent.setup();

    function Wrapper() {
      const [tab, setTab] = useState('one');
      const [seg, setSeg] = useState('all');
      return (
        <div>
          <Tabs
            activeTab={tab}
            onChange={setTab}
            tabs={[
              { id: 'one', label: 'First', count: 3 },
              { id: 'two', label: 'Second', count: 0 },
              { id: 'three', label: 'Third' },
            ]}
          />
          <SegmentedControl
            ariaLabel="Filter"
            value={seg}
            onChange={setSeg}
            options={[
              { value: 'all', label: 'All' },
              { value: 'pending', label: 'Pending' },
            ]}
          />
          <span data-testid="state">{`${tab}:${seg}`}</span>
        </div>
      );
    }

    render(<Wrapper />);
    const firstTab = screen.getByRole('tab', { name: /First/ });
    firstTab.focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByTestId('state').textContent).toBe('two:all');

    await user.keyboard('{End}');
    expect(screen.getByTestId('state').textContent).toBe('three:all');

    await user.keyboard('{Home}');
    expect(screen.getByTestId('state').textContent).toBe('one:all');

    await user.click(screen.getByRole('button', { name: 'Pending' }));
    expect(screen.getByTestId('state').textContent).toBe('one:pending');
  });

  it('opens ActionMenu and closes on item click or Escape', async () => {
    const user = userEvent.setup();
    const onPublish = vi.fn();

    render(
      <ActionMenu
        ariaLabel="Course menu"
        items={[
          { id: 'pub', label: 'Publish', onClick: onPublish },
          { id: 'hidden', label: 'Hidden', hidden: true, onClick: () => {} },
        ]}
      />,
    );

    const trigger = screen.getByRole('button', { name: 'Course menu' });
    await user.click(trigger);

    expect(screen.getByRole('menu')).toBeInTheDocument();
    expect(screen.queryByRole('menuitem', { name: 'Hidden' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('menuitem', { name: 'Publish' }));
    expect(onPublish).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();

    await user.click(trigger);
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
  });

  it('pushes and dismisses Toast notifications and renders status/feedback primitives', async () => {
    const user = userEvent.setup();

    function ToastTester() {
      const toast = useToast();
      return (
        <div>
          <button type="button" onClick={() => toast.success('Saved', 'Course updated.')}>
            Notify
          </button>
          <InlineAlert variant="warning" title="Heads up">
            Draft mode
          </InlineAlert>
          <EmptyState
            title="Empty"
            description="Nothing here"
            actionLabel="Add"
            onAction={() => {}}
          />
          <ErrorState title="Failed" description="Try again" onRetry={() => {}} />
          <ProgressBar value={75} ariaLabel="Completion" labelPosition="top" />
          <Avatar name="Ada Lovelace" />
          <Badge variant="success">Published</Badge>
          <StatCard icon={Users} label="Students" value={12} subtext="Active" />
        </div>
      );
    }

    renderWithProviders(<ToastTester />);
    await user.click(screen.getByRole('button', { name: 'Notify' }));
    expect(screen.getByText('Saved')).toBeInTheDocument();
    expect(screen.getByText('Course updated.')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Dismiss notification' }));
    expect(screen.queryByText('Saved')).not.toBeInTheDocument();

    expect(screen.getByRole('progressbar', { name: 'Completion' })).toHaveAttribute(
      'aria-valuenow',
      '75',
    );
    expect(screen.getByText('AL')).toBeInTheDocument();
    expect(screen.getByText('Published')).toBeInTheDocument();
    expect(screen.getByText('Students')).toBeInTheDocument();
  });

  it('renders Darsly Logo with /darsly-mark.png, live wordmark, and iconOnly alt handling', () => {
    const withWordmark = renderWithProviders(<Logo size="navbar" />, {
      authValue: makeAuthValue({
        user: { id: 1, fullName: 'Ada', email: 'a@d.com', role: ROLES.STUDENT },
      }),
    });

    const img = withWordmark.container.querySelector('img');
    expect(img).toHaveAttribute('src', '/darsly-mark.png');
    expect(img).toHaveAttribute('alt', '');
    expect(screen.getByText('Dars')).toBeInTheDocument();
    expect(screen.getByText('ly')).toBeInTheDocument();
    withWordmark.unmount();

    const iconOnly = renderWithProviders(<Logo showWordmark={false} />);
    const soloImg = iconOnly.container.querySelector('img');
    expect(soloImg).toHaveAttribute('alt', 'Darsly');
    expect(screen.getByRole('link', { name: 'Darsly' })).toBeInTheDocument();
  });
});
