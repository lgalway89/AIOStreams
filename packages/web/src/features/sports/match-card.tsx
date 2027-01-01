/* eslint-disable lingui/no-unlocalized-strings -- the LG build's own, in English */
import React from 'react';
import { Badge } from '@aiostreams/ui/badge';
import { useHold } from '@/hooks/use-hold';
import { useSession } from '@/lib/jellyfin/session';
import { logoUrl, type SportsEvent, type Team } from '@/lib/sports/hub';
import { useWatchGame } from './watch-game';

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
      <span className="w-full truncate text-center text-sm font-semibold">
        {team.short}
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

/** An event without two sides: its logo, or what it is in words. */
function Occasion({ event }: { event: SportsEvent }) {
  const { client } = useSession();
  const [failed, setFailed] = React.useState(false);
  if (event.logo && !failed)
    return (
      <div className="flex min-w-0 flex-1 justify-center pb-3">
        <img
          src={logoUrl(client.base, event.logo)}
          alt=""
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-20 max-w-[75%] object-contain"
        />
      </div>
    );
  return (
    <div className="min-w-0 flex-1 text-center">
      <p className="truncate text-lg font-bold">{event.session}</p>
      <p className="truncate text-sm text-[--muted]">{event.title}</p>
    </div>
  );
}

/** One game or session. Pressing it plays the channel showing it; holding it lists them. */
export function MatchCard({ event }: { event: SportsEvent }) {
  const { watch, choose, dialog } = useWatchGame(event);
  const hold = useHold(choose);
  const live = event.status === 'live';
  return (
    <>
      <button
        type="button"
        data-ui="match-card"
        data-focus="own"
        data-status={event.status}
        className="group/match block w-full space-y-2 text-start"
        onClick={watch}
        {...hold}
      >
        <div
          data-focus-frame
          className="relative flex aspect-video w-full items-center gap-2 overflow-hidden rounded-xl bg-gradient-to-br from-gray-800 to-gray-950 px-3 pt-4 ring-1 ring-white/10"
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
            <Occasion event={event} />
          )}
        </div>
        <div className="px-0.5">
          <p className="truncate font-semibold">{event.title}</p>
          <p className="truncate text-sm text-[--muted]">
            {[
              ...new Set([event.league.name, event.session]),
              `${event.day}, ${event.time}`,
            ]
              .filter(Boolean)
              .join(' · ')}
          </p>
        </div>
      </button>
      {dialog}
    </>
  );
}
