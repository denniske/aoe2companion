/**
 * Translate the release notes in src/changelog.ts into every app language with Claude.
 *
 *   bun scripts/translate-changelog.ts                  # all games, all languages
 *   bun scripts/translate-changelog.ts --lang de,fr     # only these languages
 *   bun scripts/translate-changelog.ts --game aoe4
 *   bun scripts/translate-changelog.ts --dry-run        # report what is missing, no API calls
 *   bun scripts/translate-changelog.ts --prune          # also drop keys no entry uses any more
 *
 * Output: assets/changelog/<game>/<lang>.json, `{ [changelogHash(english)]: translated }`,
 * uploaded next to the UI translations by `yarn upload:translations` and read by the
 * changelog page. Only `title` and `content` are translated, never `author` or `type`.
 *
 * Keys are hashes of the English text (see src/changelog-hash.ts), so only texts that
 * are new or were edited cost an API call. Before translating, what is already live on
 * the CDN is merged in, so a fresh clone does not re-translate everything.
 *
 * Without --prune nothing is ever removed: an edited entry leaves its old key behind,
 * which keeps the upload additive (upload-translations.sh refuses removals by default).
 *
 * The API key is ANTHROPIC_API_KEY from the environment, or else the same name from
 * doppler (aoecompanion / dev_aoe2).
 */
import Anthropic from '@anthropic-ai/sdk';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { changelog, changelog4, IChangelog } from '../src/changelog';
import { changelogHash, CHANGELOG_TRANSLATIONS_URL } from '../src/changelog-hash';

const MODEL = 'claude-opus-5-5';
const CHUNK_SIZE = 40;
const LANGUAGE_CONCURRENCY = 4;

const ROOT = path.resolve(import.meta.dirname, '..');
const UI_TRANSLATIONS_DIR = path.join(ROOT, 'assets/translations');
const OUT_DIR = path.join(ROOT, 'assets/changelog');

const LANGUAGE_NAMES: Record<string, string> = {
    de: 'German',
    es: 'Spanish (Spain)',
    'es-mx': 'Spanish (Latin America / Mexico)',
    fr: 'French',
    hi: 'Hindi',
    it: 'Italian',
    ja: 'Japanese',
    ko: 'Korean',
    ms: 'Malay',
    pl: 'Polish',
    pt: 'Portuguese (Brazil)',
    ru: 'Russian',
    tr: 'Turkish',
    vi: 'Vietnamese',
    'zh-hans': 'Simplified Chinese',
    'zh-hant': 'Traditional Chinese',
};

const GAMES = {
    aoe2: { changelog, app: 'AoE II Companion', game: 'Age of Empires II: Definitive Edition' },
    aoe4: { changelog: changelog4, app: 'AoE IV Companion', game: 'Age of Empires IV' },
} as const;
type Game = keyof typeof GAMES;

type Translations = Record<string, string>;

// ---------------------------------------------------------------------------- args

const args = process.argv.slice(2);
const flag = (name: string) => args.includes(`--${name}`);
const option = (name: string) => {
    const i = args.indexOf(`--${name}`);
    return i >= 0 ? args[i + 1] : undefined;
};
const DRY_RUN = flag('dry-run');
const PRUNE = flag('prune');

const allLanguages = fs
    .readdirSync(UI_TRANSLATIONS_DIR)
    .filter((f) => f.endsWith('.json'))
    .map((f) => f.replace(/\.json$/, ''))
    .filter((l) => l !== 'en')
    .sort();
const languages = option('lang')?.split(',') ?? allLanguages;
for (const l of languages) {
    if (!allLanguages.includes(l)) throw new Error(`Unknown language "${l}" (have: ${allLanguages.join(', ')})`);
}
const games = (option('game')?.split(',') ?? Object.keys(GAMES)) as Game[];
for (const g of games) {
    if (!(g in GAMES)) throw new Error(`Unknown game "${g}" (have: ${Object.keys(GAMES).join(', ')})`);
}

// ---------------------------------------------------------------------------- sources

/** Every text the changelog page can show for a game, in page order, deduplicated. */
function sourceTexts(log: IChangelog): string[] {
    const texts = new Set<string>();
    for (const [version, changes] of Object.entries(log)) {
        if (version.includes('+')) continue; // the page hides these
        for (const change of changes) {
            texts.add(change.title);
            if (change.content) texts.add(change.content);
        }
    }
    return [...texts];
}

