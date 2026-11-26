import { Outlet } from 'react-router-dom';
import { cn } from '../../utils/cn.js';
import { Footer } from './Footer.jsx';
import { Navbar } from './Navbar.jsx';

export function AppLayout({ showFooter = false, background = 'surface' }) {
  return (
    <div
      className={cn(
        'min-h-screen flex flex-col',
        background === 'white' ? 'bg-white' : 'bg-surface',
      )}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-primary focus:text-white focus:rounded-control focus:text-small focus:font-semibold"
      >
        Skip to content
      </a>

      <Navbar />

      <main id="main-content" className="flex-1 flex flex-col">
        <Outlet />
      </main>

      {showFooter && <Footer />}
    </div>
  );
}
