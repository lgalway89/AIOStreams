/* eslint-disable lingui/no-unlocalized-strings -- the LG build's own, in English */
import { BiFootball } from 'react-icons/bi';
import { Button } from '@aiostreams/ui/button';
import { MediaRow } from '@/components/media/media-row';
import { navigate, to } from '@/lib/paths';
import { MatchCard } from './match-card';
import { useSports } from './sports';

/** Games on now, then the followed teams' own. A row with nothing in it isn't shown. */
export function SportsHomeRows() {
  const { data } = useSports();
  if (!data) return null;
  const action = (
    <Button
      size="sm"
      intent="gray-subtle"
      className="rounded-full"
      leftIcon={<BiFootball />}
      onClick={() => navigate(to.sports)}
    >
      Sports
    </Button>
  );
  return (
    <>
      <MediaRow id="sports-live" title="Live now" shape="wide" action={action}>
        {data.home.live.map((event) => (
          <MatchCard key={event.id} event={event} />
        ))}
      </MediaRow>
      <MediaRow id="sports-teams" title="My teams" shape="wide" action={action}>
        {data.home.teams.map((event) => (
          <MatchCard key={event.id} event={event} />
        ))}
      </MediaRow>
    </>
  );
}
