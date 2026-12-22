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
 * Translation runs through the Claude Code CLI (`claude -p`) on its logged-in Claude
 * subscription, not on API credits: one call per language and chunk of up to
 * CHUNK_SIZE texts, never one per text. If no `claude` is found, or it is logged in
 * with an API key rather than a subscription, the script warns and exits 0, so
 * `yarn upload:translations` still uploads what is already translated.
 * Log in with `claude` then `/login` (or `claude setup-token`) to a Claude
 * subscription. A setup-token can also live in doppler as CLAUDE_CODE_OAUTH_TOKEN
 * (DOPPLER_PROJECT / DOPPLER_CONFIG, default aoecompanion / dev_aoe2, as in
 * upload-translations.sh); it is read from there when the shell does not set it.
 * CLAUDE_BIN overrides where the CLI is looked for.
 */
import { execFileSync, spawn } from 'node:child_process';
import os from 'node:os';
import fs from 'node:fs';
import path from 'node:path';
import { changelog, changelog4, IChangelog } from '../src/changelog';
import { changelogHash, CHANGELOG_TRANSLATIONS_URL } from '../src/changelog-hash';

const MODEL = 'opus';
const EFFORT = 'medium';
const CHUNK_SIZE = 60;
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

/** `claude` on PATH, the usual install locations, or the copy bundled with the Claude desktop app. */
function findClaude(): string | undefined {
    const candidates = [process.env.CLAUDE_BIN];
    try {
        candidates.push(execFileSync('which', ['claude'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim());
    } catch {
        // not on PATH
    }
    const home = os.homedir();
    candidates.push(path.join(home, '.claude/local/claude'), path.join(home, '.local/bin/claude'));
    const desktop = path.join(home, 'Library/Application Support/Claude/claude-code');
    if (fs.existsSync(desktop)) {
        const versions = fs.readdirSync(desktop).sort((a, b) => b.localeCompare(a, undefined, { numeric: true }));
        for (const v of versions) {
            // The app also keeps plain files here (predownload-version).
            if (!fs.statSync(path.join(desktop, v)).isDirectory()) continue;
            for (const build of fs.readdirSync(path.join(desktop, v))) {
                candidates.push(path.join(desktop, v, build, 'claude.app/Contents/MacOS/claude'));
            }
        }
    }
    return candidates.find((c) => !!c && fs.existsSync(c));
}

/**
 * The CLI must not pick up credentials meant for something else: an ANTHROPIC_API_KEY
 * in the shell would bill API credits, and when this runs inside a Claude Code session
 * the inherited session variables would route the call through that session.
 * CLAUDE_CODE_OAUTH_TOKEN (from `claude setup-token`) is a subscription token, so it stays.
 */
function cleanEnv(): NodeJS.ProcessEnv {
    const env = {} as NodeJS.ProcessEnv;
    for (const [k, v] of Object.entries(process.env)) {
        if (v === undefined) continue;
        if (k === 'CLAUDE_CODE_OAUTH_TOKEN' || !/^(ANTHROPIC_|CLAUDE_CODE_|CLAUDECODE$|CLAUDE_AGENT_SDK_)/.test(k)) env[k] = v;
    }
    return env;
}

/** CLAUDE_CODE_OAUTH_TOKEN from doppler, when the shell has none. Missing doppler or secret: no token, no error. */
function loadTokenFromDoppler() {
    if (process.env.CLAUDE_CODE_OAUTH_TOKEN) return;
    const project = process.env.DOPPLER_PROJECT || 'aoecompanion';
    const config = process.env.DOPPLER_CONFIG || 'dev_aoe2';
    try {
        const token = execFileSync('doppler', ['secrets', 'get', 'CLAUDE_CODE_OAUTH_TOKEN', '-p', project, '-c', config, '--plain'], {
            encoding: 'utf8',
            stdio: ['ignore', 'pipe', 'ignore'],
        }).trim();
        if (token) process.env.CLAUDE_CODE_OAUTH_TOKEN = token;
    } catch {}
}

/** Why the CLI cannot translate on a subscription, or undefined when it can. */
function subscriptionProblem(claude: string): string | undefined {
    if (process.env.CLAUDE_CODE_OAUTH_TOKEN) return undefined;
    try {
        const status = JSON.parse(execFileSync(claude, ['auth', 'status'], { encoding: 'utf8', env: cleanEnv(), stdio: ['ignore', 'pipe', 'ignore'] }));
        if (!status.loggedIn) return 'the Claude Code CLI is not logged in';
        if (status.authMethod === 'api_key') return 'the Claude Code CLI is logged in with an API key, not a Claude subscription';
        return undefined;
    } catch (e) {
        return `could not read the CLI's login (${(e as Error).message.split('\n')[0]})`;
    }
}

let claudeBin: string | undefined;

function runClaude(system: string, input: string): Promise<string> {
    const args = [
        '-p',
        '--output-format', 'json',
        '--model', MODEL,
        '--effort', EFFORT,
        '--system-prompt', system,
        '--json-schema', JSON.stringify(OUTPUT_SCHEMA),
        '--tools', '',
        '--strict-mcp-config',
        '--no-session-persistence',
    ];
    return new Promise((resolve, reject) => {
        const child = spawn(claudeBin!, args, { env: cleanEnv(), cwd: os.tmpdir() });
        let out = '';
        let err = '';
        child.stdout.on('data', (d) => (out += d));
        child.stderr.on('data', (d) => (err += d));
        child.on('error', reject);
        child.on('close', (code) => {
            let result: { is_error?: boolean; result?: string; structured_output?: unknown };
            try {
                result = JSON.parse(out);
            } catch {
                return reject(new Error(`claude exited ${code}: ${(err || out).slice(0, 300)}`));
            }
            if (result.is_error || !result.structured_output) return reject(new Error(`claude: ${result.result ?? 'no structured output'}`));
            resolve(JSON.stringify(result.structured_output));
        });
        child.stdin.end(input);
    });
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
    const text = await runClaude(systemPrompt(game, lang), JSON.stringify(items, null, 1));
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
    // Checked on a dry run too, so the dry run answers "would a real run translate?".
    loadTokenFromDoppler();
    claudeBin = findClaude();
    const problem = claudeBin ? subscriptionProblem(claudeBin) : 'no Claude Code CLI (`claude`) found';
    if (problem) {
        console.warn(`⚠️  ${DRY_RUN ? 'A real run would skip' : 'Skipping'} changelog translation: ${problem}.`);
        console.warn('   Log the CLI in to a Claude subscription (`claude`, then /login, or `claude setup-token` into doppler as CLAUDE_CODE_OAUTH_TOKEN) to translate new entries.');
        if (!DRY_RUN) return;
    } else if (DRY_RUN) {
        console.log(`Claude Code CLI: ${claudeBin} (subscription login)`);
    }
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
