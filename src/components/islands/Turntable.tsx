// Toca-discos Art Nouveau ligado ao player oficial do Spotify (Turntable Scene do Figma).
// - Botão redondo de latão no próprio toca-discos: ciano no lado A, vermelho no lado B.
// - "Ver disco lado B" vira o disco (Flip 1/2) e abre o painel de Noxus embaixo (Side B Intro 1..3).
// - O nosso botão manda play/pause para o embed, e os eventos do embed (playback_update) dizem
//   se está tocando: é isso que faz o disco girar e o braço descer, dos dois lados.
// - Avisa o resto da página (rodapé com créditos musicais) via evento "arcane:track".
import { useEffect, useRef, useState } from 'react';
import { loadSpotifyApi, type SpotifyController } from '../../lib/spotify';
import type { ResponsiveImage } from '../../lib/images';
import { useStageScale } from './useStageScale';
import { fmt, type Dict } from '../../i18n/ui';
import './Turntable.css';

export type Track = { id: string; side: 'A' | 'B'; title: string; artist: string; album: string; spotifyUri: string };
export type NoxusPanel = { image: ResponsiveImage; tagline: string; traits: string[] };
type Props = {
  disc: string;
  discB: string;
  sheen: string;
  tracks: Track[];
  noxus: NoxusPanel;
  text: Dict['turntable'];
};

const W = 1440;
const PLAYER_TIMEOUT_MS = 10_000;
/** Duração do giro ao virar o disco; igual a --flip-ms no CSS. */
const FLIP_MS = 700;
const RIVETS = Array.from({ length: 28 }, (_, i) => {
  const a = (i / 28) * Math.PI * 2;
  return { left: 620 + Math.cos(a) * 262 - 4.5, top: 370 + Math.sin(a) * 262 - 4.5 };
});
// Brasas do painel de Noxus (posições e tamanhos do Figma, em px de um painel de 1440 x 880)
const EMBERS = [
  [69, 829, 6], [231, 589, 9], [293, 349, 12], [480, 829, 6], [592, 589, 9], [804, 374, 12],
  [891, 829, 6], [1053, 589, 9], [1115, 399, 12], [1302, 829, 6], [114, 589, 9], [326, 324, 12],
  [413, 829, 6], [575, 589, 9], [637, 349, 12], [824, 829, 6], [936, 589, 9], [1148, 374, 12],
  [1235, 829, 6], [97, 589, 9], [159, 399, 12], [346, 829, 6], [458, 589, 9], [670, 324, 12],
  [757, 829, 6], [919, 589, 9], [981, 349, 12], [1168, 829, 6], [1280, 589, 9], [192, 374, 12],
];

