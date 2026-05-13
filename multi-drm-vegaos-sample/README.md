# Multi-DRM Vega OS Sample

DoveRunner[^1] sample app for Multi-DRM playback on Vega OS (Amazon Fire TV).

You can pick Clear, Widevine, or PlayReady from the content list. The player screen includes a diagnostic log panel where you can inspect the DRM initialization flow (EME events, license requests, and related traces).

## Vega OS overview

Vega OS is Amazon's native development platform for Amazon Fire TV devices.[^2] It is a separate Linux-based OS, not standard Android, and uses Amazon's out-of-tree React Native implementation.[^3]

| Item | Details |
|---|---|
| React Native | 0.72 (Amazon out-of-tree) [^3] |
| Media playback | `@amazon-devices/react-native-w3cmedia` (W3C `HTMLMediaElement`) [^3][^4] |
| UI / platform APIs | `@amazon-devices/react-native-kepler` [^3] |
| Media backend | GStreamer (hardware acceleration) |

### Notes

- **No DRM on the virtual device** — Widevine L1 and PlayReady SL3000 require a TEE (Trusted Execution Environment) on a physical device.
- **Not standard Android/React Native** — Use `@amazon-devices/*` packages; typical React Native libraries may not work as-is.

For Vega OS onboarding, React Native, performance, and media (formats, codecs, DRM), see [^5][^3][^6][^4]; for SDK and tooling requirements, [^7]; for the official video sample, [^8].

## Run the sample

```bash
npm install
```

Running `npm install` runs `shaka-setup/build.sh`, which builds Shaka Player. The first run clones sources from GitHub, so you need internet access; it may take several minutes.

## Build and run

### Physical device (DRM playback)

You must use a physical device to play DRM content.

```bash
# List connected devices
% vega device list
```

#### Build the app
```bash
# Build app (Release + Debug)
% npm run build:app
# npm run build:debug
# npm run build:release
```
#### Build output

After `npm run build:app`, artifacts are created under `build/`.

```
build/
  ├── armv7-release/      # Physical device — Release
  ├── armv7-debug/        # Physical device — Debug
  ├── aarch64-release/    # Virtual device ARM — Release
  ├── aarch64-debug/      # Virtual device ARM — Debug
  ├── x86_64-release/     # Virtual device x86_64 — Release
  └── x86_64-debug/       # Virtual device x86_64 — Debug
```
Install the `.vpkg` from the matching folder with `vega run-app`.

```bash
# Install and run
% vega run-app build/armv7-release/multi-drm-vegaos-sample_armv7.vpkg
```

### Virtual device (Clear content only)

> **Warning:** DRM content does not play on the virtual device.
> Use it only to verify Clear content (Sintel HLS/DASH).

```bash
# Start virtual device
% vega virtual-device start

# Build and install the app
% npm run build:app
% vega run-app build/x86_64-release/multi-drm-vegaos-sample_x86_64.vpkg \
--deviceId VirtualDevice

# Stop when done
% vega virtual-device stop
```

## Bundled content

| Item | Format | DRM |
|---|---|---|
| Sintel (HLS) | HLS | None (Clear) |
| Sintel (DASH) | MPEG-DASH | None (Clear) |
| Tears of Steel - Widevine | MPEG-DASH | Widevine |
| Tears of Steel - PlayReady | MPEG-DASH | PlayReady |

All content is served from DoveRunner DEMO endpoints. DRM titles use the DoveRunner license server.

## Add your own content

Add entries in `src/data/contents.ts`.

```typescript
{
  id: 'my_content',                         // Unique id (list key)
  title: 'Title',
  description: 'Description',
  uri: 'https://example.com/manifest.mpd',
  format: 'MPD',                            // 'MPD' | 'HLS' | 'MP4'
  drm_scheme: 'com.widevine.alpha',         // Omit when not using DRM
  drm_license_uri: 'https://license.example.com/',
  drm_license_header: [
    ['pallycon-customdata-v2', 'token'],   // DoveRunner auth token
  ],
  secure: true,                             // true: HW (WV L1 / PR SL3000)
                                            // false: SW (WV L3 / PR SL150)
}
```

## Diagnostic log panel

The right-hand panel on the player screen streams DRM initialization logs in real time.

```
play: Widevine TOS Sample | drm=com.widevine.alpha
[VH#1] load: MPD drm=WV uri=https://drm-contents.doverunner.com/...
[VH#1] [EME] setMediaKeys: attaching CDM
[VH#1] [EME] setMediaKeys: ready
[VH#1] [EME] encrypted: content is encrypted
[VH#1] [EME] waitingforkey: license request in progress
[VH#1] loadedmetadata: video ready
```

