/**
 * Key of a changelog text in the translated changelog files
 * (`assets/changelog/<game>/<lang>.json`, served from i18n.cdn.aoe2companion.com).
 *
 * The key is a hash of the exact English source text rather than its version or
 * position, so editing an entry makes it a new key (and gets it re-translated),
 * and reordering entries can never attach a translation to the wrong one.
 *
 * Shared by the app and scripts/translate-changelog.ts, so it has to stay
 * dependency-free (no node crypto in React Native). cyrb53: 53 bits is plenty
 * for a few thousand strings.
 */
export function changelogHash(text: string): string {
    let h1 = 0xdeadbeef;
    let h2 = 0x41c6ce57;
    for (let i = 0; i < text.length; i++) {
        const ch = text.charCodeAt(i);
        h1 = Math.imul(h1 ^ ch, 2654435761);
        h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507);
    h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507);
    h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

export const CHANGELOG_TRANSLATIONS_URL = 'https://i18n.cdn.aoe2companion.com/changelog';
