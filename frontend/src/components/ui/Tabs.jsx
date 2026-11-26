import { useRef } from 'react';
import { cn } from '../../utils/cn.js';

export function Tabs({ tabs, activeTab, onChange, className }) {
  const tabRefs = useRef([]);

  const handleKeyDown = (event, index) => {
    if (!tabs || tabs.length === 0) return;
    let nextIndex = null;
    if (event.key === 'ArrowRight') {
      nextIndex = (index + 1) % tabs.length;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + tabs.length) % tabs.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = tabs.length - 1;
    }
    if (nextIndex === null) return;
    event.preventDefault();
    const nextTab = tabs[nextIndex];
    if (nextTab) {
      onChange(nextTab.id);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <div
      role="tablist"
      className={cn(
        'flex items-center border-b border-line overflow-x-auto no-scrollbar',
        className,
      )}
    >
      {tabs.map((tab, index) => {
        const isActive = tab.id === activeTab;
        const Icon = tab.icon;
        return (
          <button
            key={tab.id}
            ref={(el) => {
              tabRefs.current[index] = el;
            }}
            role="tab"
            type="button"
            tabIndex={isActive ? 0 : -1}
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            className={cn(
              'relative h-11 px-4 inline-flex items-center gap-2 text-small font-semibold whitespace-nowrap transition-colors duration-150 shrink-0 cursor-pointer',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-border',
              isActive ? 'text-primary' : 'text-muted hover:text-ink',
            )}
          >
            {Icon && <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />}
            <span>{tab.label}</span>
            {tab.count !== undefined && tab.count !== null && (
              <span
                className={cn(
                  'inline-flex items-center justify-center px-2 py-0.5 rounded-full text-caption font-semibold',
                  isActive ? 'bg-primary-tint text-primary' : 'bg-neutral-tint text-neutral-ink',
                )}
              >
                {tab.count}
              </span>
            )}
            {isActive && (
              <span
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"
                aria-hidden="true"
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
