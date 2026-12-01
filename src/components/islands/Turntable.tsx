// Toca-discos Art Nouveau ligado ao player oficial do Spotify.
// O nosso botão manda play/pause para o embed, e os eventos do embed (playback_update)
// dizem se está tocando: é isso que faz o disco girar e o braço descer.
// Assim funciona dos dois lados: clicando no nosso botão ou no play do próprio Spotify.
import { useEffect, useRef, useState } from 'react';
import { loadSpotifyApi, type SpotifyController } from '../../lib/spotify';
import { useStageScale } from './useStageScale';
import './Turntable.css';

export type Track = { id: string; side: 'A' | 'B'; title: string; artist: string; spotifyUri: string };
type Props = { disc: string; discB: string; sheen: string; tracks: Track[] };

const W = 1440;
const RIVETS = Array.from({ length: 28 }, (_, i) => {
  const a = (i / 28) * Math.PI * 2;
  return { left: 620 + Math.cos(a) * 262 - 4.5, top: 370 + Math.sin(a) * 262 - 4.5 };
});

export default function Turntable({ disc, discB, sheen, tracks }: Props) {
  const { ref: screenRef, scale } = useStageScale(W);
  const rootRef = useRef<HTMLDivElement>(null);
  const embedRef = useRef<HTMLDivElement>(null);
  const ctrlRef = useRef<SpotifyController | null>(null);
  const [side, setSide] = useState<'A' | 'B'>('A');
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);
  const [flipping, setFlipping] = useState(false);
  const [error, setError] = useState('');

  const track = tracks.find((t) => t.side === side) ?? tracks[0];
  const hasMusic = tracks.some((t) => t.spotifyUri);
  const sideHasMusic = Boolean(track?.spotifyUri);

  // Carrega o embed do Spotify só quando a seção chega perto da tela (desempenho e privacidade)
  useEffect(() => {
    if (!hasMusic || !rootRef.current) return;
    const firstUri = tracks.find((t) => t.spotifyUri)!.spotifyUri;
    const io = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        try {
          const api = await loadSpotifyApi();
          if (!embedRef.current) return;
          api.createController(embedRef.current, { uri: firstUri, width: '100%', height: 80 }, (ctrl) => {
            ctrlRef.current = ctrl;
            ctrl.addListener('ready', () => setReady(true));
            ctrl.addListener('playback_update', (e) => setPlaying(!e.data.isPaused));
          });
        } catch (err) {
          setError((err as Error).message);
        }
      },
      { rootMargin: '400px' },
    );
    io.observe(rootRef.current);
    return () => io.disconnect();
  }, [hasMusic, tracks]);

  useEffect(() => () => ctrlRef.current?.destroy(), []);

  const toggle = () => {
    const ctrl = ctrlRef.current;
    if (ctrl && sideHasMusic) {
      ctrl.togglePlay();
    } else {
      // Sem música escolhida ainda: o disco gira só no visual
      setPlaying((p) => !p);
    }
  };

  const flip = () => {
    if (flipping) return;
    const next = side === 'A' ? 'B' : 'A';
    const nextTrack = tracks.find((t) => t.side === next);
    setFlipping(true);
    ctrlRef.current?.pause();
    setPlaying(false);
    window.setTimeout(() => {
      setSide(next);
      if (ctrlRef.current && nextTrack?.spotifyUri) {
        ctrlRef.current.loadUri(nextTrack.spotifyUri);
      }
    }, 350);
    window.setTimeout(() => setFlipping(false), 750);
  };

  const label = playing ? 'Parar' : 'Tocar';

  return (
    <div className={`turntable${playing ? ' is-playing' : ''}${flipping ? ' is-flipping' : ''}`} ref={rootRef} data-theme="vi">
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
          <img className="abs" src="/img/turntable/record-shadow.svg" alt="" style={{ left: 346, top: 108, width: 556 }} aria-hidden="true" />

          <button className="record" onClick={toggle} aria-label={`${label} o disco, lado ${side}`}>
            <span className="record__spin">
              <img className="record__disc" src={side === 'A' ? disc : discB} alt="" />
              <img className="record__rim" src="/img/turntable/rim.svg" alt="" />
              <span className="record__side" aria-hidden="true">
                {side}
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
        </div>
      </div>

        <div className="turntable__controls">
          <button className="btn btn--primary" onClick={toggle} disabled={hasMusic && sideHasMusic && !ready && !error}>
            {label}
          </button>
          {/* Como no Figma: tocando, só aparece "Parar"; parado, dá para virar o disco */}
          {!playing && (
            <button className="btn btn--secondary" onClick={flip}>
              {side === 'A' ? 'Virar o disco · Lado B' : 'Voltar ao lado A'}
            </button>
          )}
        </div>
      </div>

      <div className="turntable__now">
        <p className="t-label-sm now__side">LADO {side}</p>
        <p className="now__title">{track?.spotifyUri ? track.title : 'Música ainda não escolhida'}</p>
        {track?.artist && <p className="now__artist">{track.artist}</p>}
      </div>

      {hasMusic && (
        <div className="turntable__embed">
          <div ref={embedRef} />
          <p className="credits">
            {error
              ? error
              : 'As músicas tocam pelo player oficial do Spotify. Direitos das faixas pertencem a seus autores e gravadoras. Sem login no Spotify, o player toca uma prévia de 30 segundos.'}
          </p>
        </div>
      )}
      <p className="sr-only" aria-live="polite">
        {playing ? `Tocando lado ${side}` : `Disco parado, lado ${side}`}
      </p>
    </div>
  );
}
