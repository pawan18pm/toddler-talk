import { useWindowDimensions } from 'react-native';

/**
 * True on short phone screens (about 720 points tall or less once the
 * browser's own bars are drawn), so first-run screens can tighten their
 * spacing and fit without scrolling. Decides by height, never by platform.
 * A screen with more buttons can ask for a higher limit.
 */
export function useShortScreen(limit = 720): boolean {
  return useWindowDimensions().height < limit;
}
