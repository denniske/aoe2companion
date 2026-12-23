import Constants from 'expo-constants';
import { sleep } from '@nex/data';
import { appConfig } from '@nex/dataset';
import { checkForUpdateAsync, fetchUpdateAsync } from 'expo-updates';
// import { doAppUpdate, getAppUpdateInfo, UpdateAvailability } from 'expo-app-update';
import { Linking, Platform } from 'react-native';
import { AppUpdate } from '@/modules/app-update/src';

// const { Hello } = Platform.OS !== 'web' ? requireNativeModule('AppUpdateModule') : {
//     Hello: 'WEB Hello',
// };

// const { Hello } = false ? requireNativeModule('AppUpdateModule') : {
//     Hello: 'WEB Hello',
// };

// const { Hello, getAppUpdateInfo } = requireNativeModule('AppUpdateModule');

const packageName = Constants.expoConfig?.android?.package;

export async function doCheckForUpdateAsync() {
    // if (__DEV__) {
    //     await sleep(1000);
    //     return {
    //         isAvailable: false,
    //     } as UpdateCheckResult;
    //     // return {
    //     //     isAvailable: true,
    //     //     manifest: {
    //     //         version: '20.0.0',
    //     //     },
    //     // } as UpdateCheckResult;
    // }
    return await checkForUpdateAsync();
}

export async function doFetchUpdateAsync() {
    if (__DEV__) {
        return await sleep(2000);
    }
    return await fetchUpdateAsync();
}

function androidVersionCodeToSemver(versionCode: number) {
    const major = parseInt(versionCode.toString().slice(0, -4));
    const minor = parseInt(versionCode.toString().slice(-4, -2));
    const patch = parseInt(versionCode.toString().slice(-2));
    return `${major}.${minor}.${patch}`;
}

export async function doStoreUpdate() {
    AppUpdate.doAppUpdate();
}

export async function doCheckForStoreUpdate() {
    if (Constants.expoConfig == null) return null;
    try {
        // console.log('INLINE', Hello);
        // return null;

        const appUpdateInfo = await AppUpdate.getAppUpdateInfo();
        console.log('appUpdateInfo', appUpdateInfo);

        return {
            isAvailable: appUpdateInfo.updateAvailable,
            version: Platform.OS === 'android' ? androidVersionCodeToSemver(appUpdateInfo.android!.availableVersionCode) : appUpdateInfo.ios?.version,
        };
    } catch (e) {
        console.log('doCheckForStoreUpdate', 'error', e);
        return null;
    }
}

export async function openAppInStore(): Promise<void> {
    if (Platform.OS === 'android') {
        await Linking.openURL(`https://play.google.com/store/apps/details?id=${appConfig.app.android.bundleId}`);
    } else if (Platform.OS === 'ios') {
        await Linking.openURL(`itms-apps://apps.apple.com/app/id${appConfig.app.ios.bundleId}`);
    }
}