| Log line | Meaning |
|---|---|
| `setMediaKeys: attaching CDM` | Attaching the CDM to `VideoPlayer` |
| `setMediaKeys: ready` | CDM is ready |
| `encrypted` | Encrypted sample detected; CDM session created |
| `waitingforkey` | Waiting on license / key |
| `loadedmetadata: video ready` | Metadata loaded; playback can proceed |

## Project layout

```
src/
├── App.tsx                        # Entry: list ↔ player
├── data/
│   └── contents.ts                # Playable content catalog
├── screens/
│   ├── ContentListScreen.tsx      # Content picker
│   └── PlayerScreen.tsx           # Player + diagnostic panel
├── types/
│   └── ContentItem.ts             # Content model
└── utils/
    ├── VideoHandler.ts            # VideoPlayer wiring
    └── playbackDiag.ts            # Diagnostic helpers
```

## Clean reinstall

To remove build outputs and dependencies:

```bash
npm run clean
npm install
```


---

DoveRunner[^1] Multi-DRM을 Vega OS(Amazon Fire TV)에서 재생하는 샘플 앱입니다.

콘텐츠 목록에서 Clear, Widevine, PlayReady 중 하나를 선택해 재생할 수 있습니다. 플레이어 화면에는 DRM 초기화 흐름(EME 이벤트, 라이선스 요청 등)을 확인할 수 있는 진단 로그 패널이 포함되어 있습니다.

## Vega OS 개요

Vega OS는 Amazon Fire TV 기기를 위한 Amazon의 네이티브 개발 플랫폼입니다. [^2] 표준 Android 기반이 아닌 별도의 Linux 기반 OS로, Amazon이 관리하는 out-of-tree React Native 구현을 사용합니다. [^3]

| 항목 | 내용 |
|---|---|
| React Native | 0.72 (Amazon out-of-tree 구현) [^3] |
| 미디어 재생 | @amazon-devices/react-native-w3cmedia (W3C HTMLMediaElement) [^3][^4] |
| UI / 플랫폼 API | @amazon-devices/react-native-kepler [^3] |
| 미디어 백엔드 | GStreamer (하드웨어 가속) |

### 유의사항

- **가상 디바이스에서는 DRM 재생 불가** — Widevine L1, PlayReady SL3000은 물리 디바이스의 TEE(Trusted Execution Environment)가 필요합니다.
- **표준 Android/React Native와 다름** — `@amazon-devices/*` 패키지를 사용하며, 일반 React Native 라이브러리는 동작하지 않을 수 있습니다.

Vega OS 입문·React Native·성능·미디어(포맷·코덱·DRM)는 [^5][^3][^6][^4], SDK·도구 설치 요구사항은 [^7], 공식 비디오 샘플은 [^8]을 참고하세요.

## Sample 실행 방법

```bash
npm install
```

`npm install` 실행 시 `shaka-setup/build.sh`가 자동으로 실행되어 Shaka Player를 빌드합니다. 최초 실행 시 GitHub에서 소스를 clone하므로 인터넷 연결이 필요하며, 수 분 정도 소요될 수 있습니다.

## 빌드 및 실행

### 물리 디바이스 (DRM 재생 가능)

DRM 콘텐츠를 재생하려면 반드시 물리 디바이스가 필요합니다.

```bash
# 연결된 디바이스 확인
% vega device list
```

#### 앱 빌드
```bash
# 앱 빌드 (Release + Debug 모두)
% npm run build:app
# npm run build:debug
# npm run build:release
```
#### 빌드 결과물

`npm run build:app` 실행 후 `build/` 폴더에 생성됩니다.

```
build/
  ├── armv7-release/      # 물리 디바이스 — Release
  ├── armv7-debug/        # 물리 디바이스 — Debug
  ├── aarch64-release/    # 가상 디바이스 ARM — Release
  ├── aarch64-debug/      # 가상 디바이스 ARM — Debug
  ├── x86_64-release/     # 가상 디바이스 x86_64 — Release
  └── x86_64-debug/       # 가상 디바이스 x86_64 — Debug
```
각 폴더 안에 `.vpkg` 파일을 `vega run-app`으로 디바이스에 설치합니다.

```bash
# 설치 및 실행
% vega run-app build/armv7-release/multi-drm-vegaos-sample_armv7.vpkg
```

### 가상 디바이스 (Clear 콘텐츠만 가능)

> **주의:** 가상 디바이스에서는 DRM 콘텐츠가 재생되지 않습니다.  
> Clear 콘텐츠(Sintel HLS/DASH) 확인 목적으로만 사용하세요.

