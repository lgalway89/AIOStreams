/* eslint-disable lingui/no-unlocalized-strings -- the LG build's own, in English */
import { BiFootball } from 'react-icons/bi';
import { Button } from '@aiostreams/ui/button';
import { MediaRow } from '@/components/media/media-row';
import { navigate, to } from '@/lib/paths';
import { MatchCard } from './match-card';
import { useSports } from './sports';

/** Games on now. The row isn't shown with nothing in it, and a game in it opens Sports. */
export function SportsHomeRows() {
  const { data } = useSports();
  if (!data) return null;
  const openSports = () => navigate(to.sports);
  const action = (
    <Button
      size="sm"
      intent="gray-subtle"
      className="rounded-full"
      leftIcon={<BiFootball />}
      onClick={openSports}
    >
      Sports
    </Button>
  );
  return (
    <MediaRow id="sports-live" title="Live now" shape="wide" action={action}>
      {data.home.live.map((event) => (
        <MatchCard key={event.id} event={event} onOpen={openSports} />
      ))}
    </MediaRow>
  );
}
