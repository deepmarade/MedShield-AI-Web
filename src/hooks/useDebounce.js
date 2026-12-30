import { useEffect, useState } from 'react';

/**
 * Delays updating `value` until the user stops changing it for `delayMs`.
 * Prevents sending an API request on every single keystroke.
 */
export function useDebounce(value, delayMs = 350) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
