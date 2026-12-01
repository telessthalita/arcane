// O macaquinho da Jinx, fiel ao protótipo do Figma (Monkey Scene, 39 passos):
// Idle → Walk 1 F1..F7 → Clap 1 Close → Clap 1 Hit → ... → Clap 3 → Shatter 1 → Shatter 2
// → Burst → Burst F2 → Burst F3. Cada passo troca a imagem do macaco e reposiciona as peças,
// e o GSAP interpola entre os passos como o Smart Animate faria.
// Sons sintetizados na hora (lib/synth.ts); a linha neon do chão é a onda real do áudio.
import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { MonkeySynth } from '../../lib/synth';
import { useStageScale } from './useStageScale';
import './MonkeyScene.css';

export type MonkeyFrames = {
  idle: string;
  walk: string;
  close: string;
  hit: string;
  shatter1: string;
  shatter2: string;
  burst: string;
  burst2: string;
  remains: string;
};
type Props = { frames: MonkeyFrames; brick: string };

const W = 1440;
const START_X = 105; // posição do macaco no Idle
const WALK = 300; // cada caminhada anda 300 px (105 → 405 → 705 → 1005)
// Deslocamento de cada quadro da caminhada (Walk F1..F7), tirado das posições do Figma
const WALK_FRAMES = [57, 91, 126, 161, 196, 230, 265];
const TILT = 7; // o macaco balança ±7° a cada passo
const FRAME_S = 0.12; // duração de cada quadro (Smart Animate curto)

const DEFAULT_TEXT = 'Aperte iniciar e conte as batidas: três pratos, um estouro.';
const BOOM_TEXT = 'BOOM. Era isso que ela queria te mostrar.';

// Onde as peças do estouro terminam (Step=Burst do Figma): [left, top, size]
const STARS_END: [number, number, number][] = [
  [700, -40, 160],
  [855, 135, 112],
  [620, 280, 167],
  [1370, -70, 197],
  [1350, 130, 130],
  [1375, 275, 184],
  [1065, -85, 130],
  [1220, 60, 109],
];

