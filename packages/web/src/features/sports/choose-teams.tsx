/* eslint-disable lingui/no-unlocalized-strings -- the LG build's own, in English */
import React from 'react';
import { BiPin, BiSolidPin, BiSolidStar, BiStar } from 'react-icons/bi';
import { Button } from '@aiostreams/ui/button';
import { Modal } from '@aiostreams/ui/modal';
import { LoadingSpinner } from '@aiostreams/ui/loading-spinner';
import { PillTabs } from '@/components/pill-tabs';
import { useRestoreFocus } from '@/lib/input/restore-focus';
import { useSportsChange, useSportsTeams } from './sports';

/** Follow teams and pin leagues, a league at a time. */
export function ChooseTeams({
  open,
  onClose,
}: {
  open: boolean;
  onClose(): void;
}) {
  const teams = useSportsTeams(open);
  const restoreFocus = useRestoreFocus(open);
  const change = useSportsChange();
  const [picked, setPicked] = React.useState<string | null>(null);
  const leagues = teams.data?.leagues ?? [];
  const league = leagues.find((l) => l.id === picked) ?? leagues[0];
  return (
    <Modal
      open={open}
      onOpenChange={(next) => !next && onClose()}
      onCloseAutoFocus={restoreFocus}
      title="Teams and leagues"
      description="Followed teams come first everywhere. Pinned leagues come next, in the order you pin them."
      contentClass="max-w-3xl"
      data-ui="sports-teams"
    >
      {teams.isLoading ? (
        <LoadingSpinner />
      ) : !league ? (
        <p className="text-[--muted]">Can&apos;t reach the sports service.</p>
      ) : (
        <div className="space-y-4">
          <PillTabs
            name="sports-league"
            options={leagues.map((l) => ({ value: l.id, label: l.name }))}
            value={league.id}
            onChange={setPicked}
          />
          <Button
            size="sm"
            intent={league.pinned ? 'white' : 'gray-subtle'}
            className="rounded-full"
            leftIcon={league.pinned ? <BiSolidPin /> : <BiPin />}
            onClick={() =>
              change.mutate({
                kind: 'league',
                id: league.id,
                on: !league.pinned,
              })
            }
          >
            {league.pinned ? `${league.name} is pinned` : `Pin ${league.name}`}
          </Button>
          <div className="grid max-h-[50vh] grid-cols-2 gap-2 overflow-y-auto p-1 sm:grid-cols-3">
            {league.teams.map((team) => (
              <Button
                key={team.id}
                size="sm"
                intent={team.followed ? 'white' : 'gray-subtle'}
                className="justify-start"
                aria-pressed={team.followed}
                leftIcon={team.followed ? <BiSolidStar /> : <BiStar />}
                onClick={() =>
                  change.mutate({
                    kind: 'team',
                    id: team.id,
                    on: !team.followed,
                  })
                }
              >
                <span className="truncate">{team.name}</span>
              </Button>
            ))}
          </div>
          {!league.teams.length && (
            <p className="text-sm text-[--muted]">No teams to follow here.</p>
          )}
        </div>
      )}
    </Modal>
  );
}
