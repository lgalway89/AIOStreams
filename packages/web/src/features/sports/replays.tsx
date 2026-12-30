/* eslint-disable lingui/no-unlocalized-strings -- the LG build's own, in English */
import { LoadingSpinner } from '@aiostreams/ui/loading-spinner';
import { ItemsRow } from '@/components/media/items-row';
import { libraryLabel } from '@/lib/format';
import { libraryTypes, useViews } from '@/lib/jellyfin/queries';
import { to } from '@/lib/paths';
import { isSportsView } from '@/lib/sports/views';

/** The catalogs of highlights and full replays, which Home leaves to this page. */
export function SportsReplays() {
  const views = useViews();
  if (views.isLoading) return <LoadingSpinner />;
  const found = views.data?.Items?.filter(isSportsView) ?? [];
  if (!found.length)
    return <p className="text-[--muted]">No highlights or replays.</p>;
  return found.map((view, i) => (
    <ItemsRow
      key={view.Id}
      id={`view:${view.Id}`}
      parentId={view.Id!}
      query={{ types: libraryTypes(view), recursive: true }}
      title={view.Name ?? ''}
      label={libraryLabel(view)}
      link={to.discover(view.Id!)}
      first={i === 0}
    />
  ));
}
