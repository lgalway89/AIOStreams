import { storage } from '@/lib/storage';
import { readCredentials } from '@/lib/jellyfin/credentials';
import type { BaseItemDto } from '@/lib/jellyfin/types';
import { hideScores } from './spoilers';

/*
 * Whether the signed-in profile shows scores, kept on the device so channels and the
 * guide hide them before the fixtures service has answered. Hidden unless turned on.
 */

const key = (userId: string) => `aio-lg-show-scores:${userId}`;

export const scoresShown = (userId: string): boolean =>
  storage.get<boolean>(key(userId)) === true;

export function noteScoresShown(userId: string, shown: boolean): void {
  storage.set(key(userId), shown);
}

// eslint-disable-next-line lingui/no-unlocalized-strings -- Jellyfin's fields
const TEXT = ['Name', 'EpisodeTitle', 'Overview', 'SortName'] as const;

function hideIn(item: BaseItemDto | null | undefined): void {
  if (!item || (item.Type !== 'TvChannel' && item.Type !== 'Program')) return;
  for (const field of TEXT) {
    const text = item[field];
    if (typeof text === 'string') item[field] = hideScores(text);
  }
  const current = item.CurrentProgram;
  if (!current) return;
  // Some servers leave a current programme's type out.
  current.Type ??= 'Program';
  hideIn(current);
}

/** Live TV's channels and programmes in an answer, without the scores in their names and descriptions. */
export function hideLiveScores(answer: unknown, base: string): unknown {
  if (!answer || typeof answer !== 'object') return answer;
  const items = (answer as { Items?: unknown }).Items;
  const list = Array.isArray(items)
    ? (items as BaseItemDto[])
    : [answer as BaseItemDto];
  if (!list.some((i) => i?.Type === 'TvChannel' || i?.Type === 'Program'))
    return answer;
  const userId = readCredentials(base)?.userId;
  if (!userId || !scoresShown(userId)) list.forEach(hideIn);
  return answer;
}
