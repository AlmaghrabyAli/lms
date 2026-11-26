import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { useMediaQuery } from '../../hooks/useMediaQuery.js';
import { roleHome } from '../../routes/roleHome.js';
import { cn } from '../../utils/cn.js';

const LOGO_SIZES = {
  navbar: {
    iconPx: 28,
    iconClass: 'w-7 h-7',
    textClass: 'text-[18px]',
    gapClass: 'gap-[11.2px]',
  },
  footer: {
    iconPx: 24,
    iconClass: 'w-6 h-6',
    textClass: 'text-[16px]',
    gapClass: 'gap-[9.6px]',
  },
  auth: {
    iconPx: 40,
    iconClass: 'w-10 h-10',
    textClass: 'text-[24px]',
    gapClass: 'gap-4',
  },
  player: {
    iconPx: 28,
    iconClass: 'w-7 h-7',
    textClass: 'text-[18px]',
    gapClass: 'gap-[11.2px]',
  },
};

export function Logo({
  size = 'navbar',
  showWordmark = true,
  hideWordmarkBelowSm,
  className,
  onClick,
}) {
  const { role } = useAuth();
  const isSmUp = useMediaQuery('(min-width: 640px)');
  const config = LOGO_SIZES[size] || LOGO_SIZES.navbar;
  const shouldHideBelowSm =
    hideWordmarkBelowSm !== undefined ? hideWordmarkBelowSm : size === 'player';
  const wordmarkVisible = showWordmark && (!shouldHideBelowSm || isSmUp);

  return (
    <Link
      to={roleHome(role)}
      onClick={onClick}
      aria-label={wordmarkVisible ? undefined : 'Darsly'}
      className={cn(
        'inline-flex items-center shrink-0 rounded-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-border focus-visible:ring-offset-2',
        config.gapClass,
        className,
      )}
    >
      <img
        src="/darsly-mark.png"
        width={config.iconPx}
        height={config.iconPx}
        alt={wordmarkVisible ? '' : 'Darsly'}
        className={cn(config.iconClass, 'object-contain shrink-0')}
      />
      {wordmarkVisible && (
        <span className={cn('font-sans font-bold leading-none select-none', config.textClass)}>
          <span className="text-ink">Dars</span>
          <span className="text-primary">ly</span>
        </span>
      )}
    </Link>
  );
}
