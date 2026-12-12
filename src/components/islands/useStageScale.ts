// As cenas interativas foram desenhadas num palco fixo (ex.: 1440 x 720).
// Em vez de reposicionar tudo em %, mantemos as coordenadas do Figma e escalamos o palco inteiro.
import { useEffect, useRef, useState } from 'react';

export function useStageScale(designWidth: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / designWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, [designWidth]);

  return { ref, scale };
}
