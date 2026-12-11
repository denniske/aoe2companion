import { Image } from '@app/components/uniwind/image';
import { appConfig, dataset } from '@nex/dataset';
import { Link } from 'expo-router';
import { useTranslation } from '@app/helper/translate';

export const Footer = ({ className }: { className?: string }) => {
    const getTranslation = useTranslation();
    return (
    <div className={`select-text ${className}`}>
        <p className="text-xs text-center italic">{getTranslation('redbull.overlay.footer.partOf')}</p>
        <Link className="flex-row items-center gap-4 flex px-4 justify-center hover:underline" href="/" target="_blank">
            <Image source={dataset.appIconData} className="w-8 h-8 rounded shadow-blue-50 shadow-xs dark:shadow-none" />

            <p className="text-lg">{appConfig.app.name}</p>
        </Link>

        <div className="flex flex-row gap-4 py-8">
            <Link
                href={`https://play.google.com/store/apps/details?id=${appConfig.app.android.bundleId}`}
                target="_blank"
                className="flex flex-1 flex-row items-end"
            >
                <Image
                    source={require('../../../../assets/app-button-play-store.png')}
                    className="h-10 flex-1 object-contain"
                    contentFit="contain"
                    contentPosition="right"
                />
            </Link>
            <Link href={`https://apps.apple.com/app/id${appConfig.app.ios.bundleId}`} target="_blank" className="flex flex-1 flex-row items-start">
                <Image
                    contentPosition="left"
                    source={require('../../../../assets/app-button-app-store.png')}
                    className="h-10 flex-1 object-contain"
                    contentFit="contain"
                />
            </Link>
        </div>

        <p className="text-center mb-4 italic">{getTranslation('redbull.overlay.footer.bugReports')}</p>
        <div className="flex gap-2 justify-center mb-4">
            <a href="https://discord.gg/gCunWKx" target="_blank" rel="noreferrer">
                <img src="https://img.shields.io/discord/727175083977736262.svg?label=Discord&logo=discord&logoColor=ffffff&labelColor=7289DA&color=2c2f33" />
            </a>
            <div style={{ height: '10px' }} />
            <a href="https://www.buymeacoffee.com/denniskeil" target="_blank" rel="noreferrer">
                <img src="https://img.shields.io/endpoint.svg?url=https%3A%2F%2Fshields-io-buymeacoffee.vercel.app%2Fapi%3Fusername%3Ddenniskeil" />
            </a>
        </div>
        <p className="text-xs text-center">
            {getTranslation('legal.disclaimer.prefix', { app: appConfig.hostAoeCompanion })}
            <a className="text-gray-500" href="https://www.xbox.com/en-US/developers/rules" rel="noreferrer noopener">
                Game Content Usage Rules
            </a>
            {getTranslation('legal.disclaimer.middle')}
            <a className="text-gray-500" href={appConfig.ms.url} rel="noreferrer noopener">
                {appConfig.ms.name}
            </a>
            {getTranslation('legal.disclaimer.suffix')}
        </p>
    </div>
    );
};
