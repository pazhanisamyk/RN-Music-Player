import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import TrackPlayer, {
  State,
  usePlaybackState,
  useTrackPlayerEvents,
  Event,
} from 'react-native-track-player';
import Icon from 'react-native-vector-icons/MaterialIcons';
import React, { useState, useEffect } from 'react';
import { Theme } from '../styles/Theme';

const MaterialIcon = Icon as any;

type Props = {
  onOpen: () => void;
};

export default function MiniPlayer({ onOpen }: Props) {
  const playbackState = usePlaybackState();
  const [track, setTrack] = useState<any>(null);

  useTrackPlayerEvents([Event.PlaybackTrackChanged], async e => {
    if (e.nextTrack != null) {
      const t = await TrackPlayer.getTrack(e.nextTrack);
      setTrack(t);
    }
  });

  useEffect(() => {
    async function load() {
      const index = await TrackPlayer.getCurrentTrack();
      if (index !== null) {
        setTrack(await TrackPlayer.getTrack(index));
      }
    }
    load();
  }, []);

  if (!track) {
    return null;
  }

  const playing = (playbackState as any).state === State.Playing || playbackState === State.Playing;

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onOpen}
      activeOpacity={0.9}>
      <View style={styles.artworkSmall}>
        {track?.artwork ? (
          <Image source={{ uri: track.artwork }} style={styles.artworkImage} />
        ) : (
          <MaterialIcon
            name="music-note"
            size={20}
            color={Theme.colors.textMuted}
          />
        )}
      </View>


      <View style={{ flex: 1, marginRight: 12 }}>
        <Text style={styles.title} numberOfLines={1}>
          {track.title}
        </Text>
        <Text style={styles.artist} numberOfLines={1}>
          {track.artist}
        </Text>
      </View>

      <View style={styles.controls}>
        <TouchableOpacity onPress={() => TrackPlayer.skipToPrevious()}>
          <MaterialIcon name="skip-previous" size={28} color={Theme.colors.text} />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => (playing ? TrackPlayer.pause() : TrackPlayer.play())}
          style={styles.playBtn}>
          <MaterialIcon
            name={playing ? 'pause' : 'play-arrow'}
            size={28}
            color={Theme.colors.text}
          />
        </TouchableOpacity>

        <TouchableOpacity onPress={() => TrackPlayer.skipToNext()}>
          <MaterialIcon name="skip-next" size={28} color={Theme.colors.text} />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 70,
    paddingHorizontal: Theme.spacing.md,
    backgroundColor: Theme.colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: Theme.spacing.xs,
    borderColor: Theme.colors.border,
    marginHorizontal: Theme.spacing.sm,
    marginBottom: Theme.spacing.sm,
    borderRadius: Theme.borderRadius.lg,
    elevation: Theme.spacing.xl,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.2,
    shadowRadius: Theme.spacing.xl,
  },
  artworkSmall: {
    width: Theme.spacing.xl,
    height: Theme.spacing.xl,
    borderRadius: Theme.borderRadius.md,
    backgroundColor: Theme.colors.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Theme.spacing.sm,
  },
  artworkImage: {
    width: Theme.spacing.xl,
    height: Theme.spacing.xl,
    borderRadius: Theme.borderRadius.md,
  },
  title: {
    fontSize: Theme.fontSizes.md,
    fontWeight: '700',
    color: Theme.colors.text,
  },
  artist: {
    fontSize: Theme.fontSizes.sm,
    color: Theme.colors.primary,
    fontWeight: '600',
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  playBtn: {
    marginRight: Theme.spacing.xs,
    marginLeft: Theme.spacing.xs,
    width: Theme.spacing.xl,
    height: Theme.spacing.xl,
    borderRadius: Theme.borderRadius.xl,
    backgroundColor: Theme.colors.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
