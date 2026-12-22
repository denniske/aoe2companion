import Purchases, { PurchasesPackage } from 'react-native-purchases';
import { Platform } from 'react-native';
import { appConfig } from '@nex/dataset';

/**
 * RevenueCat: App Store and Play Store in-app purchases in the apps, RevenueCat Web Billing on the
 * web, all through one SDK. Every purchase is reported to our backend by RevenueCat's webhook; the
 * app never tells the backend that something was bought, only who it was from (postSupportIntent).
 */

function getApiKey(): string | undefined {
    const keys = appConfig.revenueCat;
    const key = Platform.select({ ios: keys?.ios, android: keys?.android, web: keys?.web });
    return key || undefined;
}

/** False until the RevenueCat keys are filled in; the support page is hidden then. */
export function isSupportAvailable() {
    return !!getApiKey();
}

let configured = false;

function ensureConfigured() {
    if (configured) return;
    const apiKey = getApiKey();
    if (!apiKey) {
        throw new Error('RevenueCat is not configured for this platform');
    }
    // No appUserID: RevenueCat generates an anonymous one. Supporters are identified by the name
    // they type, not by their account, so there is nothing to log in with.
    Purchases.configure({ apiKey });
    configured = true;
}

export interface SupportPackages {
    oneTime: PurchasesPackage[];
    monthly: PurchasesPackage[];
}

/** The current offering's packages, cheapest first, split into one-time and subscription. */
export async function getSupportPackages(): Promise<SupportPackages> {
    ensureConfigured();
    const offerings = await Purchases.getOfferings();
    const packages = offerings.current?.availablePackages ?? [];
    const byPrice = (a: PurchasesPackage, b: PurchasesPackage) => a.product.price - b.product.price;
    return {
        oneTime: packages.filter((p) => !p.product.subscriptionPeriod).sort(byPrice),
        monthly: packages.filter((p) => !!p.product.subscriptionPeriod).sort(byPrice),
    };
}

export async function getSupportAppUserId() {
    ensureConfigured();
    return await Purchases.getAppUserID();
}

/** Resolves true when bought, false when the user cancelled the store sheet; throws otherwise. */
export async function purchaseSupportPackage(pkg: PurchasesPackage): Promise<boolean> {
    ensureConfigured();
    try {
        await Purchases.purchasePackage(pkg);
        return true;
    } catch (e: any) {
        if (e?.userCancelled) return false;
        throw e;
    }
}

/**
 * Product id as the backend matches it. Google Play subscriptions come as "productId:basePlanId";
 * the backend compares the part before the colon.
 */
export function supportProductId(pkg: PurchasesPackage) {
    return pkg.product.identifier.split(':')[0];
}
