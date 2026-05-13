# Amazon Fire TV Vega OS — Multi-DRM Samples

DoveRunner[^1] sample apps for Multi-DRM playback on Vega OS (Amazon Fire TV).

This repository contains two samples with different levels of complexity. Choose based on your goal.

> **Prerequisites:** Running these samples requires the Vega SDK and an Amazon Fire TV physical device (or virtual device). DRM content playback is only supported on a physical device. See the [Vega SDK installation guide](https://developer.amazon.com/docs/vega/0.21/install-vega-sdk.html) for setup instructions.

| | [multi-drm-vegaos-sample](multi-drm-vegaos-sample/) | [multi-drm-vegaos-simple](multi-drm-vegaos-simple/) |
|---|---|---|
| **Purpose** | Full-featured sample with content list and diagnostic log panel | Minimal single-screen sample for quick DRM verification |
| **UI** | Content list screen → Player screen | Player screen only (playback starts immediately) |
| **Content** | Clear / Widevine / PlayReady selectable from list | Single content, DRM scheme toggled via code comments |
| **Diagnostic panel** | Real-time DRM initialization log (EME events, license requests) | None |
| **When to use** | Exploring DRM flows in detail | Quickly verifying basic DRM integration |

## Samples

### [multi-drm-vegaos-sample](multi-drm-vegaos-sample/)

Full-featured sample app. A content list lets you pick Clear, Widevine, or PlayReady content. The player screen includes a diagnostic log panel showing DRM initialization in real time — EME events, license requests, and related traces.

```
Content list screen
  └─ Select content (Clear / Widevine / PlayReady)
       └─ Player screen
            ├─ Video player (left)
            └─ Diagnostic log panel (right)
```

→ See [multi-drm-vegaos-sample/README.md](multi-drm-vegaos-sample/README.md)

---

### [multi-drm-vegaos-simple](multi-drm-vegaos-simple/)

Minimal sample app. DRM playback starts immediately on launch with no menu. The DRM scheme (Widevine / PlayReady) is toggled by swapping code blocks in `src/App.tsx`. Use it to verify the basics of DRM integration with the least surrounding code.

→ See [multi-drm-vegaos-simple/README.md](multi-drm-vegaos-simple/README.md)

---

DoveRunner[^1] Multi-DRM을 Vega OS(Amazon Fire TV)에서 재생하는 샘플 앱 모음입니다.

> **사전 요구사항:** 샘플을 실행하려면 Vega SDK 설치와 Amazon Fire TV 물리 디바이스(또는 가상 디바이스)가 필요합니다. DRM 콘텐츠 재생은 반드시 물리 디바이스에서만 가능합니다. 자세한 내용은 [Vega SDK 설치 가이드](https://developer.amazon.com/docs/vega/0.21/install-vega-sdk.html)를 참고하세요.

복잡도가 다른 두 가지 샘플이 있습니다. 목적에 맞게 선택하세요.

| | [multi-drm-vegaos-sample](multi-drm-vegaos-sample/) | [multi-drm-vegaos-simple](multi-drm-vegaos-simple/) |
|---|---|---|
| **목적** | 콘텐츠 목록 + 진단 로그 패널이 포함된 풀 기능 샘플 | DRM 기본 동작을 빠르게 확인하기 위한 최소 구성 샘플 |
| **UI** | 콘텐츠 목록 화면 → 플레이어 화면 | 플레이어 화면만 (앱 실행 시 즉시 재생 시작) |
| **콘텐츠** | 목록에서 Clear / Widevine / PlayReady 선택 가능 | 단일 콘텐츠, 코드 주석으로 DRM 스킴 전환 |
| **진단 패널** | EME 이벤트·라이선스 요청 실시간 로그 | 없음 |
| **적합한 경우** | DRM 흐름을 상세히 파악하고 싶을 때 | DRM 연동 기본 동작을 빠르게 확인하고 싶을 때 |

## 샘플

### [multi-drm-vegaos-sample](multi-drm-vegaos-sample/)

풀 기능 샘플 앱입니다. 콘텐츠 목록에서 Clear, Widevine, PlayReady 중 하나를 선택해 재생할 수 있습니다. 플레이어 화면에는 DRM 초기화 흐름(EME 이벤트, 라이선스 요청 등)을 실시간으로 확인할 수 있는 진단 로그 패널이 포함되어 있습니다.

```
콘텐츠 목록 화면
  └─ 콘텐츠 선택 (Clear / Widevine / PlayReady)
       └─ 플레이어 화면
            ├─ 비디오 플레이어 (좌측)
            └─ 진단 로그 패널 (우측)
```

→ [multi-drm-vegaos-sample/README.md](multi-drm-vegaos-sample/README.md) 참고

---

### [multi-drm-vegaos-simple](multi-drm-vegaos-simple/)

최소 구성 샘플 앱입니다. 앱 실행 시 메뉴 없이 즉시 DRM 콘텐츠 재생이 시작됩니다. DRM 스킴(Widevine / PlayReady)은 `src/App.tsx`에서 코드 블록 주석 전환으로 변경합니다. 최소한의 코드로 DRM 연동의 기본 동작을 확인하는 데 적합합니다.

→ [multi-drm-vegaos-simple/README.md](multi-drm-vegaos-simple/README.md) 참고

---

[^1]: DoveRunner — https://doverunner.com
