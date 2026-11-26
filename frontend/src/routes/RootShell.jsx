import { useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';

export function RootShell() {
  const navigate = useNavigate();

  useEffect(() => {
    const handleNavigate = (event) => {
      const detail = event?.detail;
      if (!detail?.to) return;
      navigate(detail.to, {
        replace: Boolean(detail.replace),
        state: detail.state,
      });
    };

    window.addEventListener('darsly:navigate', handleNavigate);
    return () => window.removeEventListener('darsly:navigate', handleNavigate);
  }, [navigate]);

  return <Outlet />;
}
