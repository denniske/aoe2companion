import { fetchJson } from '@app/api/util';
import { useLanguage } from '@app/queries/all';
import { getHost } from '@nex/data';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';

/*
 * The weekly Crucible leaderboards (/api/crucible/weeklies), aoe4 only: one board per map and week.
 *
 * Rank and score are for the whole week. Difficulty, boons and civ are those of the player's latest
 * run, because that is all relic keeps next to the score.
 */

export interface CrucibleBoon {
    key: string;
    name: string;
    category: string;
    tier: number;
    ascended: boolean;
    description: string;
    icon: string;
}

export interface CrucibleMutator {
    key: string;
    name: string;
    description: string;
    icon: string;
}

export interface CruciblePlayer {
    rank: number;
    /** Null for players who hid their profile. */
    profileId: number | null;
    name: string;
    country: string | null;
    score: number;
    wins: number;
    losses: number;
    /** 0 (easiest) to 7 (absurd). */
    difficulty: number | null;
    boons: number[];
    civ: string | null;
    civName: string | null;
    civImageUrl: string | null;
    lastMatchTime: string | null;
}

export interface CrucibleBoard {
    leaderboardId: number;
    name: string;
    imageUrl: string | null;
    total: number;
    mutators: CrucibleMutator[];
}

export interface CrucibleEvent {
    eventId: number;
    name: string;
    week: number | null;
    startedAt: string;
    endedAt: string;
    active: boolean;
}

export type CrucibleWeekly = CrucibleEvent & { leaderboards: (CrucibleBoard & { players: CruciblePlayer[] })[] };

interface CrucibleWeekliesResponse {
    weeklies: CrucibleWeekly[];
}

export interface CrucibleBoardResponse extends CrucibleBoard {
    page: number;
    perPage: number;
    players: CruciblePlayer[];
    /** Describes every boon id in `players`, except ones newer than the backend's list. */
    boons: Record<string, CrucibleBoon>;
}

const PER_PAGE = 100;
// The backend reads the boards from relic every 15 minutes.
const STALE_TIME = 5 * 60 * 1000;

const url = (path: string, params: Record<string, string | number>) =>
    `${getHost('aoe2companion-data')}api/crucible/weeklies${path}?${new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)]))}`;

/** All weeks we have, newest first, each board with its top three. */
export function useCrucibleWeeklies() {
    const language = useLanguage();
    return useQuery({
        queryKey: ['crucible', 'weeklies', language],
        queryFn: () => fetchJson(url('', { language: language!, weeks: 52, top: 3 })) as Promise<CrucibleWeekliesResponse>,
        enabled: !!language,
        staleTime: STALE_TIME,
    });
}

export function useCrucibleBoard(leaderboardId?: number) {
    const language = useLanguage();
    return useInfiniteQuery({
        queryKey: ['crucible', 'board', leaderboardId, language],
        queryFn: ({ pageParam }) =>
            fetchJson(url(`/${leaderboardId}`, { language: language!, page: pageParam, per_page: PER_PAGE })) as Promise<CrucibleBoardResponse>,
        initialPageParam: 1,
        getNextPageParam: (last) => (last.page * last.perPage < last.total ? last.page + 1 : undefined),
        enabled: !!language && leaderboardId != null,
        staleTime: STALE_TIME,
    });
}

/** One player's row on a board. `players` is empty when they did not play it. */
export function useCrucibleProfile(leaderboardId?: number, profileId?: number | null) {
    const language = useLanguage();
    return useQuery({
        queryKey: ['crucible', 'profile', leaderboardId, profileId, language],
        queryFn: () => fetchJson(url(`/${leaderboardId}`, { language: language!, profile_id: profileId! })) as Promise<CrucibleBoardResponse>,
        enabled: !!language && leaderboardId != null && profileId != null,
        staleTime: STALE_TIME,
    });
}
