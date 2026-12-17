package com.finbump.app;

import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.PendingPurchasesParams;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.PurchasesUpdatedListener;
import com.android.billingclient.api.ProductDetails;
import com.android.billingclient.api.QueryProductDetailsParams;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.ArrayList;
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
    @PluginMethod
    public void queryProducts(PluginCall call) {
        if (billingClient == null || !billingClient.isReady()) {
            call.reject("Google Play Billing is not connected.");
            return;
        }
            JSArray requested = call.getArray("products");

        if (requested == null || requested.length() == 0) {
            call.reject("No products requested.");
            return;
        }
                List<QueryProductDetailsParams.Product> products =
            new ArrayList<>();
                 try {
            for (int i = 0; i < requested.length(); i++) {
                JSObject item = JSObject.fromJSONObject(
                    requested.getJSONObject(i)
                );

                String id = item.getString("id");
                String type = item.getString("type");
                                if (id == null || id.isEmpty() ||
                    (!BillingClient.ProductType.SUBS.equals(type) &&
                     !BillingClient.ProductType.INAPP.equals(type))) {
                    call.reject("Invalid product ID or type.");
                    return;
                }
                                products.add(
                    QueryProductDetailsParams.Product.newBuilder()
                        .setProductId(id)
                        .setProductType(type)
                        .build()
                );
            }
        } catch (Exception e) {
            call.reject("Invalid product request.", e);
            return;
        }   
                QueryProductDetailsParams params =
            QueryProductDetailsParams.newBuilder()
                .setProductList(products)
                .build();
                    billingClient.queryProductDetailsAsync(params,
            (billingResult, queryResult) -> {
                lastResponseCode = billingResult.getResponseCode();
                lastDebugMessage = billingResult.getDebugMessage();

                if (lastResponseCode != BillingClient.BillingResponseCode.OK) {
                    call.reject("Product lookup failed: " + lastDebugMessage);
                    return;
                }
                                JSArray found = new JSArray();
                             for (ProductDetails details : queryResult.getProductDetailsList()) {
                    JSObject product = new JSObject();
                    product.put("id", details.getProductId());
                    product.put("type", details.getProductType());
                    product.put("title", details.getTitle());
                    product.put("description", details.getDescription());
                    found.put(product);
                }         
                              JSObject response = new JSObject();
                response.put("products", found);
                call.resolve(response);            
            }
        );    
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