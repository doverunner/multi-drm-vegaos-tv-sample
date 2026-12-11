import { ContentItem } from '../types/ContentItem';

export const CONTENTS: ContentItem[] = [
  // ─── Clear (no DRM) ───────────────────────────────────────────────────────
  {
    id: 'hls_clear',
    title: 'Sintel (HLS)',
    description: 'Clear HLS stream – no DRM',
    uri: 'https://drm-contents.doverunner.com/DEMO/app/sintel-noenc/hls/master.m3u8',
    format: 'HLS',
    secure: false,
  },
  {
    id: 'dash_clear',
    title: 'Sintel (DASH)',
    description: 'Clear DASH stream – no DRM',
    uri: 'https://drm-contents.doverunner.com/DEMO/app/sintel-noenc/dash/stream.mpd',
    format: 'MPD',
    secure: false,
  },

  // ─── Widevine DRM ─────────────────────────────────────────────────────────
  {
    id: 'widevine_doverunner_drm',
    title: 'Tears of Steel - Widevine',
    description: 'Widevine DASH – DoveRunner License Server',
    uri: 'https://drm-contents.doverunner.com/DEMO/app/tears_of_steel/dash/stream.mpd',
    format: 'MPD',
    drm_scheme: 'com.widevine.alpha',
    drm_license_uri: 'https://drm-license.doverunner.com/ri/licenseManager.do',
    drm_license_header: [
      [
        'pallycon-customdata-v2',
        'eyJrZXlfcm90YXRpb24iOmZhbHNlLCJyZXNwb25zZV9mb3JtYXQiOiJvcmlnaW5hbCIsInVzZXJfaWQiOiJ2ZWdhLWRlbW8tdG9zLWFkdmFuY2VkIiwiZHJtX3R5cGUiOiJ3aWRldmluZSIsInNpdGVfaWQiOiJERU1PIiwiaGFzaCI6IldCTjNCZ2VxOE1remswQUVXOWNOZzhmNlYrXC9vUTk0MDlhaklIVDMzMUxrPSIsImNpZCI6ImRlbW8tdG9zLWFkdmFuY2VkIiwicG9saWN5IjoiOVdxSVdrZGhweFZHSzhQU0lZY25Kc2N2dUE5c3hndWJMc2QrYWp1XC9ib21RWlBicUkreGFlWWZRb2Nja3Z1RWZ4RGNjbTdjV2RWWHFyZE1nQVFqbXFaOW83WExGejIwTmhtSnZJaXdRYnVoS2grQzJmSUhMOU91MVNPQXNoUFNBVmR4YVlVSkpybFo1VTF1NVBjZXIxNDVaQnM3Z3N2UXNJbGw5RlR2V2p0N21oWjhyd3o3cm1TWHFEQXRHamE0bHJxNFVxbUJiMTQzb0V3VVFVOVdYYXdIalV4TTVvN3lzR2d2RFdIem5yMHBNQlhvRld0NGV0UmZudnRMaEdacFgiLCJ0aW1lc3RhbXAiOiIyMDI2LTA0LTE1VDA1OjQ0OjAyWiJ9',
      ],
    ],
    secure: true,
  },

  // ─── PlayReady DRM ────────────────────────────────────────────────────────
  {
    id: 'playready_doverunner_drm',
    title: 'Tears of Steel - PlayReady',
    description: 'PlayReady DASH – DoveRunner License Server',
    uri: 'https://drm-contents.doverunner.com/DEMO/app/tears_of_steel/dash/stream.mpd',
    format: 'MPD',
    drm_scheme: 'com.microsoft.playready',
    drm_license_uri: 'https://drm-license.doverunner.com/ri/licenseManager.do',
    drm_license_header: [
      [
        'pallycon-customdata-v2',
        'eyJrZXlfcm90YXRpb24iOmZhbHNlLCJyZXNwb25zZV9mb3JtYXQiOiJvcmlnaW5hbCIsInVzZXJfaWQiOiJ2ZWdhLWRlbW8tdG9zLWFkdmFuY2VkIiwiZHJtX3R5cGUiOiJwbGF5cmVhZHkiLCJzaXRlX2lkIjoiREVNTyIsImhhc2giOiJFN3NsT1Z1b1h3TEVUVDNMQk5MblJHc1A1b2Nrc1pRZkF0akJLUCtOWnJZPSIsImNpZCI6ImRlbW8tdG9zLWFkdmFuY2VkIiwicG9saWN5IjoiOVdxSVdrZGhweFZHSzhQU0lZY25Kc2N2dUE5c3hndWJMc2QrYWp1XC9ib21RWlBicUkreGFlWWZRb2Nja3Z1RWZ4RGNjbTdjV2RWWHFyZE1nQVFqbXFaOW83WExGejIwTmhtSnZJaXdRYnVoS2grQzJmSUhMOU91MVNPQXNoUFNBVmR4YVlVSkpybFo1VTF1NVBjZXIxNDVaQnM3Z3N2UXNJbGw5RlR2V2p0N21oWjhyd3o3cm1TWHFEQXRHamE0bHJxNFVxbUJiMTQzb0V3VVFVOVdYYXdIalV4TTVvN3lzR2d2RFdIem5yMHBNQlhvRld0NGV0UmZudnRMaEdacFgiLCJ0aW1lc3RhbXAiOiIyMDI2LTA0LTE0VDA5OjM0OjI1WiJ9',
      ],
    ],
    secure: true,
  },
];
