import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal, Image, Alert } from 'react-native';
import TrackPlayer, {
  State,
  usePlaybackState,
  useProgress,
  useTrackPlayerEvents,
  Event,
  RepeatMode,
} from 'react-native-track-player';
import Slider from '@react-native-community/slider';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { Theme } from '../styles/Theme';
import LyricsScreen from './LyricsScreen';
import ActionSheet from '../components/ActionSheet';
import QueueModal from '../components/QueueModal';
import { useFavorites } from '../hooks/useFavorites';
import * as RNFS from 'react-native-fs';

const MaterialIcon = Icon as any;

type Props = {
  onClose: () => void;
};

const formatTime = (seconds: number) => {
  if (isNaN(seconds) || seconds < 0) {
    return '00:00';
  }
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins.toString().padStart(2, '0')}:${secs
    .toString()
    .padStart(2, '0')}`;
};

export default function NowPlayingScreen({ onClose }: Props) {
  const playbackState = usePlaybackState();
  const progress = useProgress();
  const { favorites, toggle, isSongFavorite } = useFavorites();
  const [showLyrics, setShowLyrics] = useState(false);
  const [showQueue, setShowQueue] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const [track, setTrack] = useState<any>(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>(RepeatMode.Off);
  const [isShuffle, setIsShuffle] = useState(false);
  const [sleepTimerId, setSleepTimerId] = useState<NodeJS.Timeout | null>(null);

function startSleepTimer(minutes: number) {
  if (sleepTimerId) clearTimeout(sleepTimerId);

  const id = setTimeout(async () => {
    await TrackPlayer.pause();
    Alert.alert('Sleep Timer', 'Playback paused');
  }, minutes * 60 * 1000);

  setSleepTimerId(id);
}

  useEffect(() => {
    if (track?.id) {
      setIsFavorite(favorites.has(track.id));
    }
  }, [favorites, track]);

  useTrackPlayerEvents([Event.PlaybackTrackChanged], async event => {
    if (event.nextTrack != null) {
      const t = await TrackPlayer.getTrack(event.nextTrack);
      setTrack(t);
    }
  });

  // Initial load
  useEffect(() => {
    async function loadTrack() {
      const index = await TrackPlayer.getCurrentTrack();
      if (index !== null) {
        const t = await TrackPlayer.getTrack(index);
        setTrack(t);
      }
      setRepeatMode(await TrackPlayer.getRepeatMode());
    }
    loadTrack();
  }, []);

  const playing = (playbackState as any).state === State.Playing || playbackState === State.Playing;

  const handleToggleFavorite = async () => {
    if (track?.id) {
      toggle(track.id);
    }
  };

  const handleRepeatMode = async () => {
    let nextMode = RepeatMode.Off;
    if (repeatMode === RepeatMode.Off) nextMode = RepeatMode.Queue;
    else if (repeatMode === RepeatMode.Queue) nextMode = RepeatMode.Track;
    else nextMode = RepeatMode.Off;

    await TrackPlayer.setRepeatMode(nextMode);
    setRepeatMode(nextMode);
  };

  const handleShuffle = async () => {
    const nextShuffle = !isShuffle;
    setIsShuffle(nextShuffle);
  };

const options = [
  {
    label: 'Add to Playlist',
    icon: 'playlist-add',
    onPress: () => {
      Alert.alert(
        'Coming Soon',
        'Playlist support will be added next'
      );
    },
  },
  {
    label: isFavorite ? 'Remove from Favorites' : 'Add to Favorites',
    icon: isFavorite ? 'favorite' : 'favorite-border',
    onPress: handleToggleFavorite,
  },
  {
    label: 'Sleep Timer',
    icon: 'timer',
    onPress: () => {
      Alert.alert(
        'Sleep Timer',
        'Stop playback after:',
        [
          { text: '10 minutes', onPress: () => startSleepTimer(10) },
          { text: '30 minutes', onPress: () => startSleepTimer(30) },
          { text: '60 minutes', onPress: () => startSleepTimer(60) },
          { text: 'Cancel', style: 'cancel' },
        ]
      );
    },
  },
  {
    label: 'Go to Artist',
    icon: 'person',
    onPress: () => {
      Alert.alert(
        'Artist',
        track?.artist || 'Unknown Artist'
      );
      // Later: navigate to ArtistScreen
    },
  },
  {
    label: 'Delete from Device',
    icon: 'delete-outline',
    destructive: true,
    onPress: () => {
      Alert.alert(
        'Delete Song',
        'This will permanently delete the song from your device.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: async () => {
              try {
                if (!track?.url) return;

                const path = track.url.replace('file://', '');
                await RNFS.unlink(path);

                await TrackPlayer.skipToNext();
                Alert.alert('Deleted', 'Song removed from device');
              } catch {
                Alert.alert('Error', 'Failed to delete song');
              }
            },
          },
        ]
      );
    },
  },
];


  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
          <MaterialIcon
            name="keyboard-arrow-down"
            size={32}
            color={Theme.colors.text}
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Now Playing</Text>
        <TouchableOpacity onPress={() => setShowOptions(true)}>
          <MaterialIcon name="more-vert" size={24} color={Theme.colors.text} />
        </TouchableOpacity>
      </View>

      <View style={styles.artworkContainer}>
        {track?.artwork ? (
          <Image source={{ uri: track.artwork }} style={styles.artworkImage} />
        ) : (
          <View style={styles.artworkLarge}>
            <MaterialIcon
              name="music-note"
              size={120}
              color={Theme.colors.textMuted}
            />
          </View>
        )}
      </View>

      <View style={styles.metadataContainer}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
          <View style={{ flex: 1 }}>
            <Text style={styles.title} numberOfLines={1}>
              {track?.title || 'Unknown Title'}
            </Text>
            <Text style={styles.artist} numberOfLines={1}>
              {track?.artist || 'Artist Name'}
            </Text>
          </View>
          <TouchableOpacity onPress={handleToggleFavorite}>
            <MaterialIcon
              name={isFavorite ? 'favorite' : 'favorite-border'}
              size={32}
              color={isFavorite ? Theme.colors.primary : Theme.colors.text}
            />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.sliderContainer}>
        <Slider
          value={progress.position}
          maximumValue={progress.duration}
          minimumTrackTintColor={Theme.colors.primary}
          maximumTrackTintColor={Theme.colors.border}
          thumbTintColor={Theme.colors.primary}
          onSlidingComplete={(value: number) => {
            TrackPlayer.seekTo(value);
          }}
        />
        <View style={styles.timeContainer}>
          <Text style={styles.timeText}>{formatTime(progress.position)}</Text>
          <Text style={styles.timeText}>{formatTime(progress.duration)}</Text>
        </View>
      </View>

      <View style={styles.controls}>
        <TouchableOpacity onPress={handleShuffle}>
          <MaterialIcon
            name="shuffle"
            size={24}
            color={isShuffle ? Theme.colors.primary : Theme.colors.textMuted}
          />
        </TouchableOpacity>

        <TouchableOpacity onPress={() => TrackPlayer.skipToPrevious()}>
          <MaterialIcon
            name="skip-previous"
            size={48}
            color={Theme.colors.text}
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.playBtn}
          onPress={() => (playing ? TrackPlayer.pause() : TrackPlayer.play())}>
          <MaterialIcon
            name={playing ? 'pause' : 'play-arrow'}
            size={54}
            color="#FFF"
          />
        </TouchableOpacity>

        <TouchableOpacity onPress={() => TrackPlayer.skipToNext()}>
          <MaterialIcon name="skip-next" size={48} color={Theme.colors.text} />
        </TouchableOpacity>

        <TouchableOpacity onPress={handleRepeatMode}>
          <MaterialIcon
            name={repeatMode === RepeatMode.Track ? 'repeat-one' : 'repeat'}
            size={24}
            color={repeatMode !== RepeatMode.Off ? Theme.colors.primary : Theme.colors.textMuted}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.footer}>
        <TouchableOpacity
          onPress={() => setShowLyrics(true)}
          style={styles.footerBtn}>
          <MaterialIcon
            name="library-music"
            size={20}
            color={Theme.colors.textMuted}
          />
          <Text style={styles.footerText}>Lyrics</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setShowQueue(true)} style={styles.footerBtn}>
          <MaterialIcon
            name="playlist-play"
            size={24}
            color={Theme.colors.textMuted}
          />
          <Text style={styles.footerText}>Up Next</Text>
        </TouchableOpacity>
      </View>

      <Modal visible={showLyrics} animationType="slide">
        <LyricsScreen onClose={() => setShowLyrics(false)} />
      </Modal>

      <QueueModal visible={showQueue} onClose={() => setShowQueue(false)} />

      <ActionSheet
        visible={showOptions}
        onClose={() => setShowOptions(false)}
        title="Song Options"
        options={options}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
    padding: Theme.spacing.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Theme.spacing.md,
  },
  closeBtn: {
    padding: Theme.spacing.xs,
  },
  headerTitle: {
    fontSize: Theme.fontSizes.sm,
    fontWeight: '700',
    color: Theme.colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  artworkContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: Theme.spacing.xl,
  },
  artworkLarge: {
    width: 300,
    height: 300,
    borderRadius: Theme.borderRadius.xl,
    backgroundColor: Theme.colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 20,
    shadowColor: Theme.colors.primary,
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.2,
    shadowRadius: 30,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  artworkImage: {
    width: 300,
    height: 300,
    borderRadius: Theme.borderRadius.xl,
  },
  metadataContainer: {
    alignItems: 'flex-start',
    marginBottom: Theme.spacing.xl,
    paddingHorizontal: Theme.spacing.md,
  },
  title: {
    fontSize: Theme.fontSizes.xl,
    fontWeight: '900',
    color: Theme.colors.text,
    textAlign: 'left',
    letterSpacing: -0.5,
  },
  artist: {
    fontSize: Theme.fontSizes.lg,
    color: Theme.colors.primary,
    marginTop: Theme.spacing.xs,
    textAlign: 'left',
    fontWeight: '600',
  },
  sliderContainer: {
    marginBottom: Theme.spacing.lg,
    paddingHorizontal: Theme.spacing.md,
  },
  timeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: Theme.spacing.xs,
    marginTop: -Theme.spacing.sm,
  },
  timeText: {
    fontSize: Theme.fontSizes.xs,
    color: Theme.colors.textMuted,
    fontWeight: '600',
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Theme.spacing.xxl,
    paddingHorizontal: Theme.spacing.md,
  },
  playBtn: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: Theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 10,
    shadowColor: Theme.colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 15,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderTopColor: Theme.colors.border,
    paddingTop: Theme.spacing.xl,
    marginHorizontal: -Theme.spacing.lg,
  },
  footerBtn: {
    alignItems: 'center',
    flexDirection: 'row',
    backgroundColor: Theme.colors.surfaceLight,
    paddingHorizontal: Theme.spacing.md,
    paddingVertical: Theme.spacing.sm,
    borderRadius: Theme.borderRadius.round,
  },
  footerText: {
    fontSize: Theme.fontSizes.xs,
    color: Theme.colors.text,
    marginLeft: Theme.spacing.xs,
    fontWeight: '700',
  },
});
