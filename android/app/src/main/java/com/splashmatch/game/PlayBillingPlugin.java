package com.splashmatch.game;

import androidx.annotation.NonNull;

import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.AcknowledgePurchaseParams;
import com.android.billingclient.api.BillingFlowParams;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.ConsumeParams;
import com.android.billingclient.api.ProductDetails;
import com.android.billingclient.api.PendingPurchasesParams;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.PurchasesUpdatedListener;
import com.android.billingclient.api.QueryProductDetailsParams;
import com.android.billingclient.api.QueryPurchasesParams;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.util.ArrayList;
import java.util.List;

/**
 * Google Play Billing for the coin packs.
 *
 * Rewards are granted in the page only after a purchase comes back here, so a
 * cancelled or failed purchase never pays out. Purchases are consumed straight
 * away because a coin pack must be buyable again.
 */
@CapacitorPlugin(name = "PlayBilling")
public class PlayBillingPlugin extends Plugin {

    private BillingClient client;
    private PluginCall pendingPurchase;

    private BillingClient billing() {
        if (client != null && client.isReady()) return client;
        client = BillingClient.newBuilder(getContext())
            .setListener(new PurchasesUpdatedListener() {
                @Override
                public void onPurchasesUpdated(@NonNull BillingResult result, List<Purchase> purchases) {
                    if (pendingPurchase == null) return;
                    PluginCall call = pendingPurchase;
                    pendingPurchase = null;
                    JSObject ret = new JSObject();
                    if (purchases != null && !purchases.isEmpty()) {
                        Purchase p = purchases.get(0);
                        ret.put("productId", p.getProducts().isEmpty() ? "" : p.getProducts().get(0));
                        ret.put("purchaseToken", p.getPurchaseToken());
                        ret.put("orderId", p.getOrderId());
                        if (p.getPurchaseState() == Purchase.PurchaseState.PURCHASED
                            && result.getResponseCode() == BillingClient.BillingResponseCode.OK) {
                            ret.put("state", "purchased");
                        } else if (p.getPurchaseState() == Purchase.PurchaseState.PENDING) {
                            // the money is not taken yet (slow card, cash, bank): pay nothing now
                            ret.put("state", "pending");
                        } else {
                            ret.put("state", "unknown");
                            ret.put("error", "purchase not completed (" + result.getResponseCode() + ")");
                        }
                    } else {
                        ret.put("state", "unknown");
                        ret.put("error", result.getResponseCode() == BillingClient.BillingResponseCode.USER_CANCELED
                            ? "cancelled"
                            : "purchase not completed (" + result.getResponseCode() + ")");
                    }
                    call.resolve(ret);
                }
            })
            .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
            .build();
        client.startConnection(new BillingClientStateListener() {
            @Override public void onBillingSetupFinished(@NonNull BillingResult r) { }
            @Override public void onBillingServiceDisconnected() { }
        });
        return client;
    }

    @PluginMethod
    public void purchase(final PluginCall call) {
        final String productId = call.getString("productId");
        if (productId == null || productId.isEmpty()) {
            JSObject ret = new JSObject();
            ret.put("error", "no productId");
            call.resolve(ret);
            return;
        }
        final BillingClient c = billing();
        QueryProductDetailsParams.Product product =
            QueryProductDetailsParams.Product.newBuilder()
                .setProductId(productId)
                .setProductType(BillingClient.ProductType.INAPP)
                .build();
        QueryProductDetailsParams params = QueryProductDetailsParams.newBuilder()
            .setProductList(java.util.Collections.singletonList(product))
            .build();
        c.queryProductDetailsAsync(params, (result, details) -> {
            if (result.getResponseCode() != BillingClient.BillingResponseCode.OK
                || details == null || details.isEmpty()) {
                JSObject ret = new JSObject();
                ret.put("error", (details == null || details.isEmpty())
                    ? "product not found in Play Console: " + productId
                    : "billing error (" + result.getResponseCode() + ")");
                call.resolve(ret);
                return;
            }
            ProductDetails d = details.get(0);
            List<BillingFlowParams.ProductDetailsParams> list = new ArrayList<>();
            list.add(BillingFlowParams.ProductDetailsParams.newBuilder()
                .setProductDetails(d)
                .build());
            BillingFlowParams flow = BillingFlowParams.newBuilder()
                .setProductDetailsParamsList(list)
                .build();
            if (pendingPurchase != null) {         // one purchase at a time, or the answer goes to the wrong call
                JSObject busy = new JSObject();
                busy.put("error", "another purchase is still open");
                call.resolve(busy);
                return;
            }
            pendingPurchase = call;
            BillingResult launch = c.launchBillingFlow(getActivity(), flow);
            if (launch.getResponseCode() != BillingClient.BillingResponseCode.OK) {
                pendingPurchase = null;
                JSObject ret = new JSObject();
                ret.put("error", "the Play Store did not open (" + launch.getResponseCode() + ")");
                call.resolve(ret);
            }
        });
    }

    @PluginMethod
    public void consume(final PluginCall call) {
        final String token = call.getString("purchaseToken");
        if (token == null || token.isEmpty()) {
            call.resolve(new JSObject());
            return;
        }
        ConsumeParams params = ConsumeParams.newBuilder().setPurchaseToken(token).build();
        billing().consumeAsync(params, (result, purchaseToken) -> {
            JSObject ret = new JSObject();
            ret.put("consumed", result.getResponseCode() == BillingClient.BillingResponseCode.OK);
            call.resolve(ret);
        });
    }

    // one-time products (starter bundle, premium pass) must be acknowledged, not consumed
    @PluginMethod
    public void acknowledge(final PluginCall call) {
        final String token = call.getString("purchaseToken");
        if (token == null || token.isEmpty()) {
            call.resolve(new JSObject());
            return;
        }
        AcknowledgePurchaseParams params = AcknowledgePurchaseParams.newBuilder()
            .setPurchaseToken(token)
            .build();
        billing().acknowledgePurchase(params, result -> {
            JSObject ret = new JSObject();
            ret.put("acknowledged", result.getResponseCode() == BillingClient.BillingResponseCode.OK);
            call.resolve(ret);
        });
    }

    // anything bought but never delivered (app closed mid-purchase) comes back here
    @PluginMethod
    public void restore(final PluginCall call) {
        QueryPurchasesParams params = QueryPurchasesParams.newBuilder()
            .setProductType(BillingClient.ProductType.INAPP)
            .build();
        billing().queryPurchasesAsync(params, (result, purchases) -> {
            JSArray out = new JSArray();
            if (result.getResponseCode() == BillingClient.BillingResponseCode.OK) {
                for (Purchase p : purchases) {
                    if (p.getPurchaseState() != Purchase.PurchaseState.PURCHASED) continue;  // never pay a pending one
                    JSObject o = new JSObject();
                    o.put("productId", p.getProducts().isEmpty() ? "" : p.getProducts().get(0));
                    o.put("purchaseToken", p.getPurchaseToken());
                    o.put("state", "purchased");
                    out.put(o);
                }
            }
            JSObject ret = new JSObject();
            ret.put("purchases", out);
            call.resolve(ret);
        });
    }
}
