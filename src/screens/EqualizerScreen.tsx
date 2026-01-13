import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Switch,
} from 'react-native';
import Slider from '@react-native-community/slider';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { setBand, setBass, enableEQ } from '../audio/equalizer';
import { Theme } from '../styles/Theme';

const MaterialIcon = Icon as any;

const BANDS = ['60Hz', '230Hz', '910Hz', '3.6kHz', '14kHz'];

const EQ_PRESETS: Record<string, number[]> = {
  Flat: [0, 0, 0, 0, 0],
  Jazz: [300, 200, 0, 200, 300],
  Rock: [400, 300, -200, 300, 400],
  Pop: [-100, 200, 400, 200, -100],
  Classical: [300, 0, 200, 300, 400],
  Bass: [600, 400, 0, -200, -300],
};

type Props = {
  onClose?: () => void;
};

export default function EqualizerScreen({ onClose }: Props) {
  const [enabled, setEnabled] = useState(true);
  const [preset, setPreset] = useState('Flat');
  const [bands, setBands] = useState<number[]>(EQ_PRESETS.Flat);
  const [bass, setBassBoost] = useState(0);

  const applyPreset = (name: string) => {
    const values = EQ_PRESETS[name];
    setPreset(name);
    setBands(values);

    values.forEach((v, i) => setBand(i, v));
  };

  const onBandChange = (index: number, value: number) => {
    const updated = [...bands];
    updated[index] = value;
    setBands(updated);
    setPreset('Custom');
    setBand(index, value);
  };

  const resetEQ = () => {
    applyPreset('Flat');
    setBassBoost(0);
    setBass(0);
  };

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        {onClose && (
          <TouchableOpacity onPress={onClose}>
            <MaterialIcon name="close" size={28} color={Theme.colors.text} />
          </TouchableOpacity>
        )}
        <Text style={styles.title}>Equalizer</Text>
        <Switch
          value={enabled}
          onValueChange={v => {
            setEnabled(v);
            enableEQ(v);
          }}
        />
      </View>

      {/* PRESETS */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Presets</Text>
        <View style={styles.presetRow}>
          {Object.keys(EQ_PRESETS).map(p => (
            <TouchableOpacity
              key={p}
              disabled={!enabled}
              onPress={() => applyPreset(p)}
              style={[
                styles.presetChip,
                preset === p && styles.presetActive,
                !enabled && styles.disabled,
              ]}
            >
              <Text
                style={[
                  styles.presetText,
                  preset === p && styles.presetTextActive,
                ]}
              >
                {p}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* BANDS */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Frequencies</Text>

        {BANDS.map((label, i) => (
          <View key={i} style={styles.sliderRow}>
            <Text style={styles.bandLabel}>{label}</Text>
            <Slider
              style={styles.slider}
              disabled={!enabled}
              minimumValue={-1500}
              maximumValue={1500}
              value={bands[i]}
              onValueChange={v => onBandChange(i, v)}
              minimumTrackTintColor={Theme.colors.primary}
              maximumTrackTintColor={Theme.colors.surface}
            />
            <Text style={styles.valueLabel}>
              {(bands[i] / 1000).toFixed(1)}
            </Text>
          </View>
        ))}
      </View>

      {/* BASS BOOST */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Enhancement</Text>
        <View style={styles.sliderRow}>
          <Text style={styles.bandLabel}>Bass</Text>
          <Slider
            style={styles.slider}
            disabled={!enabled}
            minimumValue={0}
            maximumValue={1000}
            value={bass}
            onValueChange={v => {
              setBassBoost(v);
              setBass(v);
            }}
            minimumTrackTintColor={Theme.colors.accent}
            maximumTrackTintColor={Theme.colors.surface}
          />
        </View>
      </View>

      {/* RESET */}
      <TouchableOpacity onPress={resetEQ} style={styles.resetBtn}>
        <MaterialIcon name="refresh" size={18} color="#FFF" />
        <Text style={styles.resetText}>Reset</Text>
      </TouchableOpacity>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Theme.spacing.xl,
  },
  title: {
    fontSize: Theme.fontSizes.xl,
    fontWeight: '800',
    color: Theme.colors.text,
    letterSpacing: -1,
  },
  section: {
    marginBottom: Theme.spacing.xl,
    backgroundColor: Theme.colors.surface,
    padding: Theme.spacing.md,
    borderRadius: Theme.borderRadius.lg,
  },
  sectionTitle: {
    fontSize: Theme.fontSizes.sm,
    color: Theme.colors.primary,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginBottom: Theme.spacing.md,
  },
  sliderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Theme.spacing.sm,
  },
  bandLabel: {
    width: 60,
    fontSize: Theme.fontSizes.xs,
    color: Theme.colors.text,
    fontWeight: '600',
  },
  slider: {
    flex: 1,
    height: 44,
  },
  presetRow: {
  flexDirection: 'row',
  flexWrap: 'wrap',
  gap: 8,
},
presetChip: {
  paddingVertical: 6,
  paddingHorizontal: 14,
  borderRadius: 20,
  backgroundColor: Theme.colors.background,
},
presetActive: {
  backgroundColor: Theme.colors.primary,
},
presetText: {
  fontSize: 12,
  fontWeight: '600',
  color: Theme.colors.text,
},
presetTextActive: {
  color: '#FFF',
},
valueLabel: {
  width: 40,
  fontSize: 12,
  textAlign: 'right',
  color: Theme.colors.text,
},
resetBtn: {
  flexDirection: 'row',
  justifyContent: 'center',
  alignItems: 'center',
  backgroundColor: Theme.colors.primary,
  padding: 12,
  borderRadius: 12,
  marginTop: 12,
},
resetText: {
  color: '#FFF',
  fontWeight: '700',
  marginLeft: 6,
},
disabled: {
  opacity: 0.4,
},

});