const outFile = (game: Game, lang: string) => path.join(OUT_DIR, game, `${lang}.json`);

function readLocal(game: Game, lang: string): Translations {
    const file = outFile(game, lang);
    return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
}

async function fetchLive(game: Game, lang: string): Promise<Translations> {
    const url = `${CHANGELOG_TRANSLATIONS_URL}/${game}/${lang}.json`;
    try {
        const res = await fetch(url);
        if (res.status === 404 || res.status === 403) return {};
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return (await res.json()) as Translations;
    } catch (e) {
        // Carrying on would re-translate (and pay for) everything that is live, so stop.
        throw new Error(`Could not fetch ${url}: ${(e as Error).message}`);
    }
}

// ---------------------------------------------------------------------------- validation

const LINK = /\[(.+?)]\(([^)]+)\)/g;
const urls = (text: string) => [...text.matchAll(LINK)].map((m) => m[2]);

/** The page turns `[text](url)` into links, so every URL has to survive untouched. */
function problemWith(source: string, translated: string): string | undefined {
    if (!translated.trim()) return 'empty';
    const a = urls(source);
    const b = urls(translated);
    if (a.length !== b.length || a.some((u, i) => u !== b[i])) return `links changed: ${JSON.stringify(a)} -> ${JSON.stringify(b)}`;
    return undefined;
}

// ---------------------------------------------------------------------------- claude

let client: Anthropic | undefined;
function getClient() {
    if (client) return client;
    let apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
        try {
            apiKey = execFileSync('doppler', ['secrets', 'get', 'ANTHROPIC_API_KEY', '-p', 'aoecompanion', '-c', 'dev_aoe2', '--plain'], {
                encoding: 'utf8',
                stdio: ['ignore', 'pipe', 'ignore'],
            }).trim();
        } catch {
            // fall through to the error below
        }
    }
    if (!apiKey) {
        throw new Error('No ANTHROPIC_API_KEY: set it in the environment or in doppler (aoecompanion / dev_aoe2).');
    }
    client = new Anthropic({ apiKey });
    return client;
}

function systemPrompt(game: Game, lang: string) {
    const { app, game: gameName } = GAMES[game];
    const language = LANGUAGE_NAMES[lang] ?? lang;
    return `You translate the release notes of "${app}", a companion app for the video game ${gameName}, from English into ${language}.

The notes are shown to players in the app's changelog. Translate each entry so it reads naturally to a ${language}-speaking ${gameName} player:
- Use the terminology of the official ${language} localization of ${gameName}: civilization, unit, building, technology, map, game mode and DLC names as the game itself shows them in ${language}. Where the game keeps a name in English, keep it in English. When you are unsure, prefer the term players of the game would recognize over a literal translation.
- Common app terms: "leaderboard", "ranked", "Elo", "build order", "tech tree", "civ", "profile", "match", "replay", "widget" - use what ${language}-speaking players of the game and app users would expect.
- Keep product, platform and brand names as they are (e.g. ${app}, aoe2companion, aoe4world, Steam, Xbox, PlayStation, Discord, Twitch, YouTube, Liquipedia, iOS, Android, SDK).
- Markdown links have the form [text](url). Translate the text inside the brackets, but copy the (url) part exactly, character for character, and keep the same number of links. Do not add new links or markdown.
- Keep the length and tone close to the source: short, factual release-note style. Do not add explanations.
- Keep numbers, version numbers, player names, Elo values and placeholders unchanged.

You will receive a JSON array of {"id", "text"} objects. Return every id exactly once with its translation.`;
}

const OUTPUT_SCHEMA = {
    type: 'object',
    properties: {
        translations: {
            type: 'array',
            items: {
                type: 'object',
                properties: { id: { type: 'string' }, text: { type: 'string' } },
                required: ['id', 'text'],
                additionalProperties: false,
            },
        },
    },
    required: ['translations'],
    additionalProperties: false,
};

