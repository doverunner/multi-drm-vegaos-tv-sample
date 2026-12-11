import { useHideSplashScreenCallback } from '@amazon-devices/react-native-kepler';
import React, { useEffect, useState } from 'react';
import { ContentItem } from './types/ContentItem';
import ContentListScreen from './screens/ContentListScreen';
import PlayerScreen from './screens/PlayerScreen';

type Screen = 'list' | 'player';

const App = () => {
  const [screen, setScreen] = useState<Screen>('list');
  const [selectedContent, setSelectedContent] = useState<ContentItem | null>(
    null,
  );

  const hideSplashScreen = useHideSplashScreenCallback();

  useEffect(() => {
    hideSplashScreen();
  }, [hideSplashScreen]);

  const onSelectContent = (item: ContentItem) => {
    setSelectedContent(item);
    setScreen('player');
  };

  const onBackFromPlayer = () => {
    setScreen('list');
    setSelectedContent(null);
  };

  if (screen === 'player' && selectedContent) {
    return <PlayerScreen content={selectedContent} onBack={onBackFromPlayer} />;
  }

  return <ContentListScreen onSelectContent={onSelectContent} />;
};

export default App;
