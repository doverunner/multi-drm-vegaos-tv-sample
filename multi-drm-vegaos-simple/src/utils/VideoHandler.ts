import { VideoPlayer } from '@amazon-devices/react-native-w3cmedia';
import React from 'react';
import { Platform } from 'react-native';
import { ContentItem } from '../types/ContentItem';
import {
  ShakaPlayer,
  ShakaPlayerSettings,
} from '../w3cmedia/shakaplayer/ShakaPlayer';

const DEFAULT_ABR_MAX_WIDTH = Platform.isTV ? 3840 : 1919;
const DEFAULT_ABR_MAX_HEIGHT = Platform.isTV ? 2160 : 1079;

export class VideoHandler {
  private videoRef: React.MutableRefObject<VideoPlayer | null>;
  private playerRef: React.MutableRefObject<ShakaPlayer | null>;
  private content: ContentItem;

  private setIsInitialized: (v: boolean) => void;
  private setIsEnded: (v: boolean) => void;
  private setIsError: (v: boolean) => void;
  private setShowBuffering: (v: boolean) => void;

  constructor(
    videoRef: React.MutableRefObject<VideoPlayer | null>,
    playerRef: React.MutableRefObject<ShakaPlayer | null>,
    content: ContentItem,
    setIsInitialized: (v: boolean) => void,
    setIsEnded: (v: boolean) => void,
    setIsError: (v: boolean) => void,
    setShowBuffering: (v: boolean) => void,
  ) {
    this.videoRef = videoRef;
    this.playerRef = playerRef;
    this.content = content;
    this.setIsInitialized = setIsInitialized;
    this.setIsEnded = setIsEnded;
    this.setIsError = setIsError;
    this.setShowBuffering = setShowBuffering;
  }

  // ─── Lifecycle ────────────────────────────────────────────────────────────

  preBufferVideo(): void {
    void this.preBufferVideoAsync();
  }

  private async preBufferVideoAsync(): Promise<void> {
    await this.destroy();

    const vp = new VideoPlayer();
    this.videoRef.current = vp;
    (global as any).gmedia = vp;

    try {
      await vp.initialize();
      vp.autoplay = false;
      vp.defaultSeekIntervalInSec = 10;
      this.setupEventListeners();
      this.loadContent();
    } catch (err: unknown) {
      console.error('[VideoHandler] initialize failed:', err);
      this.setIsError(true);
    }
  }

  async destroy(): Promise<boolean> {
    if (!this.videoRef.current) {
      return false;
    }

    try {
      this.videoRef.current.pause();
      this.removeEventListeners();

      if (this.playerRef.current) {
        const shaka = this.playerRef.current;
        this.playerRef.current = null;
        await shaka.unload();
      }

      const result = this.videoRef.current.deinitializeSync(1500);
      if (result !== 'success') {
        console.error('[VideoHandler] deinitializeSync:', result);
      }

      (global as any).gmedia = null;
      this.videoRef.current = null;
      return true;
    } catch (err) {
      console.error('[VideoHandler] destroy error:', err);
      return false;
    }
  }

  // ─── Content loading ──────────────────────────────────────────────────────

  private loadContent(): void {
    const video = this.videoRef.current;
    if (!video) {
      return;
    }

    if (this.content.textTrack) {
      for (const track of this.content.textTrack) {
        video.addTextTrack(
          'subtitles',
          track.label,
          track.language,
          track.uri,
          track.mimeType,
        );
      }
    }

    if (this.content.format === 'MP4') {
      video.src = this.content.uri;
      video.pause();
      video.load();
    } else {
      const settings: ShakaPlayerSettings = {
        secure: this.content.secure,
        abrEnabled: false,
        abrMaxWidth: DEFAULT_ABR_MAX_WIDTH,
        abrMaxHeight: DEFAULT_ABR_MAX_HEIGHT,
      };
      this.playerRef.current = new ShakaPlayer(video, settings);
      this.playerRef.current.load(this.content, false);
    }
  }

  // ─── Playback control ────────────────────────────────────────────────────

  play(): void {
    this.videoRef.current?.play();
  }

  pause(): void {
    this.videoRef.current?.pause();
  }

  seekBack(): void {
    this.playerRef.current?.seekBack();
  }

  seekFront(): void {
    this.playerRef.current?.seekFront();
  }

  // ─── Event listeners ──────────────────────────────────────────────────────

  private onLoadedMetadata = (): void => {
    this.setIsInitialized(true);
  };

  private onTimeUpdate = (): void => {
    if (this.content.format === 'MP4') {
      this.setShowBuffering(false);
    }
  };

  private onEnded = (): void => {
    if (this.videoRef.current?.ended) {
      this.setIsEnded(true);
    }
  };

  private onError = (event: any): void => {
    const err = event?.target?.mediaControlStateUtil?.mError;
    console.error('[VideoHandler] playback error:', err);
    this.setIsError(true);
  };

  private onWaiting = (): void => {
    this.setShowBuffering(true);
  };

  private onSeeking = (): void => {
    this.setShowBuffering(true);
  };

  private onSeeked = (): void => {
    this.setShowBuffering(false);
  };

  private onPlaying = (): void => {
    this.setShowBuffering(false);
  };

  private setupEventListeners(): void {
    const v = this.videoRef.current;
    if (!v) {
      return;
    }
    v.addEventListener('loadedmetadata', this.onLoadedMetadata);
    v.addEventListener('timeupdate', this.onTimeUpdate);
    v.addEventListener('ended', this.onEnded);
    v.addEventListener('error', this.onError);
    v.addEventListener('waiting', this.onWaiting);
    v.addEventListener('seeking', this.onSeeking);
    v.addEventListener('seeked', this.onSeeked);
    v.addEventListener('playing', this.onPlaying);
  }

  private removeEventListeners(): void {
    const v = this.videoRef.current;
    if (!v) {
      return;
    }
    v.removeEventListener('loadedmetadata', this.onLoadedMetadata);
    v.removeEventListener('timeupdate', this.onTimeUpdate);
    v.removeEventListener('ended', this.onEnded);
    v.removeEventListener('error', this.onError);
    v.removeEventListener('waiting', this.onWaiting);
    v.removeEventListener('seeking', this.onSeeking);
    v.removeEventListener('seeked', this.onSeeked);
    v.removeEventListener('playing', this.onPlaying);
  }
}
