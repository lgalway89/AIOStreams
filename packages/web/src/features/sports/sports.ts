import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useSession } from '@/lib/jellyfin/session';
import { useKey } from '@/lib/jellyfin/queries';
import { fetchSports, hasSports, sendShowScores } from '@/lib/sports/hub';
import { noteScoresShown, scoresShown } from '@/lib/sports/live-scores';

const REFRESH_MS = 60_000;

/** What the Sports page and the Home row show, asked for again each minute. */
export function useSports() {
  const { client, user } = useSession();
  const queryClient = useQueryClient();
  const key = useKey();
  return useQuery({
    queryKey: [...key, 'sports'],
    queryFn: async ({ signal }) => {
      const sports = await fetchSports(client.base, user.Id!, signal);
      // Turned on or off on another device: what Live TV already holds is asked for again.
      if (scoresShown(user.Id!) !== sports.profile.showScores) {
        noteScoresShown(user.Id!, sports.profile.showScores);
        void queryClient.invalidateQueries({
          predicate: (q) => !q.queryKey.includes('sports'),
        });
      }
      return sports;
    },
    enabled: hasSports(),
    refetchInterval: REFRESH_MS,
    staleTime: REFRESH_MS / 2,
    retry: 1,
  });
}

/** Shows or hides scores for this profile. */
export function useShowScores() {
  const { client, user } = useSession();
  const queryClient = useQueryClient();
  const key = useKey();
  return useMutation({
    mutationFn: (on: boolean) => sendShowScores(client.base, user.Id!, on),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: [...key, 'sports'] }),
    // eslint-disable-next-line lingui/no-unlocalized-strings -- the LG build's own, in English
    onError: () => toast.error("Couldn't save that"),
  });
}
