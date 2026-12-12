// Especificação 003: virar o disco com giro 3D.
// Cada teste cita o critério de specs/003-record-flip/spec.md que verifica.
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


// Cosseno do giro do disco (m11 da matriz): 1 = face A de frente, -1 = face B de frente.
async function facing(page: Page) {
  return page.evaluate(() => {
    const el = document.querySelector('.record__flipper');
    if (!el) return null;
    const m = new DOMMatrix(getComputedStyle(el).transform);
    return { cos: m.m11, turns: Number(el.getAttribute('data-turns')) };
  });
}

// Espera a face girar até o fim (giro de 0,7 s; margem para a lentidão do teste).
const settlesAt = (page: Page, cos: number) =>
  expect.poll(async () => (await facing(page))?.cos, { timeout: 1500 }).toBeCloseTo(cos, 2);

const flip = (page: Page) => root(page).locator('.tt-side').dispatchEvent('click');

test('AC-01: duas faces; depois de virar, a face B fica de frente ao fim do giro', async ({ page }) => {
  await openReady(page);
  await expect(root(page).locator('.record__face')).toHaveCount(2);
  expect((await facing(page))?.cos).toBeCloseTo(1, 2);
  await flip(page);
  await settlesAt(page, -1);
  await expect(root(page)).toHaveClass(/side-b/);
});

test('AC-02: virar duas vezes volta à face A, girando no mesmo sentido', async ({ page }) => {
  await openReady(page);
  await flip(page);
  await settlesAt(page, -1);
  await expect(root(page)).not.toHaveClass(/is-flipping/);
  await flip(page);
  await settlesAt(page, 1);
  await expect(root(page)).toHaveClass(/side-a/);
  const f = await facing(page);
  expect(f?.turns).toBe(2); // 0° → 180° → 360°, sem voltar para trás
});

test('AC-03: com movimento reduzido, troca de lado sem animação', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openReady(page);
  await flip(page);
  await page.waitForTimeout(100);
  expect((await facing(page))?.cos).toBeCloseTo(-1, 2);
});
