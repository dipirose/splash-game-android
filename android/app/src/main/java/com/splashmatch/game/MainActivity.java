package com.splashmatch.game;

import android.os.Bundle;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(PlayBillingPlugin.class);   // Google Play purchases for the coin packs
        super.onCreate(savedInstanceState);
    }
}