export default function Turntable({ disc, discB, sheen, tracks, noxus, text: t }: Props) {
  const { ref: screenRef, scale } = useStageScale(W);
  const rootRef = useRef<HTMLDivElement>(null);
  const embedRef = useRef<HTMLDivElement>(null);
  const ctrlRef = useRef<SpotifyController | null>(null);
  const [side, setSide] = useState<'A' | 'B'>('A');
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);
  const [flipping, setFlipping] = useState(false);
  const [turns, setTurns] = useState(0);
  const [error, setError] = useState(false);

  const track = tracks.find((x) => x.side === side) ?? tracks[0];
  const hasMusic = tracks.some((x) => x.spotifyUri);
  const sideHasMusic = Boolean(track?.spotifyUri);
  const playbackDisabled = sideHasMusic && (!ready || error);
  const spotifyUrl = sideHasMusic
    ? `https://open.spotify.com/track/${track.spotifyUri.split(':')[2]}`
    : null;

  // Carrega o embed do Spotify só quando a seção chega perto da tela (desempenho e privacidade)
  useEffect(() => {
    if (!hasMusic || !rootRef.current) return;
    let disposed = false;
    let failed = false;
    let controller: SpotifyController | null = null;
    let watchdog: number | undefined;
    const fail = () => {
      if (disposed || failed) return;
      failed = true;
      window.clearTimeout(watchdog);
      setReady(false);
      setPlaying(false);
      setError(true);
      controller?.destroy();
      controller = null;
      ctrlRef.current = null;
    };
    const firstUri = tracks.find((x) => x.spotifyUri)!.spotifyUri;
    const io = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        setReady(false);
        setError(false);
        watchdog = window.setTimeout(fail, PLAYER_TIMEOUT_MS);
        try {
          const api = await loadSpotifyApi();
          if (disposed || failed || !embedRef.current) return;
          api.createController(embedRef.current, { uri: firstUri, width: '100%', height: 80 }, (ctrl) => {
            if (disposed || failed) {
              ctrl.destroy();
              return;
            }
            controller = ctrl;
            ctrlRef.current = ctrl;
            ctrl.addListener('ready', () => {
              if (disposed || failed) return;
              window.clearTimeout(watchdog);
              setReady(true);
            });
            ctrl.addListener('playback_update', (e) => {
              if (!disposed && !failed) setPlaying(!e.data.isPaused);
            });
          });
        } catch {
          fail();
        }
      },
      { rootMargin: '400px' },
    );
    io.observe(rootRef.current);
    return () => {
      disposed = true;
      window.clearTimeout(watchdog);
      io.disconnect();
      controller?.destroy();
      ctrlRef.current = null;
    };
  }, [hasMusic, tracks]);

  // Conta para o rodapé qual lado está no prato e se está tocando (créditos musicais)
  useEffect(() => {
    window.dispatchEvent(new CustomEvent('arcane:track', { detail: { side, playing } }));
  }, [side, playing]);

  const toggle = () => {
    const ctrl = ctrlRef.current;
    if (sideHasMusic) {
      if (!playbackDisabled && ctrl) ctrl.togglePlay();
    } else {
      // Somente um lado sem faixa configurada pode girar apenas no visual.
      setPlaying((p) => !p);
    }
  };

  // Giro 3D (spec 003): cada virada soma meia volta, sempre no mesmo sentido.
  // A face visível sai da geometria; textos, cores e música trocam no meio do giro.
  const flip = () => {
    if (flipping) return;
    const next = side === 'A' ? 'B' : 'A';
    const nextTrack = tracks.find((x) => x.side === next);
    setFlipping(true);
    setTurns((n) => n + 1);
    ctrlRef.current?.pause();
    setPlaying(false);
    window.setTimeout(() => {
      setSide(next);
      if (ctrlRef.current && nextTrack?.spotifyUri) ctrlRef.current.loadUri(nextTrack.spotifyUri);
    }, FLIP_MS / 2);
    window.setTimeout(() => setFlipping(false), FLIP_MS);
  };

  const playLabel = fmt(playing ? t.pauseSide : t.playSide, { side });
  const classes = ['turntable', `side-${side.toLowerCase()}`, playing && 'is-playing', flipping && 'is-flipping']
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes} ref={rootRef} data-theme="vi">
      <div className="turntable__frame">
        <div className="turntable__screen" ref={screenRef}>
          <div className="stage" style={{ transform: `scale(${scale})` }}>
            <img className="abs" src="/img/turntable/glow.svg" alt="" style={{ left: 60, top: -140, width: 1120 }} aria-hidden="true" />
            <span className="tint whiplash" style={{ '--src': 'url(/img/turntable/whiplash-l.svg)', left: 60 } as React.CSSProperties} aria-hidden="true" />
            <span className="tint whiplash whiplash--r" style={{ '--src': 'url(/img/turntable/whiplash-r.svg)', left: 1220 } as React.CSSProperties} aria-hidden="true" />
            <img className="abs" src="/img/turntable/shadow-floor.svg" alt="" style={{ left: 226, top: 598, width: 988 }} aria-hidden="true" />
            <div className="plinth-front" aria-hidden="true" />
            <div className="plinth" aria-hidden="true" />
            <div className="plinth-inner" aria-hidden="true" />
            <div className="plinth-gloss" aria-hidden="true" />
            <div className="foot" style={{ left: 320 }} aria-hidden="true" />
            <div className="foot" style={{ left: 1048 }} aria-hidden="true" />
            <img className="abs" src="/img/turntable/platter-well.svg" alt="" style={{ left: 334, top: 84, width: 572 }} aria-hidden="true" />
            <img className="abs" src="/img/turntable/platter.svg" alt="" style={{ left: 350, top: 100, width: 540 }} aria-hidden="true" />
            {RIVETS.map((r, i) => (
              <img key={i} className="abs" src="/img/turntable/rivet.svg" alt="" style={{ left: r.left, top: r.top, width: 9 }} aria-hidden="true" />
            ))}
            <img className="abs record-shadow" src="/img/turntable/record-shadow.svg" alt="" style={{ left: 346, top: 108, width: 556 }} aria-hidden="true" />

            {/* Clicar no disco também toca/pausa (Hit/Record do Figma) */}
            <button className="record" onClick={toggle} aria-label={playLabel} tabIndex={-1} disabled={playbackDisabled}>
              <span className="record__lift">
                <span className="record__flipper" data-turns={turns} style={{ '--turns': turns } as React.CSSProperties}>
                  <span className="record__face record__face--a">
                    <span className="record__spin">
                      <img className="record__disc" src={disc} alt="" />
                      <img className="record__rim" src="/img/turntable/rim.svg" alt="" />
                    </span>
                  </span>
                  <span className="record__face record__face--b">
                    <span className="record__spin">
                      <img className="record__disc" src={discB} alt="" />
                      <img className="record__rim" src="/img/turntable/rim.svg" alt="" />
                    </span>
                  </span>
                </span>
              </span>
              <img className="record__sheen" src={sheen} alt="" />
            </button>

            <img className="abs needle-shadow" src="/img/turntable/needle-shadow.svg" alt="" style={{ left: 800, top: 404, width: 34 }} aria-hidden="true" />
            <div className="arm arm--shadow" aria-hidden="true">
              <img src="/img/turntable/tonearm-shadow.svg" alt="" />
            </div>
            <div className="arm" aria-hidden="true">
              <img src="/img/turntable/tonearm.svg" alt="" />
            </div>

            <div className="notes" aria-hidden="true">
              <img src="/img/turntable/note1.svg" alt="" style={{ left: 900, top: 180, width: 28 }} />
              <img src="/img/turntable/note2.svg" alt="" style={{ left: 980, top: 120, width: 22 }} />
              <img src="/img/turntable/note3.svg" alt="" style={{ left: 860, top: 90, width: 34 }} />
              <img src="/img/turntable/note4.svg" alt="" style={{ left: 1060, top: 160, width: 20 }} />
            </div>
            <div className="vignette" aria-hidden="true" />

            {/* Turntable/Play: botão de latão do lado atual (A ciano, B vermelho) */}
            <button
              className="tt-play"
              onClick={toggle}
              aria-pressed={playing}
              disabled={playbackDisabled}
            >
              <span className="tt-play__glow" aria-hidden="true" />
              <span className="tt-play__bezel" aria-hidden="true" />
              <span className="tt-play__lens" aria-hidden="true">
                <span className="tt-play__gloss" />
                {playing ? (
                  <svg className="tt-play__icon" viewBox="0 0 24 28" aria-hidden="true">
                    <rect x="3" y="2" width="6" height="24" rx="2" />
                    <rect x="15" y="2" width="6" height="24" rx="2" />
                  </svg>
                ) : (
                  <svg className="tt-play__icon" viewBox="0 0 24 28" aria-hidden="true">
                    <path d="M3 3.2v21.6a1.6 1.6 0 0 0 2.4 1.4l17-10.8a1.6 1.6 0 0 0 0-2.8l-17-10.8A1.6 1.6 0 0 0 3 3.2Z" />
                  </svg>
                )}
              </span>
              <span className="tt-play__label">{playLabel}</span>
            </button>

            <button className="btn btn--secondary tt-side" onClick={flip} disabled={flipping}>
              {side === 'A' ? t.seeSideB : t.backToA}
            </button>
          </div>
        </div>
      </div>

      {/* Painel de Noxus: aparece quando o lado B está no prato (Side B Intro 1..3) */}
      <section className="noxus" aria-hidden={side !== 'B'} aria-labelledby="noxus-title">
        <div className="noxus__inner">
          <img
            className="noxus__img"
            src={noxus.image.src}
            srcSet={noxus.image.srcset}
            sizes="(max-width: 900px) 100vw, 60vw"
            alt=""
            loading="lazy"
          />
          <div className="noxus__scrim" aria-hidden="true" />
          <img className="noxus__forge" src="/img/noxus/glow-forge.svg" alt="" aria-hidden="true" />
          <div className="noxus__fade" aria-hidden="true" />
          <div className="noxus__embers" aria-hidden="true">
            {EMBERS.map(([x, y, s], i) => (
              <span
                key={i}
                style={{ left: `${(x / 1440) * 100}%`, top: `${(y / 880) * 100}%`, width: s, height: s, animationDelay: `${-(i % 10) * 0.6}s` }}
              />
            ))}
          </div>
          <div className="noxus__content">
            <p className="t-label-sm noxus__eyebrow">{t.noxusEyebrow}</p>
            <span className="noxus__divider" aria-hidden="true" />
            <h3 className="noxus__title" id="noxus-title">
              NOXUS
            </h3>
            <p className="t-lead noxus__tagline">{noxus.tagline}</p>
            <ul className="noxus__chips">
              {noxus.traits.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>
          <a className="noxus__cue" href="#assistir" tabIndex={side === 'B' ? 0 : -1}>
            <span>{t.seasonCue}</span>
            <img src="/img/noxus/chevron-down.svg" alt="" width="20" height="10" />
          </a>
        </div>
      </section>

      {hasMusic && (
        <div className="turntable__embed">
          {/* 002/AC-01..02: o player oficial continua aqui (é ele que toca o áudio),
              mas fica escondido: o layout não tem essa faixa abaixo do toca-discos. */}
          <div className="turntable__player" aria-hidden="true">
            <div ref={embedRef} />
          </div>
          {/* 002/AC-03 + 001: a falha continua visível, com o link para o Spotify */}
          {error && (
            <div className="turntable__error" role="status">
              <p>{t.playerUnavailable}</p>
              {spotifyUrl && <a href={spotifyUrl} target="_blank" rel="noopener noreferrer">{t.openSpotify}</a>}
            </div>
          )}
        </div>
      )}
      <p className="sr-only" aria-live="polite">
        {playing ? fmt(t.playing, { side }) : fmt(t.stopped, { side })}
      </p>
    </div>
  );
}
