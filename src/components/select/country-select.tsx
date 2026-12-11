import { useAuthProfileId, useProfileFast } from '@app/queries/all';
import { getCountryName } from '@app/helper/flags';
import { countriesDistinct, Country } from '@nex/data';
import { CountryImageForDropDown, SpecialImageForDropDown } from '@app/view/components/country-image';
import { appConfig } from '@nex/dataset';
import { Platform, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import Picker from '@app/view/components/picker';
import React from 'react';
import { createStylesheet } from '@app/theming-new';
import { useTranslation } from '@app/helper/translate';
import { useRouter } from 'expo-router';

export const countryEarth = null;

export function isCountry(x: string | null) {
    return countriesDistinct.includes(x?.toUpperCase() as Country);
}

interface Props {
    country?: string | null;
    onCountryChange: (country: string | null) => void;
    /** Defaults to a fixed 170px; pass a width to fill a flexible slot instead. */
    style?: StyleProp<ViewStyle>;
}

export function CountrySelect({ country = null, onCountryChange, style = { width: 170 } }: Props) {
    const getTranslation = useTranslation();
    const router = useRouter();

    const authProfileId = useAuthProfileId();
    const { data: authProfile } = useProfileFast(authProfileId);
    const authCountry = authProfile?.country;
    const authClan = authProfile?.clan;

    const formatCountry = (x: string | null, inList?: boolean) => {
        if (x == countryEarth) {
            return Platform.OS === 'web' ? getTranslation('country.all') : getTranslation('country.earth');
        }
        if (x == 'following') {
            return getTranslation('country.following');
        }
        if (x.startsWith('Clan')) {
            return getTranslation('clan.title', { clan: x.slice('Clan '.length) });
        }
        return getCountryName(x as Country);
        // return true ? getCountryName(x as Country) : x?.toUpperCase();
        // return inList ? getCountryName(x as Country) : x?.toUpperCase();
    };
    const orderedCountriesDistinct = countriesDistinct.sort((a, b) => formatCountry(a, true).localeCompare(formatCountry(b, true)));
    const countryList: (string | null)[] = [
        countryEarth,
        'following',
        ...(authClan ? ['Clan ' + authClan] : []),
        ...(authCountry ? [authCountry] : []),
        ...orderedCountriesDistinct,
    ];
    // const divider = (x: any, i: number) => i < (authCountry ? 2 : 1);
    const icon = (x: any) => {
        if (x == countryEarth) {
            return <CountryImageForDropDown country="EARTH" />;
        }
        if (x == 'following') {
            // return <FontAwesome name="heart" size={14} />;
            return <SpecialImageForDropDown emoji="🖤" />;
        }
        if (x.startsWith('Clan')) {
            // return <FontAwesome name="trophy" size={14} />;
            return <SpecialImageForDropDown emoji="⚔️" />;
        }
        return <CountryImageForDropDown country={x} />;
    };
    const onCountrySelected = (selected: string | null) => {
        onCountryChange(selected);
        router.setParams({ country: isCountry(selected) ? selected!.toLowerCase() : undefined });
    };

    const divider = (x: any, i: number) => i < (authCountry ? 3 : 2);

    const loadingLeaderboard = false;
    // <ActivityIndicator animating={loadingLeaderboard} size="small" color="#999"/>

    return (
            <Picker
                popupAlign="right"
                itemHeight={40}
                textMinWidth={150}
                container="flatlist"
                divider={divider}
                icon={icon}
                disabled={loadingLeaderboard}
                value={country}
                values={countryList}
                formatter={formatCountry}
                onSelect={onCountrySelected}
                style={style}
            />
    );
}
