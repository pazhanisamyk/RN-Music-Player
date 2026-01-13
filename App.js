/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 * @flow strict-local
 */


import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, StyleSheet, Image } from 'react-native';
import SongsScreen from './src/screens/SongsScreen';
import NowPlayingScreen from './src/screens/NowPlayingScreen';
import MiniPlayer from './src/components/MiniPlayer';
import TrackPlayer from 'react-native-track-player';
import { initEqualizer } from './src/audio/equalizer';
import { loadAndInsertMusic } from './src/database/songs';
import { Theme } from './src/styles/Theme';
import SearchScreen from './src/screens/SearchScreen';

export default function App() {
  const [playerReady, setPlayerReady] = useState(false);
  const [showNowPlaying, setShowNowPlaying] = useState(false);
  const [showSearch, setShowSearch] = useState(false);

  useEffect(() => {
    async function initApp() {
      try {
        // Setup Track Player
        try {
          await TrackPlayer.setupPlayer();
        } catch (e) {
          if (
            e.message !==
            'The player has already been initialized via setupPlayer.'
          ) {
            throw e;
          }
        }

        // Initialize Database tables
        const { initDatabase } = require('./src/database/schema');
        await initDatabase();

        // Initialize Equalizer
        await initEqualizer();

        // Load local music and insert into DB
        const songs = await loadAndInsertMusic();
        console.log('Songs loaded into DB:', songs.length);

        setPlayerReady(true);
      } catch (error) {
        console.error('Failed to initialize app:', error);
      }
    }

    initApp();
  }, []);

if (!playerReady) {
  return (
    <View style={styles.loadingContainer}>
      <Image
        source={require('./src/assets/images/logo.png')}
        style={styles.logo}
        resizeMode="contain"
      />

      {/* <ActivityIndicator
        size="large"
        color={Theme.colors.primary}
        style={{ marginTop: Theme.spacing.lg }}
      />

      <Text style={styles.loadingText}>
        Initializing Music Player...
      </Text> */}
    </View>
  );
}


  return (
    <>
      {/* Conditional screen rendering */}
      {showSearch ? (
        <SearchScreen onClose={() => setShowSearch(false)} />
      ) : showNowPlaying ? (
        <NowPlayingScreen onClose={() => setShowNowPlaying(false)} />
      ) : (
        <SongsScreen onSearch={() => setShowSearch(true)} />
      )}

      {/* MiniPlayer visible only in SongsScreen */}
      {!showNowPlaying && !showSearch && (
        <MiniPlayer onOpen={() => setShowNowPlaying(true)} />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: Theme.colors.text,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    width: 160,
    height: 160,
    marginBottom: Theme.spacing.lg,
  },
  loadingText: {
    color: Theme.colors.background,
    fontSize: Theme.fontSizes.md,
    fontWeight: '700',
    marginTop: Theme.spacing.md,
  },
});