```bash
# 가상 디바이스 시작
% vega virtual-device start

# 앱 빌드 및 설치 실행
% npm run build:app
% vega run-app build/x86_64-release/multi-drm-vegaos-sample_x86_64.vpkg \
--deviceId VirtualDevice

# 사용 후 종료
% vega virtual-device stop
```

## 기본 제공 콘텐츠

| 항목 | 포맷 | DRM |
|---|---|---|
| Sintel (HLS) | HLS | 없음 (Clear) |
| Sintel (DASH) | MPEG-DASH | 없음 (Clear) |
| Tears of Steel - Widevine | MPEG-DASH | Widevine |
| Tears of Steel - PlayReady | MPEG-DASH | PlayReady |

모든 콘텐츠는 DoveRunner DEMO 서버에서 제공됩니다. DRM 콘텐츠는 DoveRunner 라이선스 서버를 사용합니다.

## 자신의 콘텐츠 추가

`src/data/contents.ts`에 항목을 추가합니다.

```typescript
{
  id: 'my_content',                         // 고유 ID (목록 키로 사용)
  title: '콘텐츠 제목',
  description: '설명',
  uri: '재생할 콘텐츠 URL',
  format: 'MPD',                            // 'MPD' | 'HLS' | 'MP4'
  drm_scheme: 'com.widevine.alpha',         // DRM 미사용 시 제거
  drm_license_uri: '라이선스 서버 URL',
  drm_license_header: [
    ['pallycon-customdata-v2', '토큰 값'], // DoveRunner 인증 토큰
  ],
  secure: true,                             // true: HW 보안(WV L1 / PR SL3000)
                                            // false: SW 보안(WV L3 / PR SL150)
}
```

## 진단 로그 패널

플레이어 화면 우측 패널에서 DRM 초기화 흐름을 실시간으로 확인할 수 있습니다.

```
play: Widevine TOS Sample | drm=com.widevine.alpha
[VH#1] load: MPD drm=WV uri=https://drm-contents.doverunner.com/...
[VH#1] [EME] setMediaKeys: attaching CDM
[VH#1] [EME] setMediaKeys: ready
[VH#1] [EME] encrypted: content is encrypted
[VH#1] [EME] waitingforkey: license request in progress
[VH#1] loadedmetadata: video ready
```

| 로그 | 의미 |
|---|---|
| `setMediaKeys: attaching CDM` | CDM(콘텐츠 복호화 모듈)을 VideoPlayer에 연결 중 |
| `setMediaKeys: ready` | CDM 연결 완료 |
| `encrypted` | 콘텐츠에서 암호화 감지, CDM 세션 생성됨 |
| `waitingforkey` | 라이선스 키 요청 중 |
| `loadedmetadata: video ready` | 영상 메타데이터 로드 완료, 재생 가능 상태 |

## 프로젝트 구조

```
src/
├── App.tsx                        # 앱 진입점 (콘텐츠 목록 ↔ 플레이어 전환)
├── data/
│   └── contents.ts                # 재생 콘텐츠 목록
├── screens/
│   ├── ContentListScreen.tsx      # 콘텐츠 선택 화면
│   └── PlayerScreen.tsx           # 플레이어 화면 (진단 로그 패널 포함)
├── types/
│   └── ContentItem.ts             # 콘텐츠 타입 정의
└── utils/
    ├── VideoHandler.ts            # VideoPlayer 초기화 및 이벤트 처리
    └── playbackDiag.ts            # 진단 로그 유틸리티
```

## 초기화 (재설치)

빌드 산출물과 의존성을 모두 제거하려면:

```bash
npm run clean
npm install
```

---

[^1]: DoveRunner — https://doverunner.com
[^2]: Vega OS documentation — https://developer.amazon.com/docs/vega/vega.html
[^3]: React Native overview and @amazon-devices packages — https://developer.amazon.com/docs/vega/0.22/vega-rn-overview.html
[^4]: Media player (formats, codecs, DRM) — https://developer.amazon.com/docs/vega/0.22/media-player.html
[^5]: Vega OS getting started — https://developer.amazon.com/docs/vega/0.22/vega-get-started.html
[^6]: Performance overview — https://developer.amazon.com/docs/vega/0.22/improve-performance-overview.html
[^7]: Vega SDK installation and requirements — https://developer.amazon.com/docs/vega/0.21/install-vega-sdk.html
[^8]: Vega video sample (AmazonAppDev) — https://github.com/AmazonAppDev/vega-video-sample/blob/main/README.md