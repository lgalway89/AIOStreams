/* eslint-disable lingui/no-unlocalized-strings -- the LG build's own, in English */
import React from 'react';
import { toast } from 'sonner';
import { Button } from '@aiostreams/ui/button';
import { Modal } from '@aiostreams/ui/modal';
import { useVersionPicker } from '@/features/versions/version-picker';
import { useRestoreFocus } from '@/lib/input/restore-focus';
import type { JellyfinClient } from '@/lib/jellyfin/client';
import { useSession } from '@/lib/jellyfin/session';
import type { BaseItemDto } from '@/lib/jellyfin/types';
import {
  fetchGameChannels,
  type GameChannel,
  type GameChannels,
  type SportsEvent,
} from '@/lib/sports/hub';

const NOTICE = 'sports-watch';

/** The channel as Live TV has it. The server knows one only once it has listed it. */
async function channelItem(
  client: JellyfinClient,
  userId: string,
  id: string
): Promise<BaseItemDto> {
  const ask = () =>
    client.get<BaseItemDto>(`/LiveTv/Channels/${id}`, { userId });
  try {
    return await ask();
  } catch {
    await client.get('/LiveTv/Channels', {
      userId,
      StartIndex: 0,
      Limit: 500,
      AddCurrentProgram: false,
    });
    return ask();
  }
}

/** Pressing a game plays the channel showing it; holding it lists the channels to pick from. */
export function useWatchGame(event: SportsEvent) {
  const { client, user } = useSession();
  const picker = useVersionPicker();
  const busy = React.useRef(false);
  const [listed, setListed] = React.useState<GameChannels | null>(null);
  const [open, setOpen] = React.useState(false);

  const once = async (work: () => Promise<void>) => {
    if (busy.current) return;
    busy.current = true;
    toast.loading('Finding a channel…', { id: NOTICE });
    try {
      await work();
    } catch {
      toast.error("Couldn't find a channel. Try again in a moment.", {
        id: NOTICE,
      });
    } finally {
      busy.current = false;
    }
  };

  const start = async (channel: GameChannel) => {
    const item = await channelItem(client, user.Id!, channel.id);
    toast.dismiss(NOTICE);
    picker.play(item);
  };

  const find = (list: boolean) =>
    once(async () => {
      const found = await fetchGameChannels(client.base, user.Id!, event.id);
      const best = found.channels[0];
      if (!best) {
        toast.info(found.message ?? 'No channel is showing this.', {
          id: NOTICE,
        });
      } else if (list || found.state !== 'ready') {
        toast.dismiss(NOTICE);
        setListed(found);
        setOpen(true);
      } else {
        await start(best);
      }
    });

  return {
    watch: () => void find(false),
    choose: () => void find(true),
    dialog: (
      <ChooseChannel
        event={event}
        found={listed}
        open={open}
        onClose={() => setOpen(false)}
        onPick={(channel) => {
          setOpen(false);
          void once(() => start(channel));
        }}
      />
    ),
  };
}

function ChooseChannel({
  event,
  found,
  open,
  onClose,
  onPick,
}: {
  event: SportsEvent;
  found: GameChannels | null;
  open: boolean;
  onClose(): void;
  onPick(channel: GameChannel): void;
}) {
  const restoreFocus = useRestoreFocus(open);
  return (
    <Modal
      open={open}
      onOpenChange={(next) => !next && onClose()}
      onCloseAutoFocus={restoreFocus}
      title={event.title}
      description={
        found?.message ?? 'Choose a channel. The best match is first.'
      }
      data-ui="sports-channels"
    >
      <div className="flex max-h-[60vh] flex-col gap-2 overflow-y-auto p-1">
        {found?.channels.map((channel) => (
          <Button
            key={channel.id}
            intent="gray-subtle"
            className="h-auto justify-start py-2 text-start"
            onClick={() => onPick(channel)}
          >
            <span className="min-w-0">
              <span className="block truncate">{channel.name}</span>
              {channel.note && (
                <span className="block truncate text-sm font-normal text-[--muted]">
                  {channel.note}
                </span>
              )}
            </span>
          </Button>
        ))}
      </div>
    </Modal>
  );
}
