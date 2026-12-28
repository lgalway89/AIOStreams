import { BiFootball } from 'react-icons/bi';
import { hasSports } from '@/lib/sports/hub';
import { navigate, to } from '@/lib/paths';

/** Sports in the navigation, in the app that can reach the fixtures service. */
export const sportsItem = (pathname: string) =>
  hasSports()
    ? {
        id: 'sports',
        // eslint-disable-next-line lingui/no-unlocalized-strings -- the LG build's own, in English
        name: 'Sports',
        iconType: BiFootball,
        isCurrent: pathname.startsWith('/sports'),
        onClick: () => navigate(to.sports),
      }
    : null;
