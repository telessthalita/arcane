// Especificação 002: seção do toca-discos igual ao layout.
// Cada teste cita o critério de specs/002-turntable-layout/spec.md que verifica.
import { expect, test, type Page } from '@playwright/test';

const API = 'https://open.spotify.com/embed/iframe-api/v1';
const root = (page: Page) => page.locator('.turntable');

// API do Spotify simulada e pronta (mesmo padrão da especificação 001).
async function openReady(page: Page, path = '/') {
  await page.route(/^https?:\/\/(?!127\.0\.0\.1(?::|\/))/, (route) => route.abort());
  await page.route(API, (route) =>
    route.fulfill({
      contentType: 'application/javascript',
      body: `
        window.onSpotifyIframeApiReady({ createController(element, options, callback) {
          const listeners = {}; let playing = false;
          const iframe = document.createElement('iframe');
          iframe.title = 'Spotify';
          element.replaceWith(iframe);
          const controller = {
            addListener(name, fn) { listeners[name] = fn; if (name === 'ready') setTimeout(() => fn({data:{}}), 0); },
            togglePlay() { playing = !playing; listeners.playback_update?.({data:{isPaused:!playing}}); },
            pause() { playing = false; listeners.playback_update?.({data:{isPaused:true}}); },
            loadUri() {}, destroy() {}
          };
          callback(controller);
        }});
      `,
    }),
  );
  await page.goto(path);
  await root(page).scrollIntoViewIfNeeded();
  await page.waitForFunction(() => {
    const island = document.querySelector('.turntable')?.closest('astro-island');
    return island && !island.hasAttribute('ssr');
  });
  await expect(root(page).locator('.tt-play')).toBeEnabled();
}

async function iconOffset(page: Page) {
  return page.evaluate(() => {
    const lens = document.querySelector('.tt-play__lens')!.getBoundingClientRect();
    const icon = document.querySelector('.tt-play__icon')!.getBoundingClientRect();
    return {
      dx: Math.abs(icon.left + icon.width / 2 - (lens.left + lens.width / 2)),
      dy: Math.abs(icon.top + icon.height / 2 - (lens.top + lens.height / 2)),
    };
  });
}

for (const path of ['/', '/en/', '/es/']) {
  test(`AC-01: sem faixa do Spotify visível abaixo do toca-discos em ${path}`, async ({ page }) => {
    await openReady(page, path);
    await expect(root(page).locator('.credits')).toHaveCount(0);
    const box = await root(page).locator('.turntable__player').boundingBox();
    expect(box === null || (box.width <= 1 && box.height <= 1)).toBe(true);
  });
}

test('AC-02: player continua no documento e responde pelo botão de latão', async ({ page }) => {
  await openReady(page);
  await expect(root(page).locator('.turntable__player iframe')).toHaveCount(1);
  await root(page).locator('.tt-play').dispatchEvent('click');
  await expect(root(page)).toHaveClass(/is-playing/);
  await root(page).locator('.tt-play').dispatchEvent('click');
  await expect(root(page)).not.toHaveClass(/is-playing/);
});

test('AC-04: ícone centralizado na lente, parado e tocando, lados A e B', async ({ page }) => {
  await openReady(page);
  for (const side of ['A', 'B']) {
    if (side === 'B') {
      await root(page).locator('.tt-side').dispatchEvent('click');
      await expect(root(page)).toHaveClass(/side-b/);
      await page.waitForTimeout(800); // fim da animação de virar o disco
    }
    let o = await iconOffset(page);
    expect(o.dx, `play lado ${side}`).toBeLessThanOrEqual(3);
    expect(o.dy, `play lado ${side}`).toBeLessThanOrEqual(3);
    await root(page).locator('.tt-play').dispatchEvent('click');
    await expect(root(page)).toHaveClass(/is-playing/);
    o = await iconOffset(page);
    expect(o.dx, `pause lado ${side}`).toBeLessThanOrEqual(3);
    expect(o.dy, `pause lado ${side}`).toBeLessThanOrEqual(3);
    await root(page).locator('.tt-play').dispatchEvent('click');
  }
});
