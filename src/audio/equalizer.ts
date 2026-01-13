import {NativeModules} from 'react-native';

const {EqualizerModule} = NativeModules;

export function initEqualizer() {
  if (EqualizerModule) {
    EqualizerModule.init();
  }
}

export function setBand(band: number, level: number) {
  if (EqualizerModule) {
    EqualizerModule.setBandLevel(band, level);
  }
}

export function setBass(strength: number) {
  if (EqualizerModule) {
    EqualizerModule.setBass(strength);
  }
}

export function enableEQ(enabled: boolean) {
  if (EqualizerModule) {
    EqualizerModule.setEnabled(enabled);
  }
}
