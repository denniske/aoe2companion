import {StyleSheet} from "react-native";
import React from "react";
import {MyText} from "./my-text";
import {createStylesheet} from '../../theming-new';
import {openLink} from "../../helper/url";
import { useTranslation } from "@app/helper/translate";


interface FandomProps {
    articleName: string;
    articleLink: string;
}

export default function Fandom(props: FandomProps) {
    const styles = useStyles();
    const { articleName, articleLink } = props;
    const getTranslation = useTranslation();
    return (
        <MyText style={styles.container}>
            <MyText style={styles.text}>{getTranslation('fandom.from')}</MyText>
            <MyText style={styles.link} onPress={() => openLink(articleLink)}>{articleName}</MyText>
            <MyText style={styles.text}>{getTranslation('fandom.onArticle')}</MyText>
            <MyText style={styles.link} onPress={() => openLink('https://ageofempires.fandom.com/wiki/Age_of_Empires_II:Portal')}>Age of Empires II Wiki</MyText>
            <MyText style={styles.text}>{getTranslation('fandom.atFandom')}</MyText>
            <MyText style={styles.link} onPress={() => openLink('https://www.fandom.com/')}>Fandom</MyText>
            <MyText style={styles.text}>{getTranslation('fandom.licensedUnder')}</MyText>
            <MyText style={styles.link} onPress={() => openLink('https://creativecommons.org/licenses/by-sa/3.0/')}>Creative Commons Attribution-Share Alike License</MyText>
            <MyText style={styles.text}>{getTranslation('fandom.licenseTail')}</MyText>
        </MyText>
    );
}

const useStyles = createStylesheet(theme => StyleSheet.create({
    container: {
        marginTop: 20,
        lineHeight: 16,
    },
    link: {
        fontSize: 12,
        color: theme.linkColor,
    },
    text: {
        fontSize: 12,
        marginBottom: 5,
    },
}));
