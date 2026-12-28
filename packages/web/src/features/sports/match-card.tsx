/* eslint-disable lingui/no-unlocalized-strings -- the LG build's own, in English */
import React from 'react';
import { BiSolidStar } from 'react-icons/bi';
import { Badge } from '@aiostreams/ui/badge';
import { Button } from '@aiostreams/ui/button';
import { Modal } from '@aiostreams/ui/modal';
import { cn } from '@aiostreams/ui/core/styling';
import type { SportsEvent, Team } from '@/lib/sports/hub';
import { useRestoreFocus } from '@/lib/input/restore-focus';
import { useSportsChange } from './sports';

function Side({ team }: { team: Team }) {
  const [failed, setFailed] = React.useState(false);
  return (
    <div className="flex min-w-0 flex-1 flex-col items-center gap-2">
      <div className="flex h-14 w-14 items-center justify-center">
        {team.crest && !failed ? (
          <img
            src={team.crest}
            alt=""
            loading="lazy"
            onError={() => setFailed(true)}
            className="max-h-full max-w-full object-contain"
          />
        ) : (
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/10 text-sm font-bold">
            {team.short.slice(0, 3).toUpperCase()}
          </span>
        )}
      </div>
      <span className="flex w-full items-center justify-center gap-1 text-sm font-semibold">
        {team.followed && (
          <BiSolidStar className="flex-none text-xs text-yellow-300" />
        )}
        <span className="truncate">{team.short}</span>
      </span>
    </div>
  );
}

function Middle({ event }: { event: SportsEvent }) {
  if (event.score)
    return (
      <span className="text-2xl font-bold tabular-nums">
        {event.score.home}–{event.score.away}
      </span>
    );
  return (
    <span className="text-lg font-bold tabular-nums">
      {event.status === 'scheduled' ? event.time : 'v'}
    </span>
  );
}

/** One game or session. Pressing or holding it offers its teams and league. */
export function MatchCard({ event }: { event: SportsEvent }) {
  const [open, setOpen] = React.useState(false);
  const live = event.status === 'live';
  return (
    <>
      <button
        type="button"
        data-ui="match-card"
        data-focus="own"
        data-status={event.status}
        className="group/match block w-full space-y-2 text-start"
        onClick={() => setOpen(true)}
        onContextMenu={(e) => {
          e.preventDefault();
          setOpen(true);
        }}
      >
        <div
          data-focus-frame
          className={cn(
            'relative flex aspect-video w-full items-center gap-2 overflow-hidden rounded-xl bg-gradient-to-br from-gray-800 to-gray-950 px-3 pt-4 ring-1',
            event.followed ? 'ring-brand-400/60' : 'ring-white/10'
          )}
        >
          <Badge
            size="sm"
            intent={live ? 'alert-solid' : 'gray-solid'}
            className="absolute start-2 top-2"
          >
            {event.statusText}
          </Badge>
          {event.home && event.away ? (
            <>
              <Side team={event.home} />
              <Middle event={event} />
              <Side team={event.away} />
            </>
          ) : (
            <div className="min-w-0 flex-1 text-center">
              <p className="truncate text-lg font-bold">{event.session}</p>
              <p className="truncate text-sm text-[--muted]">{event.title}</p>
            </div>
          )}
        </div>
        <div className="px-0.5">
          <p className="truncate font-semibold">{event.title}</p>
          <p className="truncate text-sm text-[--muted]">
            {[event.league.name, event.session, `${event.day}, ${event.time}`]
              .filter(Boolean)
              .join(' · ')}
          </p>
        </div>
      </button>
      <MatchMenu event={event} open={open} onClose={() => setOpen(false)} />
    </>
  );
}

function MatchMenu({
  event,
  open,
  onClose,
}: {
  event: SportsEvent;
  open: boolean;
  onClose(): void;
}) {
  const change = useSportsChange();
  const restoreFocus = useRestoreFocus(open);
  const teams = [event.home, event.away].filter((t): t is Team => !!t);
  return (
    <Modal
      open={open}
      onOpenChange={(next) => !next && onClose()}
      onCloseAutoFocus={restoreFocus}
      title={event.title}
      description={`${event.league.name} · ${event.day}, ${event.time} UK time`}
      data-ui="match-menu"
    >
      <div className="flex flex-col gap-2">
        {teams.map((team) => (
          <Button
            key={team.id}
            intent="gray-subtle"
            onClick={() => {
              change.mutate({ kind: 'team', id: team.id, on: !team.followed });
              onClose();
            }}
          >
            {team.followed ? `Unfollow ${team.name}` : `Follow ${team.name}`}
          </Button>
        ))}
        <Button
          intent="gray-subtle"
          onClick={() => {
            change.mutate({
              kind: 'league',
              id: event.league.id,
              on: !event.league.pinned,
            });
            onClose();
          }}
        >
          {event.league.pinned
            ? `Unpin ${event.league.name}`
            : `Pin ${event.league.name}`}
        </Button>
      </div>
    </Modal>
  );
}
