// Carrega a iFrame API oficial do Spotify uma única vez.
// Docs: https://developer.spotify.com/documentation/embeds/references/iframe-api

export type SpotifyController = {
  loadUri: (uri: string) => void;
  play: () => void;
  pause: () => void;
  resume: () => void;
  togglePlay: () => void;
  addListener: (event: 'ready' | 'playback_update', cb: (e: { data: PlaybackData }) => void) => void;
  destroy: () => void;
};

export type PlaybackData = { isPaused: boolean; isBuffering: boolean; position: number; duration: number };

type IFrameAPI = {
  createController: (
    el: HTMLElement,
    options: { uri: string; width?: string | number; height?: string | number },
    cb: (controller: SpotifyController) => void,
  ) => void;
};

declare global {
  interface Window {
    onSpotifyIframeApiReady?: (api: IFrameAPI) => void;
  }
}

let apiPromise: Promise<IFrameAPI> | null = null;

export function loadSpotifyApi(): Promise<IFrameAPI> {
  if (apiPromise) return apiPromise;
  apiPromise = new Promise((resolve, reject) => {
    window.onSpotifyIframeApiReady = (api) => resolve(api);
    const s = document.createElement('script');
    s.src = 'https://open.spotify.com/embed/iframe-api/v1';
    s.async = true;
    s.onerror = () => reject(new Error('Não deu para carregar o player do Spotify'));
    document.body.appendChild(s);
  });
  return apiPromise;
}
