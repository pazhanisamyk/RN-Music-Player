import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    Modal,
    FlatList,
    TouchableOpacity,
    StyleSheet,
    SafeAreaView,
    Image
} from 'react-native';
import TrackPlayer, { useTrackPlayerEvents, Event } from 'react-native-track-player';
import { Theme } from '../styles/Theme';
import Icon from 'react-native-vector-icons/MaterialIcons';

const MaterialIcon = Icon as any;

type Props = {
    visible: boolean;
    onClose: () => void;
};

export default function QueueModal({ visible, onClose }: Props) {
    const [queue, setQueue] = useState<any[]>([]);
    const [currentTrackIndex, setCurrentTrackIndex] = useState<number | null>(null);

    const loadQueue = async () => {
        const q = await TrackPlayer.getQueue();
        const index = await TrackPlayer.getCurrentTrack();
        setQueue(q);
        setCurrentTrackIndex(index);
    };

    useEffect(() => {
        if (visible) {
            loadQueue();
        }
    }, [visible]);

    useTrackPlayerEvents([Event.PlaybackTrackChanged], async () => {
        loadQueue();
    });

    const handleSkip = async (index: number) => {
        await TrackPlayer.skip(index);
        onClose();
    };

    return (
        <Modal visible={visible} animationType="slide" transparent={false}>
            <SafeAreaView style={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                        <MaterialIcon name="close" size={28} color={Theme.colors.text} />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Up Next</Text>
                    <View style={{ width: 28 }} />
                </View>

                <FlatList
                    data={queue}
                    keyExtractor={(item, index) => item.id + index}
                    contentContainerStyle={styles.listContent}
                    renderItem={({ item, index }) => {
                        const isActive = index === currentTrackIndex;
                        return (
                            <TouchableOpacity
                                style={[styles.item, isActive && styles.activeItem]}
                                onPress={() => handleSkip(index)}>
                                    <View style={styles.artworkSmall}>
                                        {item?.artwork ? (
                                            <Image source={{ uri: item.artwork }} style={styles.artworkImage} />
                                        ) : (
                                            <MaterialIcon
                                                name="music-note"
                                                size={20}
                                                color={Theme.colors.textMuted}
                                            />
                                        )}
                                    </View>
                                    <View style={styles.itemInfo}>
                                    <Text
                                        style={[styles.title, isActive && { color: Theme.colors.primary }]}
                                        numberOfLines={1}>
                                        {item.title}
                                    </Text>
                                    <Text style={styles.artist} numberOfLines={1}>
                                        {item.artist}
                                    </Text>
                                </View>
                                {isActive && (
                                    <MaterialIcon
                                        name="bar-chart"
                                        size={24}
                                        color={Theme.colors.primary}
                                    />
                                )}
                            </TouchableOpacity>
                        );
                    }}
                />
            </SafeAreaView>
        </Modal>
    );
}

const styles = StyleSheet.create({
    container: {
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
    listContent: {
        padding: Theme.spacing.md,
    },
    item: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: Theme.spacing.md,
        backgroundColor: Theme.colors.surface,
        borderRadius: Theme.borderRadius.lg,
        marginBottom: Theme.spacing.sm,
    },
    activeItem: {
        backgroundColor: Theme.colors.surfaceLight,
        borderWidth: 1,
        borderColor: Theme.colors.primary + '40',
    },
    itemInfo: {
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
});
