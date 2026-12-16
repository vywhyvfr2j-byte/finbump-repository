package com.finbump.app;

import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.PendingPurchasesParams;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.PurchasesUpdatedListener;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.util.List;

@CapacitorPlugin(name = "GooglePlayBilling")
public class GooglePlayBillingPlugin extends Plugin
        implements PurchasesUpdatedListener {

    private BillingClient billingClient;

    private int lastResponseCode =
        BillingClient.BillingResponseCode.SERVICE_DISCONNECTED;

    private String lastDebugMessage =
        "Billing has not connected yet.";

    @Override
    public void load() {
        billingClient = BillingClient.newBuilder(getContext())
            .setListener(this)
            .enablePendingPurchases(
                PendingPurchasesParams.newBuilder()
                    .enableOneTimeProducts()
                    .build()
            )
            .enableAutoServiceReconnection()
            .build();

        connectBillingClient();
    }

    private void connectBillingClient() {
        if (billingClient == null || billingClient.isReady()) {
            return;
        }

        billingClient.startConnection(
            new BillingClientStateListener() {

                @Override
                public void onBillingSetupFinished(
                        BillingResult billingResult) {

                    lastResponseCode =
                        billingResult.getResponseCode();

                    lastDebugMessage =
                        billingResult.getDebugMessage();
                }

                @Override
                public void onBillingServiceDisconnected() {
                    lastResponseCode =
                        BillingClient.BillingResponseCode.SERVICE_DISCONNECTED;

                    lastDebugMessage =
                        "Google Play Billing disconnected.";
                }
            }
        );
    }

    @PluginMethod
    public void status(PluginCall call) {
        if (billingClient != null && !billingClient.isReady()) {
            connectBillingClient();
        }

        JSObject result = new JSObject();

        result.put("available", billingClient != null);
        result.put(
            "connected",
            billingClient != null && billingClient.isReady()
        );
        result.put("responseCode", lastResponseCode);
        result.put("debugMessage", lastDebugMessage);

        call.resolve(result);
    }

    @Override
    public void onPurchasesUpdated(
            BillingResult billingResult,
            List<Purchase> purchases) {

        lastResponseCode = billingResult.getResponseCode();
        lastDebugMessage = billingResult.getDebugMessage();
    }

    @Override
    protected void handleOnDestroy() {
        if (billingClient != null) {
            billingClient.endConnection();
        }

        super.handleOnDestroy();
    }
}