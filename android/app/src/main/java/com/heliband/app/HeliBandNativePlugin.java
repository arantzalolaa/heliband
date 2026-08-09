package com.heliband.app;

import android.content.Context;
import android.content.Intent;
import android.net.ConnectivityManager;
import android.net.Network;
import android.os.Build;

import androidx.core.content.ContextCompat;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "HeliBandNative")
public class HeliBandNativePlugin extends Plugin {
    @PluginMethod
    public void startForegroundMonitoring(PluginCall call) {
        Context context = getContext();
        Intent intent = new Intent(context, HeliBandForegroundService.class);
        ContextCompat.startForegroundService(context, intent);
        call.resolve();
    }

    @PluginMethod
    public void stopForegroundMonitoring(PluginCall call) {
        Context context = getContext();
        context.stopService(new Intent(context, HeliBandForegroundService.class));
        call.resolve();
    }

    @PluginMethod
    public void refreshNetworkBinding(PluginCall call) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            ConnectivityManager manager =
                (ConnectivityManager) getContext().getSystemService(Context.CONNECTIVITY_SERVICE);
            Network activeNetwork = manager.getActiveNetwork();
            manager.bindProcessToNetwork(null);
            if (activeNetwork != null) {
                manager.bindProcessToNetwork(activeNetwork);
            }
        }

        getActivity().runOnUiThread(() -> {
            getBridge().getWebView().clearCache(false);
            call.resolve(new JSObject());
        });
    }
}
