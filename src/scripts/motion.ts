// Animações de scroll do site inteiro, centralizadas num lugar só.
// Tudo respeita prefers-reduced-motion: se a pessoa pediu menos movimento, nada se mexe.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function initMotion() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return;

  gsap.registerPlugin(ScrollTrigger);

  // Entrada suave: qualquer elemento com data-reveal.
  // data-reveal-delay escalona itens de uma mesma linha (cards, capítulos).
  gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
    gsap.to(el, {
      opacity: 1,
      translate: '0 0',
      duration: 0.9,
      ease: 'power3.out',
      delay: Number(el.dataset.revealDelay ?? 0),
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    });
  });

  // Parallax leve: data-parallax="0.15" move o elemento em 15% da rolagem da seção.
  gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach((el) => {
    const amount = Number(el.dataset.parallax ?? 0.1);
    gsap.fromTo(
      el,
      { yPercent: amount * -50 },
      {
        yPercent: amount * 50,
        ease: 'none',
        scrollTrigger: { trigger: el.closest('section') ?? el, scrub: true },
      },
    );
  });
}
