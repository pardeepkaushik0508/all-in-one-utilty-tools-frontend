import { useEffect, useState } from 'react';

/**
 * Smooth simulated 0→90% while active, snaps to 100% on complete, then resets.
 */
export default function useSimulatedProgress(active) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!active) {
      setValue((prev) => (prev > 0 ? 100 : 0));
      const reset = window.setTimeout(() => setValue(0), 450);
      return () => clearTimeout(reset);
    }

    setValue(6);
    const id = window.setInterval(() => {
      setValue((prev) => {
        if (prev >= 90) return prev;
        const bump = prev < 40 ? 7 + Math.random() * 8 : prev < 70 ? 3 + Math.random() * 5 : 1 + Math.random() * 3;
        return Math.min(90, Math.round(prev + bump));
      });
    }, 280);

    return () => clearInterval(id);
  }, [active]);

  return value;
}
