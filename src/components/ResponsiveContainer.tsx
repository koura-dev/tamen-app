import { useEffect } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import type { PropsWithChildren } from 'react';

const DESKTOP_STYLE_ID = 'tamen-desktop-global-styles';

export function ResponsiveContainer({ children }: PropsWithChildren) {
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') {
      return;
    }
    if (document.getElementById(DESKTOP_STYLE_ID)) {
      return;
    }
    const style = document.createElement('style');
    style.id = DESKTOP_STYLE_ID;
    style.textContent = `
      html, body, #root {
        width: 100%;
        height: 100%;
        margin: 0;
        padding: 0;
        overflow: hidden;
        -webkit-font-smoothing: antialiased;
      }
      [role="button"], [role="checkbox"], [role="radio"] {
        cursor: pointer;
      }
      ::-webkit-scrollbar {
        width: 8px;
        height: 8px;
      }
      ::-webkit-scrollbar-track {
        background: transparent;
      }
      ::-webkit-scrollbar-thumb {
        background: rgba(12, 69, 56, 0.25);
        border-radius: 999px;
      }
      ::-webkit-scrollbar-thumb:hover {
        background: rgba(12, 69, 56, 0.45);
      }
    `;
    document.head.appendChild(style);
  }, []);

  return <View style={styles.container}>{children}</View>;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
});
