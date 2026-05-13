# Multi-DRM Vega OS Simple

DoveRunner[^1] minimal sample for Multi-DRM playback on Vega OS (Amazon Fire TV).

When you run the app, DRM playback starts immediately with no separate menu. Use it to quickly verify basic DRM integration.

### Vega OS overview

Vega OS is Amazon's native development platform for Amazon Fire TV devices.[^2] It is a separate Linux-based OS, not standard Android, and uses Amazon's out-of-tree React Native implementation.[^3]

| Item | Details |
|---|---|
| React Native | 0.72 (Amazon out-of-tree) [^3] |
| Media playback | `@amazon-devices/react-native-w3cmedia` (W3C `HTMLMediaElement`) [^3][^4] |
| UI / platform APIs | `@amazon-devices/react-native-kepler` [^3] |
| Media backend | GStreamer (hardware acceleration) |

#### Notes

- **No DRM on the virtual device** - Widevine L1 and PlayReady SL3000 require a TEE (Trusted Execution Environment) on a physical device.
- **Not standard Android/React Native** - Use `@amazon-devices/*` packages; typical React Native libraries may not work.

For Vega OS onboarding, React Native, performance, and media (formats, codecs, DRM), see [^5][^3][^6][^4]; for SDK and tooling requirements, [^7]; for the official video sample, [^8].

### Run the sample

```bash
npm install
```

Running `npm install` runs `shaka-setup/build.sh`, which builds Shaka Player. The first run clones sources from GitHub, so you need internet access; it may take several minutes.

### Build and run

#### Physical device (DRM playback)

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
  ├── armv7-release/      # Physical device - Release
  ├── armv7-debug/        # Physical device - Debug
  ├── aarch64-release/    # Virtual device ARM - Release
  ├── aarch64-debug/      # Virtual device ARM - Debug
  ├── x86_64-release/     # Virtual device x86_64 - Release
  └── x86_64-debug/       # Virtual device x86_64 - Debug
```

Install the `.vpkg` from the matching folder with `vega run-app`.

```bash
# Install and run
% vega run-app build/armv7-release/multi-drm-vegaos-simple_armv7.vpkg
```


#### Virtual device (Clear content only)

> **Warning:** DRM content does not play on the virtual device.
> Use it only to verify Clear content.

Switch `CONTENT` in `src/App.tsx` to Clear content first, then run.

```bash
# Start virtual device
% vega virtual-device start

# Build and install the app
% npm run build:app
% vega run-app build/x86_64-release/multi-drm-vegaos-simple_x86_64.vpkg \
--deviceId VirtualDevice

# Stop when done
% vega virtual-device stop
```

### Bundled content

The sample is configured with DoveRunner DEMO **Tears of Steel**.

| Field | Value |
|---|---|
| Format | MPEG-DASH |
| DRM | Widevine (default) / PlayReady (toggle via comments) |
| License server | DoveRunner |

### Change DRM scheme

The default is **Widevine**. To use **PlayReady**, swap the two `CONTENT` blocks in `src/App.tsx`.

```typescript
// Widevine (default) - comment out this block
const CONTENT: ContentItem = {
  drm_scheme: 'com.widevine.alpha',
  ...
};

// PlayReady - uncomment this block
// const CONTENT: ContentItem = {
//   drm_scheme: 'com.microsoft.playready',
//   ...
// };
```

### Use your own content

Edit the `CONTENT` object in `src/App.tsx`.

```typescript
const CONTENT: ContentItem = {
  uri: 'https://your-content-url',
  format: 'MPD',
  drm_scheme: 'com.widevine.alpha',         // Omit when not using DRM
  drm_license_uri: 'https://your-license-server',
  drm_license_header: [
    ['pallycon-customdata-v2', 'token'],   // DoveRunner auth token
  ],
  secure: true,                             // true: HW (WV L1 / PR SL3000)
                                            // false: SW (WV L3 / PR SL150)
};
```

### Project layout

```
src/
├── App.tsx                  # Content config and app entry
├── screens/
│   └── PlayerScreen.tsx     # Player screen (fullscreen)
├── types/
│   └── ContentItem.ts       # Content type definitions
└── utils/
    └── VideoHandler.ts      # VideoPlayer init and events
```

### Clean reinstall

To remove build outputs and dependencies:

```bash
npm run clean
npm install
```

------


DoveRunner[^1] Multi-DRM을 Vega OS(Amazon Fire TV)에서 재생하는 최소 구성 샘플입니다.

앱을 실행하면 별도 메뉴 없이 즉시 DRM 콘텐츠 재생이 시작됩니다. DRM 연동의 기본 동작을 빠르게 확인하는 용도로 사용합니다.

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
% vega run-app build/armv7-release/multi-drm-vegaos-simple_armv7.vpkg
```


### 가상 디바이스 (Clear 콘텐츠만 가능)

> **주의:** 가상 디바이스에서는 DRM 콘텐츠가 재생되지 않습니다.  
> Clear 콘텐츠 확인 목적으로만 사용하세요.

먼저 `src/App.tsx`의 `CONTENT`를 Clear 콘텐츠로 교체한 후 실행합니다.

```bash
# 가상 디바이스 시작
% vega virtual-device start

# 앱 빌드 및 설치 실행
% npm run build:app
% vega run-app build/x86_64-release/multi-drm-vegaos-simple_x86_64.vpkg \
--deviceId VirtualDevice

# 사용 후 종료
% vega virtual-device stop
```

## 기본 제공 콘텐츠

샘플에는 DoveRunner DEMO 계정의 Tears of Steel 콘텐츠가 설정되어 있습니다.

| 항목 | 값 |
|---|---|
| 포맷 | MPEG-DASH |
| DRM | Widevine (기본값) / PlayReady (주석 전환) |
| 라이선스 서버 | DoveRunner |

## DRM 스킴 변경

기본값은 **Widevine**입니다. **PlayReady**로 변경하려면 `src/App.tsx`에서 두 `CONTENT` 블록을 교체합니다.

```typescript
// Widevine (기본값) — 이 블록을 주석 처리
const CONTENT: ContentItem = {
  drm_scheme: 'com.widevine.alpha',
  ...
};

// PlayReady — 이 블록의 주석 해제
// const CONTENT: ContentItem = {
//   drm_scheme: 'com.microsoft.playready',
//   ...
// };
```

## 자신의 콘텐츠로 교체

`src/App.tsx`의 `CONTENT` 객체를 수정합니다.

```typescript
const CONTENT: ContentItem = {
  uri: '재생할 콘텐츠 URL',
  format: 'MPD',
  drm_scheme: 'com.widevine.alpha',         // DRM 미사용 시 제거
  drm_license_uri: '라이선스 서버 URL',
  drm_license_header: [
    ['pallycon-customdata-v2', '토큰 값'], // DoveRunner 인증 토큰
  ],
  secure: true,                             // true: HW 보안(WV L1 / PR SL3000)
                                            // false: SW 보안(WV L3 / PR SL150)
};
```

## 프로젝트 구조

```
src/
├── App.tsx                  # 콘텐츠 설정 및 앱 진입점
├── screens/
│   └── PlayerScreen.tsx     # 플레이어 화면 (풀스크린)
├── types/
│   └── ContentItem.ts       # 콘텐츠 타입 정의
└── utils/
    └── VideoHandler.ts      # VideoPlayer 초기화 및 이벤트 처리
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

