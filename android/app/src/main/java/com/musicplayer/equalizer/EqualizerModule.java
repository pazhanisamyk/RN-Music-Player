package com.musicplayer.equalizer;

import android.media.audiofx.BassBoost;
import android.media.audiofx.Equalizer;
import android.media.AudioManager;

import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;

public class EqualizerModule extends ReactContextBaseJavaModule {

    private Equalizer equalizer = null;
    private BassBoost bassBoost = null;

    public EqualizerModule(ReactApplicationContext reactContext) {
        super(reactContext);
    }

    @Override
    public String getName() {
        return "EqualizerModule";
    }

    @ReactMethod
    public void init() {
        try {
            int sessionId = 0; // Use session 0 for global if possible, or handle failure

            equalizer = new Equalizer(0, sessionId);
            equalizer.setEnabled(true);

            bassBoost = new BassBoost(0, sessionId);
            bassBoost.setEnabled(true);

            System.out.println("EqualizerModule: Initialized successfully");
        } catch (Exception e) {
            System.err.println("EqualizerModule: Failed to initialize effects: " + e.getMessage());
            equalizer = null;
            bassBoost = null;
        }
    }

    @ReactMethod
    public void setBandLevel(int band, int level) {
        if (equalizer != null) {
            equalizer.setBandLevel((short) band, (short) level);
        }
    }

    @ReactMethod
    public void setBass(int strength) {
        if (bassBoost != null) {
            bassBoost.setStrength((short) strength);
        }
    }

    @ReactMethod
    public void setEnabled(boolean enabled) {
        if (equalizer != null) {
            equalizer.setEnabled(enabled);
        }
        if (bassBoost != null) {
            bassBoost.setEnabled(enabled);
        }
    }
}
