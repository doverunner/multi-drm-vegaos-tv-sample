import React from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableHighlight,
  View,
} from 'react-native';
import { CONTENTS } from '../data/contents';
import { ContentItem } from '../types/ContentItem';

interface Props {
  onSelectContent: (item: ContentItem) => void;
}

const ContentListScreen = ({ onSelectContent }: Props) => {
  const renderItem = ({ item }: { item: ContentItem }) => {
    const drmLabel =
      item.drm_scheme === 'com.widevine.alpha'
        ? 'Widevine'
        : item.drm_scheme === 'com.microsoft.playready'
        ? 'PlayReady'
        : null;

    return (
      <TouchableHighlight
        style={styles.item}
               onPress={() => onSelectContent(item)}
        underlayColor="#2a2a2a"
      >
        <View style={styles.itemInner}>
          <View style={styles.itemLeft}>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.description}>{item.description}</Text>
          </View>
          <View style={styles.badges}>
            <Text style={styles.formatBadge}>{item.format}</Text>
            {drmLabel && (
              <Text style={styles.drmBadge}>{drmLabel}</Text>
            )}
          </View>
        </View>
      </TouchableHighlight>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Multi-DRM Vega OS Sample</Text>
      <FlatList
        data={CONTENTS}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        contentContainerStyle={styles.list}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f0f0f',
  },
  header: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#ffffff',
    paddingHorizontal: 48,
    paddingTop: 40,
    paddingBottom: 24,
  },
  list: {
    paddingHorizontal: 48,
    paddingBottom: 40,
  },
  item: {
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#1a1a1a',
  },
  itemInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  itemLeft: {
    flex: 1,
    marginRight: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: 4,
  },
  description: {
    fontSize: 14,
    color: '#888888',
  },
  badges: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  formatBadge: {
    fontSize: 12,
    fontWeight: '600',
    color: '#ffffff',
    backgroundColor: '#333333',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  drmBadge: {
    fontSize: 12,
    fontWeight: '600',
    color: '#000000',
    backgroundColor: '#f5a623',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  separator: {
    height: 8,
  },
});

export default ContentListScreen;
