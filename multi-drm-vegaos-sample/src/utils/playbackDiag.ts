import type { MediaKeys } from '@amazon-devices/react-native-w3cmedia';
import type { VideoPlayer } from '@amazon-devices/react-native-w3cmedia';

let videoInstanceSeq = 0;

export function nextVideoInstanceId(): number {
  return ++videoInstanceSeq;
}

export function diagTimestamp(): string {
  return new Date().toISOString().slice(11, 23);
}

/**
 * Compact DRM / EME snapshot for on-screen logs (best-effort; some fields are implementation-private).
 */
export function describeVideoDrmState(
  video: VideoPlayer | null,
  expectedKeySystem?: string,
): string {
  if (!video) {
    return 'video=null';
  }

  const chunks: string[] = [];
  if (expectedKeySystem) {
    chunks.push(`want=${shortKeySystem(expectedKeySystem)}`);
  }

  const mk = video.mediaKeys;
  chunks.push(mk == null ? 'mediaKeys=null' : 'mediaKeys=set');

  const anyV = video as any;
  if (typeof anyV.attachingMediaKeys_ === 'boolean') {
    chunks.push(`attachingMK=${anyV.attachingMediaKeys_}`);
  }
  if (typeof anyV.decryptionBlockedOnKey_ === 'boolean') {
    chunks.push(`decryptBlocked=${anyV.decryptionBlockedOnKey_}`);
  }
  if (typeof anyV.playbackBlockedOnKey_ === 'boolean') {
    chunks.push(`playBlocked=${anyV.playbackBlockedOnKey_}`);
  }

  const nmk = (mk as any)?.getnmk?.();
  if (nmk && typeof nmk === 'object') {
    chunks.push(`nmk.tag=${nmk._tag ?? '?'}`);
  }

  return chunks.join(' | ');
}

export function shortKeySystem(ks: string): string {
  if (ks === 'com.widevine.alpha') {
    return 'WV';
  }
  if (ks === 'com.microsoft.playready') {
    return 'PR';
  }
  return ks;
}

const PATCH_KEY = '__drmDiagSetMediaKeysPatched';

export function patchSetMediaKeysForDiag(
  video: VideoPlayer,
  log: (line: string) => void,
): void {
  const anyV = video as any;
  if (anyV[PATCH_KEY]) {
    return;
  }
  anyV[PATCH_KEY] = true;

  const original = video.setMediaKeys.bind(video);
  video.setMediaKeys = async (mediaKeys?: MediaKeys) => {
    log(`[EME] setMediaKeys: attaching ${mediaKeys == null ? 'null' : 'CDM'}`);
    try {
      const ret = await original(mediaKeys);
      log('[EME] setMediaKeys: ready');
      return ret;
    } catch (e) {
      log(`[EME] setMediaKeys ERROR: ${String(e)}`);
      throw e;
    }
  };
}
