import { Badge } from '../ui/Badge.jsx';

const LEVEL_VARIANT = {
  Beginner: 'success',
  Intermediate: 'warning',
  Advanced: 'rose',
};

export function LevelBadge({ level, className }) {
  return (
    <Badge variant={LEVEL_VARIANT[level] || 'neutral'} className={className}>
      {level}
    </Badge>
  );
}
