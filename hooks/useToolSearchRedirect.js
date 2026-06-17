import { useEffect } from 'react';
import { useRouter } from 'next/router';
import useDebouncedSearch from './useDebouncedSearch';

const DEFAULT_DELAY = 250;

/**
 * Homepage / tool browse search — debounces input then navigates to /search?q=...
 */
export default function useToolSearchRedirect(delay = DEFAULT_DELAY) {
  const router = useRouter();
  const searchState = useDebouncedSearch('', delay);

  useEffect(() => {
    if (router.pathname === '/search') return;

    const trimmed = searchState.debouncedValue.trim();
    if (!trimmed) return;

    const target = `/search?q=${encodeURIComponent(trimmed)}`;
    if (router.asPath === target) return;

    router.push(target);
  }, [searchState.debouncedValue, router]);

  return searchState;
}
