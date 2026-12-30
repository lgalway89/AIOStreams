/* eslint-disable lingui/no-unlocalized-strings -- the LG build's own, in English */
import { BiTv } from 'react-icons/bi';
import { Button } from '@aiostreams/ui/button';
import { LoadingSpinner } from '@aiostreams/ui/loading-spinner';
import { MediaRow } from '@/components/media/media-row';
import { ChannelCard } from '@/features/live-tv/channel-card';
import {
  FAVOURITES,
  useChannelGroups,
  useChannelPages,
  useNow,
  type ChannelGroup,
} from '@/features/live-tv/live-tv';
import { navigate, to } from '@/lib/paths';

const REFRESH_MS = 2 * 60_000;
const ROW = 60;
/** Games to come are in the page's own sections. */
const LEFT_OUT = new Set(['upcoming']);

/** Live TV's channels, a row for each of their groups. */
export function SportsChannels() {
  const { groups, isLoading } = useChannelGroups();
  const now = useNow();
  if (isLoading) return <LoadingSpinner />;
  const shown = groups.filter((g) => !LEFT_OUT.has(g.name.toLowerCase()));
  // The server's groups together hold every channel; without any, the whole list does.
  const own = shown.filter((g) => !['recent', 'all'].includes(g.id));
  const rows = own.some((g) => g.id !== FAVOURITES) ? own : shown;
  return (
    <>
      <Button
        size="sm"
        intent="gray-subtle"
        className="rounded-full"
        leftIcon={<BiTv />}
        onClick={() => navigate(to.live())}
      >
        Full guide
      </Button>
      {rows.map((group) => (
        <GroupRow key={group.id} group={group} now={now} />
      ))}
    </>
  );
}

function GroupRow({ group, now }: { group: ChannelGroup; now: number }) {
  const channels = useChannelPages(group.id, {
    pageSize: ROW,
    refetchInterval: REFRESH_MS,
  });
  return (
    <MediaRow
      id={`sports-channels-${group.id}`}
      title={group.name}
      shape="wide"
      loading={channels.isLoading}
    >
      {channels.data?.pages[0]?.Items?.map((channel) => (
        <ChannelCard
          key={channel.Id}
          channel={channel}
          programmes={undefined}
          now={now}
        />
      ))}
    </MediaRow>
  );
}
