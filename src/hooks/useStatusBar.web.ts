export type StatusBarStyle = 'light' | 'dark' | 'default';

export interface StatusBarProps {
  style?: StatusBarStyle;
  hidden?: boolean;
  backgroundColor?: string;
  translucent?: boolean;
}

export function StatusBar(props: StatusBarProps): null {
  // On web, we can set meta theme-color and CSS variables
  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    if (props.backgroundColor) {
      let metaThemeColor = document.querySelector('meta[name="theme-color"]') as HTMLMetaElement;
      if (!metaThemeColor) {
        metaThemeColor = document.createElement('meta');
        metaThemeColor.name = 'theme-color';
        document.head.appendChild(metaThemeColor);
      }
      metaThemeColor.content = props.backgroundColor;
    }
    
    // Set CSS variable for status bar style
    document.documentElement.style.setProperty('--status-bar-style', props.style || 'default');
  }
  return null;
}

export function useStatusBar(): void {
  // No-op on web
}