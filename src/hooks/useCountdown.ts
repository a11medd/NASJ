import { useEffect, useMemo, useState } from 'react';

export function useCountdown(targetISO: string) {
  const target = useMemo(() => {
    const parsed = new Date(targetISO).getTime();
    return Number.isFinite(parsed) ? parsed : 0;
  }, [targetISO]);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    setNow(Date.now());
    if (!target || Date.now() >= target) return;
    let timer = 0;
    const tick = () => {
      const current = Date.now();
      setNow(current);
      if (current >= target) return;
      // re-align with the wall-clock second so all tiles flip together
      timer = window.setTimeout(tick, 1000 - (current % 1000) + 8);
    };
    timer = window.setTimeout(tick, 1000 - (Date.now() % 1000) + 8);
    return () => window.clearTimeout(timer);
  }, [target]);

  const diff = target > 0 ? Math.max(0, target - now) : 0;
  return {
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor(diff / 3_600_000) % 24,
    minutes: Math.floor(diff / 60_000) % 60,
    seconds: Math.floor(diff / 1000) % 60,
    done: diff === 0,
  };
}
