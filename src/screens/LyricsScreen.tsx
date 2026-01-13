import React, { useEffect, useRef, useState } from 'react';
import * as RNFS from 'react-native-fs';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import TrackPlayer, { useProgress } from 'react-native-track-player';
import Icon from 'react-native-vector-icons/MaterialIcons';

import { fetchOnlineLyrics, loadLyrics } from '../lyrics/loadLyrics';
import { parseLRC, LyricLine } from '../lyrics/lrcParser';
import { Theme } from '../styles/Theme';

const MaterialIcon = Icon as any;

type Props = {
  onClose: () => void;
};

export default function LyricsScreen({ onClose }: Props) {
  const [lyrics, setLyrics] = useState<LyricLine[]>([]);
  const progress = useProgress();
  const listRef = useRef<FlatList<LyricLine>>(null);

  const ITEM_HEIGHT = 28 + Theme.spacing.sm * 2;

  function cleanMeta(str = '') {
    return str
      .replace(/\(.*?\)|\[.*?\]/g, '')
      .replace(/feat\.?.*/i, '')
      .replace(/-/g, ' ')
      .trim();
  }


  /* ===========================
     LOAD LYRICS (LOCAL → ONLINE)
  =========================== */
  useEffect(() => {
    async function load() {
      const index = await TrackPlayer.getCurrentTrack();
      if (index === null) return;

      const track = await TrackPlayer.getTrack(index);
      if (!track) return;

      // 1️⃣ Try local .lrc file
      if (track.url) {
        const localLyrics = await loadLyrics(track.url as string);
        if (localLyrics?.length) {
          setLyrics(localLyrics);
          return;
        }
      }

      // Online fallback
      const artist = cleanMeta(track.artist ?? '');
      const title = cleanMeta(track.title ?? '');

      const onlineLrc = await fetchOnlineLyrics(artist, title);

      if (onlineLrc) {
        if (onlineLrc.synced) {
          const parsed = parseLRC(onlineLrc.synced);
          setLyrics(parsed);

          // Save to local for next time
          if (track.url) {
            const lrcPath = String(track.url).replace(/\.\w+$/, '.lrc');
            await RNFS.writeFile(lrcPath, onlineLrc.synced, 'utf8').catch(() => { });
          }
        } else if (onlineLrc.plain) {
          const lines = onlineLrc.plain.split('\n').map((text, i) => ({
            time: i * 2, // Dummy time for display
            text: text.trim(),
          })).filter(l => l.text);
          setLyrics(lines);
        }
      }
    }

    load();
  }, []);

  /* ===========================
     ACTIVE LYRIC INDEX
  =========================== */
  const activeIndex = lyrics.length > 1 && lyrics[0].time !== lyrics[1].time - 2 // rough check for mock
    ? lyrics.findIndex((line, i) => {
      const next = lyrics[i + 1];
      return (
        progress.position >= line.time &&
        (!next || progress.position < next.time)
      );
    })
    : -1;

  useEffect(() => {
    if (activeIndex >= 0 && activeIndex < lyrics.length) {
      listRef.current?.scrollToIndex({
        index: activeIndex,
        animated: true,
        viewPosition: 0.5,
      });
    }
  }, [activeIndex, lyrics.length]);

  return (
    <View style={styles.outerContainer}>
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
          <MaterialIcon name="close" size={28} color={Theme.colors.text} />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Lyrics</Text>

        <View style={{ width: 28 }} />
      </View>

      {/* CONTENT */}
      {lyrics.length > 0 ? (
        <FlatList
          ref={listRef}
          data={lyrics}
          keyExtractor={(_, i) => i.toString()}
          contentContainerStyle={styles.container}
          getItemLayout={(_, index) => ({
            length: ITEM_HEIGHT,
            offset: ITEM_HEIGHT * index,
            index,
          })}
          onScrollToIndexFailed={info => {
            setTimeout(() => {
              listRef.current?.scrollToIndex({
                index: info.index,
                animated: true,
                viewPosition: 0.5,
              });
            }, 100);
          }}
          renderItem={({ item, index }) => (
            <Text
              style={[
                styles.line,
                index === activeIndex && styles.active,
                activeIndex === -1 && { color: Theme.colors.text }, // Static color for plain
              ]}
            >
              {item.text || '♪'}
            </Text>
          )}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <MaterialIcon
            name="music-off"
            size={64}
            color={Theme.colors.textMuted}
          />
          <Text style={styles.emptyText}>No lyrics found</Text>
          <Text style={styles.emptySubtext}>
            Local .lrc file or online lyrics not available
          </Text>
        </View>
      )}
    </View>
  );
}

/* ===========================
   STYLES
=========================== */
const styles = StyleSheet.create({
  outerContainer: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Theme.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Theme.colors.border,
  },
  closeBtn: {
    padding: Theme.spacing.xs,
  },
  headerTitle: {
    fontSize: Theme.fontSizes.lg,
    fontWeight: '800',
    color: Theme.colors.text,
  },
  container: {
    padding: Theme.spacing.lg,
  },
  line: {
    textAlign: 'center',
    fontSize: Theme.fontSizes.md,
    color: Theme.colors.textMuted,
    marginVertical: Theme.spacing.sm,
    paddingHorizontal: Theme.spacing.lg,
    lineHeight: 28,
  },
  active: {
    color: Theme.colors.primary,
    fontSize: Theme.fontSizes.lg,
    fontWeight: 'bold',
    transform: [{ scale: 1.1 }],
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Theme.spacing.xxl,
  },
  emptyText: {
    fontSize: Theme.fontSizes.lg,
    fontWeight: '700',
    color: Theme.colors.text,
    marginTop: Theme.spacing.lg,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: Theme.fontSizes.sm,
    color: Theme.colors.textMuted,
    marginTop: Theme.spacing.xs,
    textAlign: 'center',
  },
});
