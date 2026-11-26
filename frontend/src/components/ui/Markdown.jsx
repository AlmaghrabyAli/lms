import ReactMarkdown from 'react-markdown';
import { cn } from '../../utils/cn.js';

const MARKDOWN_COMPONENTS = {
  h1: ({ children }) => (
    <h2 className="text-h2 font-semibold text-ink mt-6 mb-3 first:mt-0">{children}</h2>
  ),
  h2: ({ children }) => (
    <h3 className="text-h3 font-semibold text-ink mt-6 mb-2.5 first:mt-0">{children}</h3>
  ),
  h3: ({ children }) => (
    <h4 className="text-body font-semibold text-ink mt-4 mb-2 first:mt-0">{children}</h4>
  ),
  p: ({ children }) => <p className="text-body text-ink leading-7 mb-4 last:mb-0">{children}</p>,
  ul: ({ children }) => (
    <ul className="list-disc pl-6 space-y-1.5 mb-4 text-body text-ink">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="list-decimal pl-6 space-y-1.5 mb-4 text-body text-ink">{children}</ol>
  ),
  li: ({ children }) => <li className="leading-7">{children}</li>,
  blockquote: ({ children }) => (
    <blockquote className="border-l-2 border-primary-border bg-surface px-4 py-3 rounded-r-control text-muted italic my-4">
      {children}
    </blockquote>
  ),
  a: ({ href, children }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-primary font-medium hover:underline"
    >
      {children}
    </a>
  ),
  pre: ({ children }) => (
    <pre className="bg-ink text-surface rounded-card p-4 overflow-x-auto text-small leading-6 my-4 font-mono">
      {children}
    </pre>
  ),
  code: ({ className, children, ...props }) => {
    const isBlock = Boolean(className);
    if (isBlock) {
      return (
        <code className={cn('font-mono text-small', className)} {...props}>
          {children}
        </code>
      );
    }
    return (
      <code
        className="px-1.5 py-0.5 rounded-[4px] bg-neutral-tint text-ink font-mono text-small"
        {...props}
      >
        {children}
      </code>
    );
  },
};

export function Markdown({ content, className }) {
  if (!content) return null;
  return (
    <div className={cn('max-w-none', className)}>
      <ReactMarkdown components={MARKDOWN_COMPONENTS}>{content}</ReactMarkdown>
    </div>
  );
}
