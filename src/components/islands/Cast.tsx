// Elenco: abas acessíveis (setas do teclado, ARIA de tablist) que trocam foto, textos e tema.
// O personagem escolhido vai para a URL (?elenco=jayce) para dar para compartilhar.
import { useEffect, useRef, useState } from 'react';
import type { ResponsiveImage } from '../../lib/images';
import './Cast.css';

export type CastMember = {
  id: string;
  name: string;
  role: string;
  tagline: string;
  bio: string;
  traits: string[];
  portrait: ResponsiveImage;
};

export default function Cast({ members, text }: { members: CastMember[]; text: { eyebrow: string; tabs: string } }) {
  const [active, setActive] = useState(0);
  const tabsRef = useRef<HTMLDivElement>(null);
  const m = members[active];

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('elenco');
    const i = members.findIndex((x) => x.id === id);
    if (i >= 0) setActive(i);
  }, [members]);

  const choose = (i: number, focus = false) => {
    setActive(i);
    const url = new URL(window.location.href);
    url.searchParams.set('elenco', members[i].id);
    window.history.replaceState(null, '', url);
    if (focus) tabsRef.current?.querySelectorAll<HTMLButtonElement>('[role=tab]')[i]?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const last = members.length - 1;
    const map: Record<string, number> = {
      ArrowRight: active === last ? 0 : active + 1,
      ArrowLeft: active === 0 ? last : active - 1,
      Home: 0,
      End: last,
    };
    if (e.key in map) {
      e.preventDefault();
      choose(map[e.key], true);
    }
  };

  return (
    <div className="cast" data-theme={m.id}>
      <div className="cast__text">
        <p className="t-label cast__eyebrow">{text.eyebrow} · {m.name.toUpperCase()}</p>
        <div className="cast__tabs" role="tablist" aria-label={text.tabs} ref={tabsRef} onKeyDown={onKeyDown}>
          {members.map((x, i) => (
            <button
              key={x.id}
              role="tab"
              id={`tab-${x.id}`}
              aria-selected={i === active}
              aria-controls="cast-panel"
              tabIndex={i === active ? 0 : -1}
              className="chip"
              data-theme={x.id}
              onClick={() => choose(i)}
            >
              {x.name}
            </button>
          ))}
        </div>

        <div className="cast__panel" role="tabpanel" id="cast-panel" aria-labelledby={`tab-${m.id}`} key={m.id}>
          <h3 className="cast__name">{m.name}</h3>
          <p className="t-label-sm cast__role">{m.role}</p>
          <p className="t-lead cast__tagline">{m.tagline}</p>
          <p className="t-body-lg cast__bio">{m.bio}</p>
          <ul className="cast__traits">
            {m.traits.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="cast__art" aria-hidden="true">
        <img className="cast__glow" src={`/img/cast/glow-${m.id}.svg`} alt="" />
        <div className="cast__portrait" key={m.id}>
          <img src={m.portrait.src} srcSet={m.portrait.srcset} sizes="(max-width: 900px) 80vw, 30vw" alt="" width={464} height={576} />
        </div>
        <img className="cast__frame" src={`/img/cast/arch-${m.id}.svg`} alt="" />
      </div>
    </div>
  );
}
