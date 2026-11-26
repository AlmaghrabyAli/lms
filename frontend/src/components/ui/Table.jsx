import { cn } from '../../utils/cn.js';

function isInteractiveTarget(target) {
  return (
    target instanceof Element &&
    Boolean(target.closest('button, a, input, select, textarea, [role="menuitem"], [role="menu"]'))
  );
}

export function Table({
  columns,
  data,
  keyField = 'id',
  onRowClick,
  renderMobileActions,
  compact = false,
  className,
}) {
  const cellPad = compact ? 'px-3' : 'px-4';

  return (
    <div className={cn('w-full', className)}>
      {/* Desktop table (>= 768px) */}
      <div className="hidden md:block bg-white border border-line rounded-card shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse tabular-nums">
            <thead>
              <tr className="bg-surface border-b border-line h-11">
                {columns.map((col) => (
                  <th
                    key={col.key}
                    scope="col"
                    className={cn(
                      cellPad,
                      'text-caption font-semibold uppercase tracking-[0.04em] text-muted whitespace-nowrap',
                      col.align === 'right' && 'text-right',
                      col.headerClassName,
                    )}
                  >
                    {col.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {data.map((row, rowIndex) => {
                const clickable = typeof onRowClick === 'function';
                return (
                  <tr
                    key={row[keyField] ?? rowIndex}
                    onClick={
                      clickable
                        ? (e) => {
                            if (!isInteractiveTarget(e.target)) {
                              onRowClick(row);
                            }
                          }
                        : undefined
                    }
                    tabIndex={clickable ? 0 : undefined}
                    onKeyDown={
                      clickable
                        ? (e) => {
                            if (isInteractiveTarget(e.target)) return;
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              onRowClick(row);
                            }
                          }
                        : undefined
                    }
                    className={cn(
                      'min-h-[56px] transition-colors duration-150',
                      clickable
                        ? 'cursor-pointer hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary'
                        : 'hover:bg-surface',
                    )}
                  >
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className={cn(
                          cellPad,
                          'py-3 text-small text-ink align-middle',
                          col.align === 'right' && 'text-right',
                          col.cellClassName,
                        )}
                      >
                        {col.render ? col.render(row) : row[col.key]}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile stacked cards (< 768px) */}
      <div className="md:hidden space-y-3 tabular-nums">
        {data.map((row, rowIndex) => {
          const primaryCol = columns[0];
          const detailCols = columns.slice(1).filter((c) => !c.isAction);
          const actionCol = columns.find((c) => c.isAction);
          const clickable = typeof onRowClick === 'function';

          return (
            <div
              key={row[keyField] ?? rowIndex}
              role={clickable ? 'button' : undefined}
              tabIndex={clickable ? 0 : undefined}
              onClick={
                clickable
                  ? (e) => {
                      if (!isInteractiveTarget(e.target)) {
                        onRowClick(row);
                      }
                    }
                  : undefined
              }
              onKeyDown={
                clickable
                  ? (e) => {
                      if (isInteractiveTarget(e.target)) return;
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onRowClick(row);
                      }
                    }
                  : undefined
              }
              className={cn(
                'bg-white border border-line rounded-card shadow-card p-4 space-y-3',
                clickable &&
                  'cursor-pointer hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-border',
              )}
            >
              {primaryCol && (
                <div className="text-small font-semibold text-ink">
                  {primaryCol.render ? primaryCol.render(row) : row[primaryCol.key]}
                </div>
              )}

              <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 pt-2 border-t border-line">
                {detailCols.map((col) => (
                  <div key={col.key} className={cn(col.mobileFullWidth && 'col-span-2')}>
                    <dt className="text-caption text-muted">{col.header}</dt>
                    <dd className="text-small text-ink mt-0.5">
                      {col.render ? col.render(row) : row[col.key]}
                    </dd>
                  </div>
                ))}
              </dl>

              {(renderMobileActions || actionCol) && (
                <div className="pt-2 border-t border-line flex items-center justify-end gap-2">
                  {renderMobileActions ? renderMobileActions(row) : actionCol?.render(row)}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
