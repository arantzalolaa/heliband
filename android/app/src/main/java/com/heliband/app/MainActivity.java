package com.heliband.app;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(android.os.Bundle savedInstanceState) {
        registerPlugin(HeliBandNativePlugin.class);
        super.onCreate(savedInstanceState);
    }
}
