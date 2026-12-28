import { appBridge } from '@/lib/hosts/shell/bridge';

/*
 * The fixtures service (sports-hub), on the same machine as the AIOStreams server. Only the
 * Android app can reach it: its SportsHub.kt carries `/sports-hub/<host>/…` there.
 */

export interface Team {
  id: string;
  name: string;
  short: string;
  crest: string | null;
  followed: boolean;
}

export interface SportsEvent {
  id: string;
  sport: 'football' | 'f1';
  league: { id: string; name: string; pinned: boolean };
  title: string;
  /** A Formula 1 session, such as Qualifying. */
  session: string | null;
  home: Team | null;
  away: Team | null;
  kickoff: string;
  /** UK time and day, worked out by the service so both apps agree. */
  time: string;
  day: string;
  status:
    'scheduled' | 'live' | 'finished' | 'postponed' | 'suspended' | 'cancelled';
  statusText: string;
  followed: boolean;
  /** Sent only to a profile that shows scores. */
  score?: { home: number; away: number };
}

export interface SportsSection {
  id: string;
  name: string;
  count: number;
  groups: { title: string; events: SportsEvent[] }[];
}

export interface SportsProfile {
  teams: string[];
  leagues: string[];
  showScores: boolean;
}

export interface Sports {
  profile: SportsProfile;
  sources: {
    id: string;
    ok: boolean;
    stale: boolean;
    message: string | null;
    events: number;
  }[];
  sections: SportsSection[];
  home: { live: SportsEvent[]; teams: SportsEvent[] };
}

export interface LeagueTeams {
  id: string;
  name: string;
  pinned: boolean;
  teams: Team[];
}

export type Change =
  | { kind: 'team' | 'league'; id: string; on: boolean }
  | { kind: 'scores'; on: boolean };

export const hasSports = (): boolean => appBridge()?.platform === 'android';

async function ask<T>(
  base: string,
  path: string,
  query: Record<string, string>,
  init?: RequestInit
): Promise<T> {
  const host = new URL(base).hostname;
  const answer = await fetch(
    `/sports-hub/${host}/api/v1/${path}?${new URLSearchParams(query)}`,
    init
  );
  if (!answer.ok) throw new Error(`sports-hub: ${answer.status}`);
  return (await answer.json()) as T;
}

export const fetchSports = (
  base: string,
  profile: string,
  signal?: AbortSignal
) => ask<Sports>(base, 'sports', { profile }, { signal });

export const fetchTeams = (
  base: string,
  profile: string,
  signal?: AbortSignal
) => ask<{ leagues: LeagueTeams[] }>(base, 'teams', { profile }, { signal });

export const sendChange = (base: string, profile: string, change: Change) =>
  ask<{ profile: SportsProfile }>(
    base,
    'profile',
    {
      profile,
      kind: change.kind,
      id: change.kind === 'scores' ? '' : change.id,
      on: change.on ? '1' : '0',
    },
    { method: 'POST' }
  );
