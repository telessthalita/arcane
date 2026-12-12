// Hero com seleção de personagem.
// Ao trocar: a fumaça cobre o banner (550 ms), o tema e o retrato mudam por baixo,
// e a fumaça se dissipa (950 ms) enquanto o novo retrato desliza para dentro.
// Também responde a links "#personagem-<id>" vindos de outras partes do site.
import { useCallback, useEffect, useRef, useState } from 'react';
import type { ResponsiveImage } from '../../lib/images';
import { LINKS } from '../../lib/links';
import type { Dict } from '../../i18n/ui';
import './Hero.css';

export type HeroCharacter = {
  id: string;
  name: string;
  city: string;
  role: string;
  bio: string;
  act: string;
  portrait: ResponsiveImage;
  tile: string;
};

type Props = { characters: HeroCharacter[]; smoke: string; brick: string; text: Dict['hero'] };

const COVER_MS = 550;

export default function Hero({ characters, smoke, brick, text }: Props) {
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<'idle' | 'smoke' | 'reveal'>('idle');
  const busy = useRef(false);
  const tilesRef = useRef<HTMLDivElement>(null);
  const current = characters[index];

  const select = useCallback(
    (next: number) => {
      if (next === index || busy.current) return;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) {
        setIndex(next);
        return;
      }
      busy.current = true;
      setPhase('smoke');
      window.setTimeout(() => {
        setIndex(next);
        setPhase('reveal');
        window.setTimeout(() => {
          setPhase('idle');
          busy.current = false;
        }, 950);
      }, COVER_MS);
    },
    [index],
  );

  // Links do tipo #personagem-vi abrem o hero já com aquela personagem
  useEffect(() => {
    const fromHash = () => {
      const m = window.location.hash.match(/^#personagem-(\w+)/);
      if (!m) return;
      const i = characters.findIndex((c) => c.id === m[1]);
      if (i >= 0) select(i);
    };
    fromHash();
    window.addEventListener('hashchange', fromHash);
    return () => window.removeEventListener('hashchange', fromHash);
  }, [characters, select]);

  // Pré-carrega os outros retratos depois que a página assentou
  useEffect(() => {
    const id = window.setTimeout(() => {
      characters.forEach((c) => {
        const img = new Image();
        img.srcset = c.portrait.srcset;
        img.sizes = '(max-width: 900px) 80vw, 40vw';
        img.src = c.portrait.src;
      });
    }, 2500);
    return () => window.clearTimeout(id);
  }, [characters]);

  // Setas do teclado navegam entre os personagens (padrão de radiogroup)
  const onKeyDown = (e: React.KeyboardEvent) => {
    const dir = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = (index + dir + characters.length) % characters.length;
    select(next);
    tilesRef.current?.querySelectorAll<HTMLButtonElement>('button')[next]?.focus();
  };

  return (
    <section
      id="topo"
      className={`hero is-${phase}`}
      data-theme={current.id}
      aria-label={text.label}
      style={{ '--smoke': `url(${smoke})`, '--brick': `url(${brick})` } as React.CSSProperties}
    >
      <div className="hero__bg" aria-hidden="true">
        <img className="smoke smoke--1" src="/img/svg/smoke-mass1.svg" alt="" />
        <img className="smoke smoke--2" src="/img/svg/smoke-mass2.svg" alt="" />
        <img className="smoke smoke--3" src="/img/svg/smoke-cloud3.svg" alt="" />
        <img className="smoke smoke--4" src="/img/svg/smoke-cloud4.svg" alt="" />
        <img className="smoke smoke--5" src="/img/svg/smoke-wisp5.svg" alt="" />
        <img className="smoke smoke--6" src="/img/svg/smoke-wisp6.svg" alt="" />
        <img className="smoke smoke--7" src="/img/svg/smoke-wisp7.svg" alt="" />
        <div className="hero__smoke-tex" />
        <div className="hero__vignette" />
        <div className="hero__brick" />
      </div>

      <div className="hero__art" aria-hidden="true">
        <span className="tint hero__halo" style={{ '--src': 'url(/img/svg/ornament-halo.svg)' } as React.CSSProperties} />
        <span className="tint hero__whiplash" style={{ '--src': 'url(/img/svg/ornament-whiplash.svg)' } as React.CSSProperties} />
        <span className="tint doodle doodle--star" style={{ '--src': 'url(/img/svg/graffiti-star.svg)' } as React.CSSProperties} />
        <span className="tint doodle doodle--cross" style={{ '--src': 'url(/img/svg/graffiti-cross-hero.svg)' } as React.CSSProperties} />
        <span className="tint doodle doodle--zigzag" style={{ '--src': 'url(/img/svg/graffiti-zigzag.svg)' } as React.CSSProperties} />
        <span className="tint doodle doodle--spiral" style={{ '--src': 'url(/img/svg/graffiti-spiral.svg)' } as React.CSSProperties} />
        <div className="hero__portrait">
          <img
            key={current.id}
            src={current.portrait.src}
            srcSet={current.portrait.srcset}
            sizes="(max-width: 900px) 80vw, 40vw"
            alt=""
            width={640}
            height={800}
            fetchPriority={index === 0 ? 'high' : 'auto'}
          />
        </div>
      </div>

      <div className="hero__content" id="conteudo">
        <p className="t-label hero__act">{current.act}</p>
        <p className="t-label hero__city">{current.city}</p>
        <h1 className="hero__name">{current.name}</h1>
        <p className="t-lead hero__role">{current.role}</p>
        <p className="t-body-lg hero__bio">{current.bio}</p>
        <div className="hero__actions">
          <a className="btn btn--primary" href="#serie">
            {text.trajectory}
          </a>
          <a className="btn btn--secondary" href={LINKS.netflix} target="_blank" rel="noopener">
            {text.watchNetflix}
          </a>
        </div>
      </div>

      <div className="hero__select">
        <p className="t-label hero__select-label" id="hero-select-label">
          {text.select}
        </p>
        <div className="hero__tiles" role="radiogroup" aria-labelledby="hero-select-label" ref={tilesRef} onKeyDown={onKeyDown}>
          {characters.map((c, i) => (
            <button
              key={c.id}
              type="button"
              role="radio"
              aria-checked={i === index}
              tabIndex={i === index ? 0 : -1}
              className="tile"
              data-theme={c.id}
              onClick={() => select(i)}
            >
              <span className="tile__frame">
                <img src={c.tile} alt="" width={104} height={136} loading="lazy" />
              </span>
              <span className="tile__name">{c.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="hero__cover" aria-hidden="true" />
    </section>
  );
}