async function translateChunk(game: Game, lang: string, items: { id: string; text: string }[]): Promise<Translations> {
    const stream = getClient().beta.messages.stream({
        model: MODEL,
        max_tokens: 64000,
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
        output_config: { effort: 'medium', format: { type: 'json_schema', schema: OUTPUT_SCHEMA } },
        system: systemPrompt(game, lang),
        messages: [{ role: 'user', content: JSON.stringify(items, null, 1) }],
    });
    const message = await stream.finalMessage();
    if (message.stop_reason === 'refusal') throw new Error(`refused: ${message.stop_details?.explanation ?? 'no details'}`);
    if (message.stop_reason === 'max_tokens') throw new Error('hit max_tokens');
    const text = message.content.flatMap((b) => (b.type === 'text' ? [b.text] : [])).join('');
    const parsed = JSON.parse(text) as { translations: { id: string; text: string }[] };
    const out: Translations = {};
    for (const t of parsed.translations) out[t.id] = t.text;
    return out;
}

/** Translates, checks every result and retries the ones that failed once. */
async function translateAll(game: Game, lang: string, items: { id: string; text: string }[]): Promise<Translations> {
    const result: Translations = {};
    let pending = items;
    for (let attempt = 1; attempt <= 2 && pending.length; attempt++) {
        const failed: typeof items = [];
        for (let i = 0; i < pending.length; i += CHUNK_SIZE) {
            const chunk = pending.slice(i, i + CHUNK_SIZE);
            let got: Translations = {};
            try {
                got = await translateChunk(game, lang, chunk);
            } catch (e) {
                console.error(`  ${game}/${lang}: chunk of ${chunk.length} failed: ${(e as Error).message}`);
            }
            for (const item of chunk) {
                const t = got[item.id];
                const problem = t === undefined ? 'missing from response' : problemWith(item.text, t);
                if (problem) {
                    if (attempt === 2) console.error(`  ${game}/${lang}: skipped ${item.id} (${problem}): ${item.text.slice(0, 80)}`);
                    failed.push(item);
                } else {
                    result[item.id] = t;
                }
            }
            console.log(`  ${game}/${lang}: ${Object.keys(result).length}/${items.length}`);
        }
        pending = failed;
    }
    return result;
}

// ---------------------------------------------------------------------------- main

async function runLanguage(lang: string) {
    // Texts shared by both games are translated once and reused for the other.
    const known: Translations = {};
    for (const game of games) {
        const texts = sourceTexts(GAMES[game].changelog);
        const live = await fetchLive(game, lang);
        const local = readLocal(game, lang);
        const existing = { ...live, ...local };
        Object.assign(known, existing);

        const wanted = new Map(texts.map((t) => [changelogHash(t), t]));
        const missing = [...wanted].filter(([hash]) => !(hash in known)).map(([id, text]) => ({ id, text }));

        const stale = Object.keys(existing).filter((h) => !wanted.has(h));
        console.log(
            `${game}/${lang}: ${wanted.size} texts, ${wanted.size - missing.length} translated, ${missing.length} to translate` +
                (stale.length ? `, ${stale.length} unused${PRUNE ? ' (pruning)' : ''}` : ''),
        );
        if (DRY_RUN) {
            // Count a text shared by both games once, as the real run would.
            for (const { id, text } of missing) known[id] = text;
            continue;
        }

        const fresh = missing.length ? await translateAll(game, lang, missing) : {};
        Object.assign(known, fresh);

        // Page order first (newest entry on top) so diffs stay readable, unused keys after.
        const out: Translations = {};
        for (const hash of wanted.keys()) if (hash in known) out[hash] = known[hash];
        if (!PRUNE) for (const hash of stale) out[hash] = existing[hash];

        fs.mkdirSync(path.dirname(outFile(game, lang)), { recursive: true });
        fs.writeFileSync(outFile(game, lang), JSON.stringify(out, null, 2) + '\n');
    }
}

async function main() {
    console.log(`${DRY_RUN ? '[dry run] ' : ''}Translating the changelog of ${games.join(', ')} into ${languages.join(', ')}`);
    const queue = [...languages];
    const errors: string[] = [];
    await Promise.all(
        Array.from({ length: Math.min(LANGUAGE_CONCURRENCY, queue.length) }, async () => {
            for (let lang = queue.shift(); lang; lang = queue.shift()) {
                try {
                    await runLanguage(lang);
                } catch (e) {
                    errors.push(`${lang}: ${(e as Error).message}`);
                }
            }
        }),
    );
    if (errors.length) {
        console.error(`\n❌ ${errors.length} language(s) failed:\n  ${errors.join('\n  ')}`);
        process.exit(1);
    }
    console.log(DRY_RUN ? '✅ Dry run — nothing translated or written.' : `✅ Changelog translations written to ${path.relative(ROOT, OUT_DIR)}/`);
}

main();
