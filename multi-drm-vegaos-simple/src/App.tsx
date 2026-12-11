import { useHideSplashScreenCallback } from '@amazon-devices/react-native-kepler';
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableHighlight, View } from 'react-native';
import { ContentItem } from './types/ContentItem';
import PlayerScreen from './screens/PlayerScreen';

const CONTENT: ContentItem = {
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
};

// const CONTENT: ContentItem = {
//   uri: 'https://drm-contents.doverunner.com/DEMO/app/tears_of_steel/dash/stream.mpd',
//   format: 'MPD',
//   drm_scheme: 'com.microsoft.playready',
//   drm_license_uri: 'https://drm-license.doverunner.com/ri/licenseManager.do',
//   drm_license_header: [
//     [
//       'pallycon-customdata-v2',
//       'eyJrZXlfcm90YXRpb24iOmZhbHNlLCJyZXNwb25zZV9mb3JtYXQiOiJvcmlnaW5hbCIsInVzZXJfaWQiOiJ2ZWdhLWRlbW8tdG9zLWFkdmFuY2VkIiwiZHJtX3R5cGUiOiJwbGF5cmVhZHkiLCJzaXRlX2lkIjoiREVNTyIsImhhc2giOiJFN3NsT1Z1b1h3TEVUVDNMQk5MblJHc1A1b2Nrc1pRZkF0akJLUCtOWnJZPSIsImNpZCI6ImRlbW8tdG9zLWFkdmFuY2VkIiwicG9saWN5IjoiOVdxSVdrZGhweFZHSzhQU0lZY25Kc2N2dUE5c3hndWJMc2QrYWp1XC9ib21RWlBicUkreGFlWWZRb2Nja3Z1RWZ4RGNjbTdjV2RWWHFyZE1nQVFqbXFaOW83WExGejIwTmhtSnZJaXdRYnVoS2grQzJmSUhMOU91MVNPQXNoUFNBVmR4YVlVSkpybFo1VTF1NVBjZXIxNDVaQnM3Z3N2UXNJbGw5RlR2V2p0N21oWjhyd3o3cm1TWHFEQXRHamE0bHJxNFVxbUJiMTQzb0V3VVFVOVdYYXdIalV4TTVvN3lzR2d2RFdIem5yMHBNQlhvRld0NGV0UmZudnRMaEdacFgiLCJ0aW1lc3RhbXAiOiIyMDI2LTA0LTE0VDA5OjM0OjI1WiJ9',
//     ],
//   ],
//   secure: true,
// };

const App = () => {
  const [playing, setPlaying] = useState(true);
  const hideSplashScreen = useHideSplashScreenCallback();

  useEffect(() => {
    hideSplashScreen();
  }, [hideSplashScreen]);

  if (playing) {
    return <PlayerScreen content={CONTENT} onBack={() => setPlaying(false)} />;
  }

  return (
    <View style={styles.idle}>
      <TouchableHighlight
        // TouchableHighlight supports hasTVPreferredFocus at runtime, but the
        // React Native 0.72 type definitions do not declare it.
        // @ts-expect-error: prop missing from TouchableHighlightProps
        hasTVPreferredFocus
        style={styles.playBtn}
        onPress={() => setPlaying(true)}
        underlayColor="#d4891a"
      >
        <Text style={styles.playBtnText}>▶ Play</Text>
      </TouchableHighlight>
    </View>
  );
};

const styles = StyleSheet.create({
  idle: {
    flex: 1,
    backgroundColor: '#0a0a0a',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 32,
  },
  playBtn: {
    paddingHorizontal: 48,
    paddingVertical: 16,
    borderRadius: 8,
    backgroundColor: '#f5a623',
  },
  playBtnText: {
    color: '#000000',
    fontSize: 20,
    fontWeight: '700',
  },
});

export default App;
