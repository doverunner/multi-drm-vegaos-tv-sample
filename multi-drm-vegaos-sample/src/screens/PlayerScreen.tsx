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
  ScrollView,
  StyleSheet,
  Text,
  TouchableHighlight,
  useWindowDimensions,
  View,
} from 'react-native';
import { ContentItem } from '../types/ContentItem';
import { diagTimestamp } from '../utils/playbackDiag';
import { VideoHandler } from '../utils/VideoHandler';
import { ShakaPlayer } from '../w3cmedia/shakaplayer/ShakaPlayer';

interface Props {
  content: ContentItem;
  onBack: () => void;
}

const ICON_EXPAND = '\u26F6';

/** After teardown, brief delay before leaving screen (vega-video-sample uses ~700ms). */
const BACK_NAVIGATION_DELAY_MS = 700;

const PlayerScreen = ({ content, onBack }: Props) => {
  const [isInitialized, setIsInitialized] = useState(false);
  const [isEnded, setIsEnded] = useState(false);
  const [isError, setIsError] = useState(false);
  const [showBuffering, setShowBuffering] = useState(true);
  const [diagLines, setDiagLines] = useState<string[]>([]);
  const [diagPanelOpen, setDiagPanelOpen] = useState(true);
  const [sidePanelVisible, setSidePanelVisible] = useState(true);

  const videoRef = useRef<VideoPlayer | null>(null);
  const playerRef = useRef<ShakaPlayer | null>(null);
  const handlerRef = useRef<VideoHandler | null>(null);
  const appendDiagRef = useRef<(_line: string) => void>(() => {});
  const sidePanelVisibleRef = useRef(true);
  /** Latest navigateBack for TV remote / BackHandler (avoid stale closure). */
  const navigateBackRef = useRef<() => boolean>(() => true);
  const teardownStartedRef = useRef(false);

  const { width, height } = useWindowDimensions();
  const keplerAppStateManager = useKeplerAppStateManager();

  const appendDiag = useCallback((line: string) => {
    const row = `${diagTimestamp()} ${line}`;
    setDiagLines(prev => [...prev.slice(-200), row]);
  }, []);

  appendDiagRef.current = appendDiag;

  useEffect(() => {
    sidePanelVisibleRef.current = sidePanelVisible;
  }, [sidePanelVisible]);

  const navigateBack = useCallback(() => {
    if (teardownStartedRef.current) {
      return true;
    }
    teardownStartedRef.current = true;
    videoRef.current?.clearSurfaceHandle('');
    void (async () => {
      try {
        await handlerRef.current?.destroy('navigateBack');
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

  // Remote BACK on Vega/Kepler is often delivered here, not via BackHandler.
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
    if (!sidePanelVisibleRef.current) {
      setSidePanelVisible(true);
      return;
    }
    navigateBackRef.current();
  });

  useEffect(() => {
    appendDiagRef.current(
      `play: ${content.title} | drm=${content.drm_scheme ?? 'none'}`,
    );
    handlerRef.current = new VideoHandler(
      videoRef,
      playerRef,
      content,
      setIsInitialized,
      setIsEnded,
      setIsError,
      setShowBuffering,
      appendDiag,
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
      if (!sidePanelVisibleRef.current) {
        setSidePanelVisible(true);
        return true;
      }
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
      void handlerRef.current?.destroy('unmount');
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

  const drmLabel =
    content.drm_scheme === 'com.widevine.alpha'
      ? 'Widevine'
      : content.drm_scheme === 'com.microsoft.playready'
      ? 'PlayReady'
      : 'Clear / no DRM';

  const videoShell = (
    <>
      {isInitialized && (
        <KeplerVideoSurfaceView
          style={styles.videoSurface}
          onSurfaceViewCreated={onSurfaceViewCreated}
          onSurfaceViewDestroyed={onSurfaceViewDestroyed}
        />
      )}
      {showBuffering && !isError && (
        <View style={styles.videoOverlay}>
          <ActivityIndicator size="large" color="#f5a623" />
          <Text style={styles.overlayText}>Loading…</Text>
        </View>
      )}
      {isError && (
        <View style={styles.videoOverlay}>
          <Text style={styles.errorText}>Playback Error</Text>
          <Text style={styles.errorSubText}>
            {content.drm_scheme
              ? 'DRM license request may have failed.'
              : 'Failed to load the stream.'}
          </Text>
          <TouchableHighlight
            style={styles.overlayBackBtn}
            onPress={navigateBack}
            underlayColor="#333"
          >
            <Text style={styles.overlayBackBtnText}>← Back</Text>
          </TouchableHighlight>
        </View>
      )}
    </>
  );

  return (
    <View style={[styles.root, { width, height }]}>
      {!sidePanelVisible ? (
        <>
          <View style={styles.fullscreenContainer}>{videoShell}</View>
          <View style={styles.fullscreenTopBar} pointerEvents="box-none">
            <TouchableHighlight
              style={styles.fsTopBtn}
              onPress={navigateBack}
              underlayColor="#333"
              accessibilityLabel="Back"
            >
              <Text style={styles.fsTopBtnText}>← Back</Text>
            </TouchableHighlight>
            <TouchableHighlight
              style={styles.fsTopBtnPrimary}
              onPress={() => setSidePanelVisible(true)}
              underlayColor="rgba(245,166,35,0.35)"
              accessibilityLabel="Switch to windowed mode"
            >
              <Text style={styles.fsTopBtnPrimaryText}>Windowed</Text>
            </TouchableHighlight>
          </View>
        </>
      ) : (
        <>
          <View style={styles.topBar}>
            <TouchableHighlight
              style={styles.topBarBtn}
              onPress={navigateBack}
              underlayColor="#333"
              accessibilityLabel="Back"
            >
              <Text style={styles.topBarBtnText}>← Back</Text>
            </TouchableHighlight>
            <View style={styles.topBarSpacer} />
            <TouchableHighlight
              style={styles.topBarBtnSecondary}
              onPress={() => setDiagPanelOpen(o => !o)}
              underlayColor="#333"
            >
              <Text style={styles.topBarBtnSecondaryText}>
                {diagPanelOpen ? 'Hide Log' : 'Log'}
              </Text>
            </TouchableHighlight>
          </View>

          <View style={styles.mainRow}>
            <View style={styles.videoColumn}>{videoShell}</View>

            <View style={styles.sidePanel}>
              <Text style={styles.sideTitle} numberOfLines={2}>
                {content.title}
              </Text>
              <View style={styles.drmRow}>
                <Text style={styles.sideMetaLabel}>DRM</Text>
                <Text style={styles.drmBadge}>{drmLabel}</Text>
              </View>

              <TouchableHighlight
                style={styles.fullscreenRow}
                onPress={() => setSidePanelVisible(false)}
                underlayColor="rgba(255,255,255,0.12)"
                accessibilityLabel="Fullscreen"
              >
                <View style={styles.fullscreenRowInner}>
                  <Text style={styles.fullscreenIcon}>{ICON_EXPAND}</Text>
                  <Text style={styles.fullscreenText}>Fullscreen</Text>
                </View>
              </TouchableHighlight>

              <Text style={styles.sideMetaLabel}>Content URL</Text>
              <ScrollView
                style={styles.urlScroll}
                nestedScrollEnabled
                persistentScrollbar
                keyboardShouldPersistTaps="handled"
              >
                <Text selectable style={styles.urlText}>
                  {content.uri}
                </Text>
              </ScrollView>

              {diagPanelOpen && (
                <>
                  <Text style={[styles.sideMetaLabel, styles.sideLogLabel]}>
                    Log
                  </Text>
                  <View style={styles.sideLogBox}>
                    <View style={styles.diagHeader}>
                      <Text style={styles.diagTitle}>
                        Playback / DRM Diagnostics
                      </Text>
                      <TouchableHighlight
                        style={styles.diagClear}
                        onPress={() => setDiagLines([])}
                        underlayColor="#444"
                      >
                        <Text style={styles.diagClearText}>Clear</Text>
                      </TouchableHighlight>
                    </View>
                    <ScrollView
                      style={styles.sideLogScroll}
                      contentContainerStyle={styles.sideLogScrollContent}
                      nestedScrollEnabled
                      persistentScrollbar
                      showsVerticalScrollIndicator
                    >
                      {diagLines.length === 0 ? (
                        <Text style={styles.diagLineMuted}>
                          Waiting for events…
                        </Text>
                      ) : (
                        diagLines.map((line, i) => (
                          <Text key={`log-${i}`} style={styles.diagLine}>
                            {line}
                          </Text>
                        ))
                      )}
                    </ScrollView>
                  </View>
                </>
              )}
            </View>
          </View>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: 'rgba(0,0,0,0.92)',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(255,255,255,0.12)',
  },
  topBarBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  topBarBtnText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  topBarSpacer: {
    flex: 1,
  },
  topBarBtnSecondary: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: 'rgba(80,120,200,0.35)',
  },
  topBarBtnSecondaryText: {
    color: '#aaccff',
    fontSize: 14,
    fontWeight: '600',
  },
  mainRow: {
    flex: 1,
    flexDirection: 'row',
    minHeight: 0,
  },
  videoColumn: {
    flex: 2,
    flexBasis: 0,
    minWidth: 0,
    position: 'relative',
    backgroundColor: '#000000',
    marginVertical: 8,
    marginLeft: 8,
    marginRight: 4,
    borderRadius: 8,
    overflow: 'hidden',
  },
  fullscreenContainer: {
    flex: 1,
    backgroundColor: '#000000',
    position: 'relative',
  },
  fullscreenTopBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  fsTopBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  fsTopBtnText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  fsTopBtnPrimary: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: 'rgba(245,166,35,0.25)',
    borderWidth: 1,
    borderColor: 'rgba(245,166,35,0.6)',
  },
  fsTopBtnPrimaryText: {
    color: '#f5a623',
    fontSize: 15,
    fontWeight: '700',
  },
  videoSurface: {
    ...StyleSheet.absoluteFillObject,
  },
  videoOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.72)',
    gap: 10,
    padding: 24,
  },
  overlayText: {
    color: '#ffffff',
    fontSize: 17,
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
  overlayBackBtn: {
    marginTop: 12,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  overlayBackBtnText: {
    color: '#ffffff',
    fontSize: 16,
  },
  sidePanel: {
    flex: 1,
    flexBasis: 0,
    minWidth: 0,
    minHeight: 0,
    flexDirection: 'column',
    marginVertical: 8,
    marginRight: 8,
    padding: 16,
    backgroundColor: 'rgba(20,20,22,0.96)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  sideLogLabel: {
    marginTop: 4,
  },
  sideLogBox: {
    flex: 1,
    minHeight: 0,
    marginTop: 4,
    flexDirection: 'column',
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    overflow: 'hidden',
  },
  sideLogScroll: {
    flex: 1,
    minHeight: 0,
  },
  sideLogScrollContent: {
    flexGrow: 1,
    paddingHorizontal: 10,
    paddingVertical: 8,
    paddingBottom: 12,
  },
  sideTitle: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 12,
  },
  drmRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  sideMetaLabel: {
    color: '#888888',
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 6,
  },
  drmBadge: {
    fontSize: 13,
    fontWeight: '700',
    color: '#111111',
    backgroundColor: '#f5a623',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
    overflow: 'hidden',
  },
  fullscreenRow: {
    borderRadius: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  fullscreenRowInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  fullscreenIcon: {
    fontSize: 22,
    color: '#e0e0e0',
  },
  fullscreenText: {
    color: '#e8e8e8',
    fontSize: 16,
    fontWeight: '600',
  },
  urlScroll: {
    maxHeight: 100,
    flexShrink: 0,
    backgroundColor: 'rgba(0,0,0,0.45)',
    borderRadius: 6,
    padding: 10,
  },
  urlText: {
    color: '#c8d4a8',
    fontSize: 11,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    lineHeight: 16,
  },
  diagHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexShrink: 0,
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 4,
  },
  diagTitle: {
    color: '#cccccc',
    fontSize: 13,
    fontWeight: '600',
  },
  diagClear: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  diagClearText: {
    color: '#ffffff',
    fontSize: 12,
  },
  diagLine: {
    color: '#e8e8a8',
    fontSize: 10,
    lineHeight: 14,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    marginBottom: 2,
  },
  diagLineMuted: {
    color: '#666666',
    fontSize: 12,
    fontStyle: 'italic',
  },
});

export default PlayerScreen;
