export function PlayerLayout({ topBar, children }) {
  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-primary focus:text-white focus:rounded-control focus:text-small focus:font-semibold"
      >
        Skip to content
      </a>

      {topBar}

      <div className="flex-1 flex flex-col lg:flex-row min-h-[calc(100vh-56px)]">{children}</div>
    </div>
  );
}
