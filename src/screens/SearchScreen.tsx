// src/screens/SearchScreen.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  Image,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import TrackPlayer, { useTrackPlayerEvents, Event } from 'react-native-track-player';
import { searchItunes, OnlineSong } from '../api/musicApi';
import { Theme } from '../styles/Theme';

type Props = {
  onClose: () => void;
};

export default function SearchScreen({ onClose }: Props) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<OnlineSong[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentTrackId, setCurrentTrackId] = useState<string | null>(null);

  // Track currently playing song
  useTrackPlayerEvents([Event.PlaybackTrackChanged], async (event) => {
    if (event.nextTrack !== null) {
      const track = await TrackPlayer.getTrack(event.nextTrack);
      setCurrentTrackId(track?.id || null);
    } else {
      setCurrentTrackId(null);
    }
  });

  // Search songs from Saavn API
  async function handleSearch() {
    if (!query.trim()) return;
    setLoading(true);
    try {
      const songs = await searchItunes(query.trim());
      setResults(songs);
    } catch (err) {
      console.warn('Search error:', err);
      setResults([]);
    }
    setLoading(false);
  }

  // Play a selected song
async function playSong(song: OnlineSong) {
  await TrackPlayer.reset();
  await TrackPlayer.add({
    id: song.id,
    url: song.url,
    title: song.title,
    artist: song.subtitle,
    artwork: song.image,
  });
  await TrackPlayer.play();
}

  return (
    <View style={styles.container}>
      {/* Header with search input */}
      <View style={styles.header}>
        <TextInput
          style={styles.input}
          placeholder="Search songs..."
          placeholderTextColor={Theme.colors.textMuted}
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={handleSearch}
        />
        <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
          <Text style={{ fontSize: 18, color: Theme.colors.primary }}>Close</Text>
        </TouchableOpacity>
      </View>

      {/* Loading indicator */}
      {loading && <ActivityIndicator size="large" color={Theme.colors.primary} style={{ marginTop: 16 }} />}

      {/* No results */}
      {!loading && results.length === 0 && query.trim() !== '' && (
        <Text style={styles.noResults}>No results found</Text>
      )}

      {/* Results list */}
      <FlatList
        data={results}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 80 }}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.item, item.id === currentTrackId && styles.activeItem]}
            onPress={() => playSong(item)}
          >
            {item.image ? (
              <Image source={{ uri: item.image }} style={styles.artwork} />
            ) : (
              <View style={styles.artworkPlaceholder}>
                <Text style={{ color: Theme.colors.textMuted }}>🎵</Text>
              </View>
            )}

            <View style={styles.info}>
              <Text style={[styles.title, item.id === currentTrackId && styles.activeText]} numberOfLines={1}>
                {item.title}
              </Text>
              <Text style={styles.artist} numberOfLines={1}>
                {item.subtitle}
              </Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Theme.colors.background, padding: Theme.spacing.lg },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: Theme.spacing.md },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    borderRadius: 8,
    paddingHorizontal: Theme.spacing.md,
    height: 40,
    color: Theme.colors.text,
  },
  closeBtn: { marginLeft: Theme.spacing.md },
  noResults: {
    marginTop: Theme.spacing.md,
    color: Theme.colors.textMuted,
    textAlign: 'center',
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Theme.spacing.md,
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.borderRadius.md,
    padding: Theme.spacing.sm,
  },
  activeItem: {
    backgroundColor: 'rgba(52,199,89,0.1)',
  },
  artwork: { width: 50, height: 50, borderRadius: 8, backgroundColor: '#333' },
  artworkPlaceholder: {
    width: 50,
    height: 50,
    borderRadius: 8,
    backgroundColor: Theme.colors.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  info: { flex: 1, marginLeft: 12 },
  title: { fontSize: Theme.fontSizes.md, fontWeight: '600', color: Theme.colors.text },
  artist: { fontSize: Theme.fontSizes.sm, color: Theme.colors.textMuted },
  activeText: { color: Theme.colors.primary },
});
