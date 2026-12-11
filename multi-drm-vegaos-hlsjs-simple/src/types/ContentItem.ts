/** 'HLS' is played with hls.js; 'MP4' is played directly by the media element. */
export type VideoFormat = 'MP4' | 'HLS';

export type SubtitleMimeType =
  | 'application/x-subtitle-vtt'
  | 'application/x-subtitle';

export interface TextTrack {
  label: string;
  language: string;
  uri: string;
  mimeType: SubtitleMimeType;
}

export interface ContentItem {
  uri: string;
  format: VideoFormat;
  /** DRM key system: "com.widevine.alpha" | "com.microsoft.playready" */
  drm_scheme?: string;
  /** License server URL */
  drm_license_uri?: string;
  /** Custom HTTP headers injected into license requests, e.g. DoveRunner AuthData(token) */
  drm_license_header?: [string, string][];
  /** Custom HTTP headers injected into manifest/segment requests */
  manifest_header?: [string, string][];
  /** true → HW_SECURE_ALL (WV) / SL3000 (PR), false → SW_SECURE_CRYPTO / SL150 */
  secure: boolean;
  textTrack?: TextTrack[];
}
