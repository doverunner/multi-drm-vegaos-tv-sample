import {
  BackHandler,
  HWEvent,
  useKeplerAppStateManager,
  useTVEventHandler,
} from '@amazon-devices/react-native-kepler';
import {
  KeplerVideoSurfaceView,
  VideoPlayer,
} from '@amazon-devices/react-native-w3cmedia';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  StyleSheet,
  Text,
  TouchableHighlight,
  useWindowDimensions,
  View,
} from 'react-native';
import { ContentItem } from '../types/ContentItem';
import { VideoHandler } from '../utils/VideoHandler';
import { HlsJsPlayer } from '../w3cmedia/hlsjsplayer/HlsJsPlayer';

interface Props {
  content: ContentItem;
  onBack: () => void;
}

const BACK_NAVIGATION_DELAY_MS = 700;

const PlayerScreen = ({ content, onBack }: Props) => {
  const [isInitialized, setIsInitialized] = useState(false);
  const [isEnded, setIsEnded] = useState(false);
  const [isError, setIsError] = useState(false);
  const [showBuffering, setShowBuffering] = useState(true);

  const videoRef = useRef<VideoPlayer | null>(null);
  const playerRef = useRef<HlsJsPlayer | null>(null);
  const handlerRef = useRef<VideoHandler | null>(null);
  const teardownStartedRef = useRef(false);
  const navigateBackRef = useRef<() => boolean>(() => true);

  const { width, height } = useWindowDimensions();
  const keplerAppStateManager = useKeplerAppStateManager();

  const navigateBack = useCallback(() => {
    if (teardownStartedRef.current) {
      return true;
    }
    teardownStartedRef.current = true;
    videoRef.current?.clearSurfaceHandle('');
    void (async () => {
      try {
        await handlerRef.current?.destroy();
        await new Promise<void>(resolve =>
          setTimeout(resolve, BACK_NAVIGATION_DELAY_MS),
        );
      } finally {
        onBack();
      }
    })();
    return true;
  }, [onBack]);

  navigateBackRef.current = navigateBack;

  useTVEventHandler((evt: HWEvent) => {
    if (!Platform.isTV) {
      return;
    }
    if (!evt || evt.eventType !== 'back') {
      return;
    }
    if (evt.eventKeyAction === 1) {
      return;
    }
    navigateBackRef.current();
  });

  useEffect(() => {
    handlerRef.current = new VideoHandler(
      videoRef,
      playerRef,
      content,
      setIsInitialized,
      setIsEnded,
      setIsError,
      setShowBuffering,
    );
    handlerRef.current.preBufferVideo();

    const appStateSub = keplerAppStateManager.addAppStateListener(
      'change',
      nextState => {
        if (nextState === 'background') {
          navigateBack();
        }
      },
    );

    const onHardwareBack = () => {
      navigateBackRef.current();
      return true;
    };

    if (Platform.isTV) {
      BackHandler.addEventListener('hardwareBackPress', onHardwareBack);
    }

    return () => {
      appStateSub.remove();
      if (Platform.isTV) {
        BackHandler.removeEventListener('hardwareBackPress', onHardwareBack);
      }
      // VideoHandler assigns videoRef.current after this effect runs, so the
      // cleanup must read the latest value instead of a copy taken at mount.
      // eslint-disable-next-line react-hooks/exhaustive-deps
      videoRef.current?.clearSurfaceHandle('');
      void handlerRef.current?.destroy();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!isEnded) {
      return;
    }
    const timer = setTimeout(navigateBack, 2000);
    return () => clearTimeout(timer);
  }, [isEnded, navigateBack]);

  const onSurfaceViewCreated = useCallback(
    async (surfaceHandle: string) => {
      videoRef.current?.setSurfaceHandle(surfaceHandle);
      try {
        await videoRef.current?.play();
      } catch (err) {
        console.error('[PlayerScreen] play error:', err);
        navigateBack();
      }
    },
    [navigateBack],
  );

  const onSurfaceViewDestroyed = useCallback((surfaceHandle: string) => {
    videoRef.current?.clearSurfaceHandle(surfaceHandle);
  }, []);

  return (
    <View style={[styles.root, { width, height }]}>
      {isInitialized && (
        <KeplerVideoSurfaceView
          style={styles.videoSurface}
          onSurfaceViewCreated={onSurfaceViewCreated}
          onSurfaceViewDestroyed={onSurfaceViewDestroyed}
        />
      )}

      {showBuffering && !isError && (
        <View style={styles.overlay}>
          <ActivityIndicator size="large" color="#f5a623" />
        </View>
      )}

      {isError && (
        <View style={styles.overlay}>
          <Text style={styles.errorText}>Playback Error</Text>
          <Text style={styles.errorSubText}>
            {content.drm_scheme
              ? 'DRM license request may have failed.'
              : 'Failed to load the stream.'}
          </Text>
          <TouchableHighlight
            style={styles.overlayBtn}
            onPress={navigateBack}
            underlayColor="#333"
          >
            <Text style={styles.overlayBtnText}>← Back</Text>
          </TouchableHighlight>
        </View>
      )}

      {/* Back button — shown only when playing (not in error/buffering overlay) */}
      {isInitialized && !isError && (
        <View style={styles.topOverlay} pointerEvents="box-none">
          <TouchableHighlight
            style={styles.backBtn}
            onPress={navigateBack}
            underlayColor="#333"
          >
            <Text style={styles.backBtnText}>← Back</Text>
          </TouchableHighlight>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#000000',
    position: 'relative',
  },
  videoSurface: {
    ...StyleSheet.absoluteFillObject,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.72)',
    gap: 14,
  },
  errorText: {
    color: '#ff6b6b',
    fontSize: 22,
    fontWeight: 'bold',
  },
  errorSubText: {
    color: '#aaaaaa',
    fontSize: 15,
    textAlign: 'center',
  },
  overlayBtn: {
    marginTop: 8,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  overlayBtnText: {
    color: '#ffffff',
    fontSize: 16,
  },
  topOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  backBtn: {
    alignSelf: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  backBtnText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default PlayerScreen;
