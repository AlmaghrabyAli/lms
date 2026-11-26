import { CheckCircle2 } from 'lucide-react';
import { Logo } from '../ui/Logo.jsx';

const HIGHLIGHTS = [
  'Structured courses with video, reading, and reference lessons',
  'Interactive quizzes with instant grading and answer review',
  'Track assignments, instructor feedback, and course progress',
];

export function AuthLayout({ children }) {
  return (
    <div className="min-h-screen bg-white grid grid-cols-1 lg:grid-cols-2">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-primary focus:text-white focus:rounded-control focus:text-small focus:font-semibold"
      >
        Skip to content
      </a>

      <main id="main-content" className="flex flex-col justify-center px-6 py-10 sm:px-12">
        <div className="w-full max-w-[400px] mx-auto">
          <div className="mb-8">
            <Logo size="auth" />
          </div>
          {children}
        </div>
      </main>

      <aside
        aria-label="Platform highlights"
        className="hidden lg:flex flex-col justify-center px-16 bg-primary-tint border-l border-primary-border"
      >
        <div className="max-w-md space-y-6">
          <Logo size="auth" />
          <h2 className="text-h1 font-bold text-ink">Everything you need to learn, in one place</h2>
          <ul className="space-y-4">
            {HIGHLIGHTS.map((item) => (
              <li key={item} className="flex items-start gap-3">
                <CheckCircle2
                  className="w-5 h-5 text-primary shrink-0 mt-0.5"
                  strokeWidth={2}
                  aria-hidden="true"
                />
                <span className="text-body text-ink">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}
