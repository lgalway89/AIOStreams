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
}

export interface SportsEvent {
  id: string;
  sport: 'football' | 'f1';
  league: { id: string; name: string };
  title: string;
  /** A Formula 1 session, such as Qualifying. */
  session: string | null;
  /** The service's path to a competition's or show's logo, where there aren't two sides. */
  logo?: string | null;
  home: Team | null;
  away: Team | null;
  kickoff: string;
  /** UK time and day, worked out by the service so both apps agree. */
  time: string;
  day: string;
  status:
    'scheduled' | 'live' | 'finished' | 'postponed' | 'suspended' | 'cancelled';
  statusText: string;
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
  home: { live: SportsEvent[] };
}

/** A channel showing a game, by the id AIOStreams' Live TV knows it by. */
export interface GameChannel {
  id: string;
  name: string;
  /** What its guide says is on, for a channel that is always there. */
  note: string | null;
  /** How sure the service is, 0 to 1. */
  confidence: number;
}

export interface GameChannels {
  /** `ready` has a channel sure enough to play; `choose` only has ones to ask about. */
  state: string;
  message: string | null;
  channels: GameChannel[];
}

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

/** Where the page gets a logo the service named. */
export const logoUrl = (base: string, logo: string): string =>
  `/sports-hub/${new URL(base).hostname}${logo}`;

export const fetchSports = (
  base: string,
  profile: string,
  signal?: AbortSignal
) => ask<Sports>(base, 'sports', { profile }, { signal });

export const sendShowScores = (base: string, profile: string, on: boolean) =>
  ask<{ profile: SportsProfile }>(
    base,
    'profile',
    { profile, kind: 'scores', on: on ? '1' : '0' },
    { method: 'POST' }
  );

export const fetchGameChannels = (
  base: string,
  profile: string,
  event: string
) => ask<GameChannels>(base, 'channels', { profile, event });