export default function MonkeyScene({ frames, brick }: Props) {
  const { ref: frameRef, scale } = useStageScale(W);
  const stageRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const synthRef = useRef<MonkeySynth | null>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const rafRef = useRef(0);
  const [state, setState] = useState<'idle' | 'running' | 'done'>('idle');
  const [claps, setClaps] = useState(0);
  const [text, setText] = useState(DEFAULT_TEXT);
  const [muted, setMuted] = useState(false);
  const [boom, setBoom] = useState(false);

  // Desenha a onda do áudio. Sem som, desenha uma linha reta (o "chão" neon).
  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    const { width, height } = canvas;
    const color = getComputedStyle(canvas).color;
    ctx.clearRect(0, 0, width, height);
    ctx.lineWidth = 3;
    ctx.strokeStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    const analyser = synthRef.current?.analyser;
    if (analyser) {
      const data = new Uint8Array(analyser.fftSize);
      analyser.getByteTimeDomainData(data);
      for (let i = 0; i < width; i++) {
        const v = data[Math.floor((i / width) * data.length)] / 128 - 1;
        const y = height / 2 + v * height * 0.45;
        i === 0 ? ctx.moveTo(i, y) : ctx.lineTo(i, y);
      }
    } else {
      ctx.moveTo(0, height / 2);
      ctx.lineTo(width, height / 2);
    }
    ctx.stroke();
  };

  const loop = () => {
    draw();
    rafRef.current = requestAnimationFrame(loop);
  };

  // Pré-carrega todos os quadros para a troca de imagem não piscar
  useEffect(() => {
    Object.values(frames).forEach((src) => {
      const i = new Image();
      i.src = src;
    });
    draw();
    return () => {
      cancelAnimationFrame(rafRef.current);
      tlRef.current?.kill();
      synthRef.current?.close();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => synthRef.current?.setMuted(muted), [muted]);

  const setImage = (src: string) => {
    if (imgRef.current) imgRef.current.src = src;
  };

  const reset = () => {
    tlRef.current?.kill();
    const q = gsap.utils.selector(stageRef);
    gsap.set(q('.rig'), { x: 0, rotation: 0 });
    gsap.set(q('.monkey__img'), { clearProps: 'all' });
    gsap.set(q('.monkey__shadow'), { clearProps: 'all' });
    gsap.set(q('.fx'), { clearProps: 'all' });
    setImage(frames.idle);
    setClaps(0);
    setText(DEFAULT_TEXT);
    setBoom(false);
  };

  const start = () => {
    if (!synthRef.current) synthRef.current = new MonkeySynth();
    const synth = synthRef.current;
    synth.setMuted(muted);
    // Não espera o áudio destravar: se o navegador bloquear o som, a animação roda mesmo assim
    void synth.resume();
    reset();
    setState('running');
    cancelAnimationFrame(rafRef.current);
    loop();

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const d = (s: number) => (reduced ? 0.01 : s);
    // Segue o relógio real mesmo se o navegador engasgar: imagem e som ficam sincronizados
    gsap.ticker.lagSmoothing(0);
    const q = gsap.utils.selector(stageRef);
    const rig = q('.rig');
    const spark = q('.fx-spark');

    const tl = gsap.timeline({
      onComplete: () => {
        setState('done');
        window.setTimeout(() => {
          cancelAnimationFrame(rafRef.current);
          draw();
        }, 1200);
      },
    });
    tlRef.current = tl;

    for (let i = 0; i < 3; i++) {
      const base = WALK * i;
      // Caminhada: 7 quadros, troca para a imagem de andar e balança ±7°
      tl.call(() => setImage(frames.walk));
      WALK_FRAMES.forEach((dx, f) => {
        tl.to(rig, { x: base + dx, rotation: f % 2 === 0 ? -TILT : TILT, duration: d(FRAME_S), ease: 'power1.inOut' });
        if (f % 2 === 0) tl.call(() => synth.step());
      });
      tl.to(rig, { x: base + WALK, rotation: 0, duration: d(FRAME_S), ease: 'power1.out' });

      // Clap Close: pratos se encontram
      tl.call(() => setImage(frames.close));
      tl.set(spark, { left: 558 + base, top: 430, opacity: 0, scale: 0.2 });
      tl.to({}, { duration: d(0.18) });
      // Clap Hit: faísca rosa entre os pratos + som
      tl.call(() => {
        setImage(frames.hit);
        synth.cymbal();
        setClaps(i + 1);
        setText(`Batida ${i + 1} de 3...`);
      });
      tl.to(spark, { opacity: 1, scale: 1, rotation: 25, duration: d(0.12), ease: 'back.out(3)' });
      tl.to(spark, { opacity: 0, scale: 1.4, duration: d(0.3), ease: 'power2.in' }, `+=${d(0.12)}`);
      tl.call(() => setImage(frames.idle));
      tl.to({}, { duration: d(0.25) });
    }

    // Shatter 1 e 2: o macaco racha e treme
    tl.call(() => setImage(frames.shatter1));
    tl.to(q('.monkey__img'), { x: 4, duration: 0.04, yoyo: true, repeat: reduced ? 0 : 5, ease: 'none' });
    tl.call(() => setImage(frames.shatter2));
    tl.to(q('.monkey__img'), { x: -5, duration: 0.04, yoyo: true, repeat: reduced ? 0 : 5, ease: 'none' });

    // Burst: imagem do estouro (maior que o macaco), flashes e anéis enchem a cena
    tl.call(() => {
      synth.boom();
      setImage(frames.burst);
      setText(BOOM_TEXT);
      // O flash da página usa o relógio real: nunca fica preso cobrindo o site
      setBoom(true);
      window.setTimeout(() => setBoom(false), 220);
    });
    tl.set(q('.monkey__img'), { x: 0, left: -69, top: -308, width: 528, height: 704 });
    tl.to(q('.monkey__shadow'), { opacity: 0, duration: d(0.2) });
    tl.to(q('.fx-tint'), { opacity: 0.45, duration: d(0.15) }, '<');
    tl.fromTo(q('.fx-flash--pink'), { left: 1140, top: 290, width: 120, height: 120, opacity: 1 }, { left: 200, top: -150, width: 1000, height: 1000, duration: d(0.5), ease: 'power3.out' }, '<');
    tl.fromTo(q('.fx-flash--cyan'), { left: 1160, top: 310, width: 80, height: 80, opacity: 1 }, { left: 520, top: -60, width: 760, height: 760, duration: d(0.5), ease: 'power3.out' }, '<');
    tl.fromTo(q('.fx-ring--pink'), { left: 1140, top: 290, width: 120, height: 120, opacity: 1 }, { left: 100, top: -250, width: 1200, height: 1200, duration: d(0.6), ease: 'power3.out' }, '<');
    tl.fromTo(q('.fx-ring--cyan'), { left: 1160, top: 310, width: 80, height: 80, opacity: 1 }, { left: 340, top: 60, width: 900, height: 900, duration: d(0.6), ease: 'power3.out' }, '<');
    q('.fx-star').forEach((star, i) => {
      const [l, t, s] = STARS_END[i];
      tl.fromTo(
        star,
        { left: 1192, top: 292, width: 16, height: 16, opacity: 1, rotation: 0 },
        { left: l, top: t, width: s, height: s, rotation: 90, duration: d(0.55), ease: 'power3.out' },
        '<',
      );
    });
    tl.fromTo(q('.fx-boom'), { top: 140, opacity: 0 }, { top: 60, opacity: 1, duration: d(0.4), ease: 'back.out(2)' }, '<0.05');

    // Burst F2: segunda imagem do estouro
    tl.call(() => setImage(frames.burst2), [], `+=${d(0.35)}`);
    // Burst F3: sobram os pedaços; flashes e anéis se dissipam, o BOOM fica
    tl.call(() => setImage(frames.remains), [], `+=${d(0.35)}`);
    tl.to([...q('.fx-flash'), ...q('.fx-ring')], { opacity: 0, duration: d(0.8), ease: 'power2.out' });
    tl.to(q('.fx-tint'), { opacity: 0.3, duration: d(0.8) }, '<');
  };

  return (
    <div className="monkey" data-theme="jinx">
      <div className="monkey__frame" style={{ '--brick': `url(${brick})` } as React.CSSProperties}>
        <div className="monkey__screen" ref={frameRef}>
          <div className="stage" ref={stageRef} style={{ transform: `scale(${scale})` }} aria-hidden="true">
            <div className="stage__brick" />
            <div className="fx fx-tint" />
            <img className="fx fx-flash fx-flash--pink" src="/img/monkey/flash-pink.svg" alt="" />
            <img className="fx fx-flash fx-flash--cyan" src="/img/monkey/flash-cyan.svg" alt="" />

            <div className="neon neon--cyan">
              <span className="tint" style={{ '--src': 'url(/img/svg/graffiti-monkey-face.svg)', left: 48, top: 330, width: 190, height: 190 } as React.CSSProperties} />
              <span className="tint" style={{ '--src': 'url(/img/svg/graffiti-cloud.svg)', left: 1220, top: 470, width: 180, height: 180 } as React.CSSProperties} />
              <span className="tint" style={{ '--src': 'url(/img/svg/graffiti-star.svg)', left: 420, top: 520, width: 160, height: 160 } as React.CSSProperties} />
            </div>
            <img className="doodle" src="/img/svg/graffiti-smiley.svg" alt="" style={{ left: 1240, top: 40, width: 185, rotate: '-10deg' }} />
            <img className="doodle" src="/img/svg/graffiti-cross-pink.svg" alt="" style={{ left: 800, top: 60, width: 160 }} />
            <img className="doodle" src="/img/svg/graffiti-bolt-pink.svg" alt="" style={{ left: 60, top: 150, width: 160, rotate: '14deg' }} />
            <img className="doodle" src="/img/svg/graffiti-spiral-violet.svg" alt="" style={{ left: 1060, top: 220, width: 160 }} />
            <img className="doodle" src="/img/svg/graffiti-zigzag-violet.svg" alt="" style={{ left: 700, top: 530, width: 160, rotate: '8deg' }} />

            <div className="floor" />
            <canvas ref={canvasRef} className="wave" width={1440} height={160} />

            <div className="rig" style={{ left: START_X }}>
              <img className="monkey__shadow" src="/img/monkey/shadow.svg" alt="" />
              <img ref={imgRef} className="monkey__img" src={frames.idle} alt="" />
            </div>

            <img className="fx fx-spark" src="/img/monkey/clap-spark.svg" alt="" />
            <img className="fx fx-ring fx-ring--pink" src="/img/monkey/ring-pink.svg" alt="" />
            <img className="fx fx-ring fx-ring--cyan" src="/img/monkey/ring-cyan.svg" alt="" />
            {Array.from({ length: 8 }, (_, i) => (
              <img key={i} className="fx fx-star" src={`/img/monkey/star${(i % 2) + 1}.svg`} alt="" />
            ))}
            <p className="fx fx-boom">BOOM!</p>
          </div>
        </div>

        <div className="monkey__ui">
          <h2 className="monkey__title">O MACAQUINHO DA JINX</h2>
          <p className="t-body-lg monkey__sub" aria-live="polite">
            {text}
          </p>
          <ol className="dots" aria-label={`${claps} de 3 batidas`}>
            {[1, 2, 3].map((n) => (
              <li key={n} className={claps >= n ? 'is-on' : ''} />
            ))}
          </ol>
          <div className="monkey__controls">
            <button className="btn btn--primary" onClick={start} disabled={state === 'running'}>
              {state === 'done' ? 'Reiniciar' : 'Iniciar'}
            </button>
            <button className="sound" onClick={() => setMuted((m) => !m)} aria-pressed={!muted}>
              {muted ? 'Som desligado' : 'Som ligado'}
            </button>
          </div>
        </div>
      </div>
      <p className="monkey__hint">Clique em “Iniciar”. No estouro, o neon toma a página inteira.</p>
      <div className={`page-boom${boom ? ' is-on' : ''}`} aria-hidden="true" />
    </div>
  );
}
