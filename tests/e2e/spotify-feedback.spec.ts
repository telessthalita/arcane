import { expect, test, type Page } from '@playwright/test';

const API = 'https://open.spotify.com/embed/iframe-api/v1';
const ERROR_PT = 'Não foi possível carregar o player do Spotify. Você pode ouvir a faixa diretamente no Spotify.';
const root = (page: Page) => page.locator('.turntable');
const status = (page: Page) => root(page).getByRole('status');

async function openPlayer(page: Page, mode: 'error' | 'silent' | 'controller' | 'ready', path = '/') {
  await page.route(/^https?:\/\/(?!127\.0\.0\.1(?::|\/))/, (route) => route.abort());
  await page.route(API, (route) => {
    if (mode === 'error') return route.abort();
    if (mode === 'silent') return route.fulfill({ contentType: 'application/javascript', body: '// API sem resposta' });
    return route.fulfill({ contentType: 'application/javascript', body: `
      window.onSpotifyIframeApiReady({ createController(element, options, callback) {
        const listeners = {}; let playing = false;
        const controller = {
          addListener(name, fn) { listeners[name] = fn;
            if (name === 'ready' && ${mode === 'ready'}) setTimeout(() => fn({data:{}}), 0);
          },
          togglePlay() { playing = !playing; listeners.playback_update?.({data:{isPaused:!playing}}); },
          pause() { playing = false; listeners.playback_update?.({data:{isPaused:true}}); },
          loadUri(uri) { window.__spotifyUri = uri; },
          destroy() { window.__spotifyDestroyed = true; }
        };
        window.__spotifyReady = () => listeners.ready?.({data:{}});
        callback(controller);
      }});
    ` });
  });
  await page.goto(path);
  await page.clock.install();
  await page.clock.pauseAt(new Date(Date.now() + 1000));
  await root(page).scrollIntoViewIfNeeded();
  await page.waitForFunction(() => {
    const island = document.querySelector('.turntable')?.closest('astro-island');
    return island && !island.hasAttribute('ssr');
  });
  await page.waitForFunction(() => Boolean(document.querySelector('script[src="https://open.spotify.com/embed/iframe-api/v1"]')));
  if (mode === 'controller' || mode === 'ready') {
    await page.waitForFunction(() => typeof (window as any).__spotifyReady === 'function');
  }
}

test('AC-01/03: falha de rede explica indisponibilidade e bloqueia ambos os controles', async ({ page }) => {
  await openPlayer(page, 'error');
  await expect(root(page).locator('.tt-play')).toBeDisabled();
  await expect(root(page).locator('.record')).toBeDisabled();
  await expect(status(page)).toContainText(ERROR_PT);
  await expect(root(page)).not.toHaveClass(/is-playing/);
});

test('AC-02: API silenciosa recebe fallback após dez segundos', async ({ page }) => {
  await openPlayer(page, 'silent');
  await page.clock.runFor(9999);
  await expect(status(page)).toHaveCount(0);
  await page.clock.runFor(1);
  await expect(status(page)).toContainText(ERROR_PT);
});

test('AC-02/07: controller sem ready expira e ready tardio não reativa reprodução', async ({ page }) => {
  await openPlayer(page, 'controller');
  await page.waitForFunction(() => typeof (window as any).__spotifyReady === 'function');
  await page.clock.runFor(10000);
  await expect(status(page)).toContainText(ERROR_PT);
  await page.evaluate(() => (window as any).__spotifyReady());
  await expect(root(page).locator('.tt-play')).toBeDisabled();
  await expect(root(page).locator('.record')).toBeDisabled();
});

test('AC-04/06: fallback acompanha lado atual e é alcançável por teclado', async ({ page }) => {
  await openPlayer(page, 'error');
  const link = status(page).getByRole('link', { name: 'Abrir no Spotify' });
  await expect(link).toHaveAttribute('href', 'https://open.spotify.com/track/5UlnuulVAVmmesw4VzqHdG');
  await expect(link).toHaveAttribute('target', '_blank');
  await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  await root(page).locator('.tt-side').dispatchEvent('click');
  await page.clock.runFor(800);
  await expect(link).toHaveAttribute('href', 'https://open.spotify.com/track/52IZK2QdSxUf7O5gdwhail');
  await expect(root(page)).not.toHaveClass(/is-playing/);
  await root(page).locator('.noxus__cue').focus();
  await page.keyboard.press('Tab');
  await expect(link).toBeFocused();
});

test('AC-05: ready dentro do prazo mantém play/pause e cancela timeout', async ({ page }) => {
  await openPlayer(page, 'ready');
  await page.clock.runFor(100);
  const play = root(page).locator('.tt-play');
  await expect(play).toBeEnabled();
  await play.dispatchEvent('click');
  await expect(root(page)).toHaveClass(/is-playing/);
  await play.dispatchEvent('click');
  await expect(root(page)).not.toHaveClass(/is-playing/);
  await page.clock.runFor(11000);
  await expect(status(page)).toHaveCount(0);
  await expect(play).toBeEnabled();
});

for (const [path, message, linkName] of [
  ['/', ERROR_PT, 'Abrir no Spotify'],
  ['/en/', 'The Spotify player could not load. You can listen to the track directly on Spotify.', 'Open in Spotify'],
  ['/es/', 'No se pudo cargar el reproductor de Spotify. Puedes escuchar la canción directamente en Spotify.', 'Abrir en Spotify'],
]) {
  test(`AC-06: mensagem traduzida em ${path}`, async ({ page }) => {
    await openPlayer(page, 'error', path);
    await expect(status(page)).toContainText(message);
    await expect(status(page).getByRole('link', { name: linkName })).toBeVisible();
  });
}

test('AC-06: mensagem e alternativa cabem no celular', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openPlayer(page, 'error');
  await expect(status(page)).toContainText(ERROR_PT);
  await status(page).scrollIntoViewIfNeeded();
  await expect(status(page)).toBeInViewport();
  const link = status(page).getByRole('link', { name: 'Abrir no Spotify' });
  await expect(link).toBeInViewport();
  const box = await status(page).boundingBox();
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(390);
});
