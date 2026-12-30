/* eslint-disable lingui/no-unlocalized-strings -- the LG build's own, in English */
import React from 'react';
import { BiHide, BiShow } from 'react-icons/bi';
import { Button } from '@aiostreams/ui/button';
import { LoadingSpinner } from '@aiostreams/ui/loading-spinner';
import { PageBody, PageHeader } from '@/components/shell/page';
import { PillTabs } from '@/components/pill-tabs';
import { MediaRow } from '@/components/media/media-row';
import { SportsChannels } from '@/features/sports/channels';
import { MatchCard } from '@/features/sports/match-card';
import { SportsReplays } from '@/features/sports/replays';
import { useShowScores, useSports } from '@/features/sports/sports';

const EMPTY: Record<string, string> = {
  live: 'Nothing is on right now.',
  today: 'No games today.',
  week: 'No games in the next six days.',
  results: 'No games finished in the last week.',
};

/** Sections of the app's own, after the service's: there whether or not it answers. */
const OWN = [
  { id: 'channels', name: 'Channels' },
  { id: 'replays', name: 'Replays' },
];

/** The section last open, kept until the app closes. */
let lastSection: string | null = null;

export function SportsPage() {
  const { data, isLoading, isError, refetch } = useSports();
  const showScores = useShowScores();
  const [picked, setPicked] = React.useState(lastSection);
  const sections = data?.sections ?? [];
  const section =
    sections.find((s) => s.id === picked) ??
    sections.find((s) => s.count > 0) ??
    sections[0];
  const own = OWN.find((s) => s.id === picked)?.id;
  const current = own ?? section?.id;
  const shown = !!data?.profile.showScores;
  const failing = data?.sources.filter((s) => !s.ok) ?? [];
  const pick = (id: string) => {
    lastSection = id;
    setPicked(id);
  };

  return (
    <PageBody>
      <PageHeader
        title="Sports"
        actions={
          data && (
            <>
              <Button
                size="sm"
                intent={shown ? 'white' : 'gray-subtle'}
                className="rounded-full"
                leftIcon={shown ? <BiShow /> : <BiHide />}
                aria-pressed={shown}
                onClick={() => showScores.mutate(!shown)}
              >
                {shown ? 'Scores shown' : 'Scores hidden'}
              </Button>
            </>
          )
        }
      />
      <PillTabs
        name="sports-section"
        options={[
          ...sections.map((s) => ({
            value: s.id,
            label: s.name,
            note: s.count ? String(s.count) : undefined,
          })),
          ...OWN.map((s) => ({ value: s.id, label: s.name })),
        ]}
        value={current ?? ''}
        onChange={pick}
      />
      {own === 'channels' ? (
        <SportsChannels />
      ) : own === 'replays' ? (
        <SportsReplays />
      ) : isLoading ? (
        <LoadingSpinner />
      ) : !section ? (
        isError && (
          <div className="space-y-4">
            <p className="text-[--muted]">
              Can&apos;t reach the sports service. Away from home, connect
              Tailscale first.
            </p>
            <Button
              intent="gray-subtle"
              className="rounded-full"
              onClick={() => void refetch()}
            >
              Try again
            </Button>
          </div>
        )
      ) : (
        <>
          {section.groups.map((group) => (
            <MediaRow
              key={`${section.id}-${group.title}`}
              id={`sports-${section.id}-${group.title}`}
              title={group.title}
              shape="wide"
            >
              {group.events.map((event) => (
                <MatchCard key={event.id} event={event} />
              ))}
            </MediaRow>
          ))}
          {!section.groups.length && (
            <p className="text-[--muted]">{EMPTY[section.id]}</p>
          )}
          {failing.length > 0 && (
            <p className="text-sm text-[--muted]">
              Some fixtures may be missing or out of date:{' '}
              {[
                ...new Set(
                  failing.map((s) => `${sourceName(s.id)} ${s.message}`)
                ),
              ].join('; ')}
              .
            </p>
          )}
        </>
      )}
    </PageBody>
  );
}

const sourceName = (id: string) =>
  id.startsWith('football-data')
    ? 'football-data.org'
    : id === 'f1'
      ? 'Formula 1'
      : 'the cups source';
