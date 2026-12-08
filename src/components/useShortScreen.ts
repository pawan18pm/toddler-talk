import { useWindowDimensions } from 'react-native';

/**
 * True on short phone screens (about 720 points tall or less once the
 * browser's own bars are drawn), so first-run screens can tighten their
 * spacing and fit without scrolling. Decides by height, never by platform.
 */
export function useShortScreen(): boolean {
  return useWindowDimensions().height < 720;
}
