import { useEffect, useState } from 'react';

/** Minimal hash router: #/page/param → { page, param }. Works on any static host. */
export function parseHash(hash) {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  return { page: parts[0] || 'home', param: parts[1] };
}

export function useHashRoute() {
  const [route, setRoute] = useState(() => parseHash(window.location.hash));
  useEffect(() => {
    const on = () => setRoute(parseHash(window.location.hash));
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}

export const navigate = (path) => {
  window.location.hash = path.startsWith('#') ? path : `#${path}`;
};
