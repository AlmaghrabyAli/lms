import { cn } from '../../utils/cn.js';
import { Card } from './Card.jsx';

export function StatCard({ icon: Icon, label, value, subtext, subtextTone = 'muted', className }) {
  return (
    <Card className={cn('flex items-start justify-between gap-4', className)}>
      <div className="min-w-0">
        <p className="text-small font-medium text-muted truncate">{label}</p>
        <p className="text-h1 font-bold text-ink tabular-nums leading-none mt-2">{value}</p>
        {subtext && (
          <p
            className={cn(
              'text-caption mt-2',
              subtextTone === 'success'
                ? 'text-success-ink font-semibold'
                : subtextTone === 'warning'
                  ? 'text-warning-ink font-semibold'
                  : 'text-muted',
            )}
          >
            {subtext}
          </p>
        )}
      </div>
      {Icon && (
        <div className="w-10 h-10 rounded-full bg-primary-tint text-primary flex items-center justify-center shrink-0">
          <Icon className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
        </div>
      )}
    </Card>
  );
}
