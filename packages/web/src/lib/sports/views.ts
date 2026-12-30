import type { BaseItemDto } from '@/lib/jellyfin/types';

/** The sports addon's catalogs of highlights and replays, by the names it gives them. */
const SPORT = /\bhighlights\b\s*·|\bfull replay\b|\b(replays|recaps)\s*$/i;

export const isSportsView = (view: BaseItemDto): boolean =>
  SPORT.test(view.Name ?? '');
