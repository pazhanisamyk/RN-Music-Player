import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, TextInput, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { Theme } from '../styles/Theme';

const MaterialIcon = Icon as any;
import { createPlaylist, getPlaylists } from '../database/playlists';

export default function PlaylistsScreen() {
  const [playlists, setPlaylists] = useState<any[]>([]);
  const [name, setName] = useState('');

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setPlaylists(await getPlaylists());
  }

  async function add() {
    if (!name) {
      return;
    }
    await createPlaylist(name);
    setName('');
    load();
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Playlists</Text>

      <View style={styles.inputContainer}>
        <TextInput
          placeholder="New playlist name..."
          placeholderTextColor={Theme.colors.textMuted}
          value={name}
          onChangeText={setName}
          style={styles.input}
        />
        <TouchableOpacity onPress={add} style={styles.addBtn}>
          <MaterialIcon name="add" size={24} color="#FFF" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={playlists}
        keyExtractor={i => i.id.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.playlistRow}>
            <View style={styles.iconContainer}>
              <MaterialIcon
                name="playlist-play"
                size={24}
                color={Theme.colors.primary}
              />
            </View>
            <Text style={styles.playlistName}>{item.name}</Text>
            <MaterialIcon
              name="chevron-right"
              size={24}
              color={Theme.colors.textMuted}
            />
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
    padding: Theme.spacing.md,
    paddingTop: Theme.spacing.xl,
  },
  header: {
    fontSize: Theme.fontSizes.xl,
    fontWeight: '800',
    color: Theme.colors.text,
    marginBottom: Theme.spacing.xl,
    letterSpacing: -1,
  },
  inputContainer: {
    flexDirection: 'row',
    marginBottom: Theme.spacing.xl,
  },
  input: {
    flex: 1,
    backgroundColor: Theme.colors.surfaceLight,
    color: Theme.colors.text,
    paddingHorizontal: Theme.spacing.md,
    paddingVertical: 14,
    borderRadius: Theme.borderRadius.lg,
    marginRight: Theme.spacing.sm,
    borderWidth: 1,
    borderColor: Theme.colors.border,
  },
  addBtn: {
    backgroundColor: Theme.colors.primary,
    width: 54,
    height: 54,
    borderRadius: Theme.borderRadius.lg,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: Theme.colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  playlistRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Theme.spacing.md,
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.borderRadius.lg,
    marginBottom: Theme.spacing.md,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: Theme.borderRadius.md,
    backgroundColor: Theme.colors.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Theme.spacing.md,
  },
  playlistName: {
    flex: 1,
    fontSize: Theme.fontSizes.md,
    color: Theme.colors.text,
    fontWeight: '700',
  },
});
