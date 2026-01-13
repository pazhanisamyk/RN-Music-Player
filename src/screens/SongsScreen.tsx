import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Image,
} from 'react-native';
import TrackPlayer, { useTrackPlayerEvents, Event } from 'react-native-track-player';
import { getAllSongs } from '../database/songs';
import { toggleFavorite, getFavorites } from '../database/favorites';

import EqualizerScreen from './EqualizerScreen';
import { Modal } from 'react-native';
import { Theme } from '../styles/Theme';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useFavorites } from '../hooks/useFavorites';

const MaterialIcon = Icon as any;


type Props = {
  onSearch?: () => void;
};

export default function SongsScreen({ onSearch }: Props) {

  const [songs, setSongs] = useState<any[]>([]);
  const { favorites, toggle: handleToggleFavorite } = useFavorites();
  const [query, setQuery] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [currentTrackId, setCurrentTrackId] = useState<string | null>(null);

  useEffect(() => {
    async function getActive() {
      const index = await TrackPlayer.getCurrentTrack();
      if (index !== null) {
        const track = await TrackPlayer.getTrack(index);
        setCurrentTrackId(track?.id || null);
      }
    }
    getActive();
  }, []);

  useTrackPlayerEvents([Event.PlaybackTrackChanged], async (event) => {
    if (event.nextTrack !== null) {
      const track = await TrackPlayer.getTrack(event.nextTrack);
      setCurrentTrackId(track?.id || null);
    } else {
      setCurrentTrackId(null);
    }
  });

  useEffect(() => {
    loadSongs();
  }, []);

  async function loadSongs() {
    const data = await getAllSongs();
    setSongs(data);
  }

  async function playSong(index: number) {
    await TrackPlayer.reset();
    await TrackPlayer.add(
      songs.map(s => ({
        id: s.id,
        url: s.path,
        title: s.title,
        artist: s.artist,
        artwork: s.artwork,
      })),
    );
    await TrackPlayer.skip(index);
    await TrackPlayer.play();
  }

  const filtered = songs.filter(s =>
    s.title.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
        <Text style={styles.header}>My Library</Text>
        <TouchableOpacity onPress={() => setShowSettings(true)}>
          <MaterialIcon name="settings" size={24} color={Theme.colors.text} />
        </TouchableOpacity>
      </View>

      {/* Top search bar or button */}
      <TouchableOpacity onPress={onSearch} style={{ padding: 12 }}>
        <Text style={{ color: Theme.colors.primary }}>Search Online Songs</Text>
      </TouchableOpacity>

      <View style={styles.searchContainer}>
        <MaterialIcon
          name="search"
          size={20}
          color={Theme.colors.textMuted}
          style={{ marginRight: 8 }}
        />
        <TextInput
          placeholder="Search songs, artists..."
          placeholderTextColor={Theme.colors.textMuted}
          value={query}
          onChangeText={setQuery}
          style={styles.search}
        />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        contentContainerStyle={{ paddingBottom: 80 }}
        renderItem={({ item, index }) => (
          <TouchableOpacity
            style={[styles.row, item.id === currentTrackId && styles.activeRow]}
            onPress={() => playSong(index)}
          >
            <View style={styles.artworkPlaceholder}>
              {item.artwork ? (
                <Image source={{ uri: item.artwork }} style={styles.artworkSmall} />
              ) : (
                <MaterialIcon
                  name="music-note"
                  size={24}
                  color={item.id === currentTrackId ? Theme.colors.primary : Theme.colors.textMuted}
                />
              )}
            </View>
            <View style={styles.songInfo}>
              <Text style={[styles.title, item.id === currentTrackId && styles.activeText]} numberOfLines={1}>
                {item.title}
              </Text>
              <Text style={styles.artist} numberOfLines={1}>
                {item.artist}
              </Text>
            </View>
            {item.id === currentTrackId && (
              <MaterialIcon name="equalizer" size={20} color={Theme.colors.primary} style={{ marginRight: 8 }} />
            )}
            <TouchableOpacity
              onPress={() => handleToggleFavorite(item.id)}
              style={styles.favoriteBtn}>
              <MaterialIcon
                name={favorites.has(item.id) ? 'favorite' : 'favorite-border'}
                size={24}
                color={favorites.has(item.id) ? Theme.colors.primary : Theme.colors.textMuted}
              />
            </TouchableOpacity>
          </TouchableOpacity>
        )}
      />

      <Modal visible={showSettings} animationType="slide">
        <EqualizerScreen onClose={() => setShowSettings(false)} />
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
    paddingHorizontal: Theme.spacing.md,
    paddingTop: Theme.spacing.xl,
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Theme.spacing.xl,
  },
  header: {
    fontSize: Theme.fontSizes.xl,
    fontWeight: '800',
    color: Theme.colors.text,
    letterSpacing: -1,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Theme.colors.surfaceLight,
    paddingHorizontal: Theme.spacing.md,
    borderRadius: Theme.borderRadius.lg,
    marginBottom: Theme.spacing.xl,
    borderWidth: 1,
    borderColor: Theme.colors.border,
  },
  search: {
    flex: 1,
    color: Theme.colors.text,
    fontSize: Theme.fontSizes.md,
    paddingVertical: 14,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Theme.spacing.sm,
    marginBottom: Theme.spacing.md,
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  activeRow: {
    backgroundColor: 'rgba(52, 199, 89, 0.05)',
    borderColor: 'rgba(52, 199, 89, 0.1)',
  },
  activeText: {
    color: Theme.colors.primary,
  },
  artworkPlaceholder: {
    width: 56,
    height: 56,
    borderRadius: Theme.borderRadius.md,
    backgroundColor: Theme.colors.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Theme.spacing.md,
  },
  artworkSmall: {
    width: 56,
    height: 56,
    borderRadius: Theme.borderRadius.md,
  },
  songInfo: {
    flex: 1,
  },
  title: {
    fontSize: Theme.fontSizes.md,
    fontWeight: '700',
    color: Theme.colors.text,
  },
  artist: {
    fontSize: Theme.fontSizes.sm,
    color: Theme.colors.textMuted,
    marginTop: 2,
    fontWeight: '500',
  },
  favoriteBtn: {
    padding: Theme.spacing.sm,
  },
});
