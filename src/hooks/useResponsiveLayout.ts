import { useWindowDimensions } from 'react-native';

export function useResponsiveLayout() {
  const { width, height } = useWindowDimensions();
  const isTablet = width >= 700;
  const isDesktop = width >= 900;
  const isWideDesktop = width >= 1200;

  return {
    width,
    height,
    isTablet,
    isDesktop,
    isWideDesktop,
    contentMaxWidth: isWideDesktop ? 1140 : isDesktop ? 940 : width,
    readingMaxWidth: isDesktop ? 880 : width,
    compactMaxWidth: isDesktop ? 760 : width,
  };
}
