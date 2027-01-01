import { useEffect, useState } from 'react';

export interface TamenDesktopAPI {
  isElectron?: boolean;
  platform?: string;
  showWindow: () => void;
  minimizeToTray: () => void;
  quitApp: () => void;
  minimize: () => void;
  maximize: () => void;
  isMaximized: () => Promise<boolean>;
  setTrayTooltip: (text: string) => void;
  setAutoLaunch: (enabled: boolean) => void;
  getAutoLaunch: () => Promise<boolean>;
}

declare global {
  interface Window {
    tamenDesktop?: TamenDesktopAPI;
  }
}

export function getDesktopAPI(): TamenDesktopAPI | null {
  if (typeof window !== 'undefined' && window.tamenDesktop?.isElectron) {
    return window.tamenDesktop;
  }
  return null;
}

export function useDesktop() {
  const [isDesktopApp, setIsDesktopApp] = useState(false);
  const [autoLaunch, setAutoLaunchState] = useState(false);

  useEffect(() => {
    const desktop = getDesktopAPI();
    if (desktop) {
      setIsDesktopApp(true);
      void desktop.getAutoLaunch().then(setAutoLaunchState).catch(() => undefined);
    }
  }, []);

  const setAutoLaunch = (enable: boolean) => {
    const desktop = getDesktopAPI();
    if (desktop) {
      desktop.setAutoLaunch(enable);
      setAutoLaunchState(enable);
    }
  };

  const setTrayTooltip = (text: string) => {
    const desktop = getDesktopAPI();
    if (desktop) {
      desktop.setTrayTooltip(text);
    }
  };

  const minimize = () => {
    getDesktopAPI()?.minimize();
  };

  const maximize = () => {
    getDesktopAPI()?.maximize();
  };

  const minimizeToTray = () => {
    getDesktopAPI()?.minimizeToTray();
  };

  const quitApp = () => {
    getDesktopAPI()?.quitApp();
  };

  return {
    isDesktopApp,
    autoLaunch,
    setAutoLaunch,
    setTrayTooltip,
    minimize,
    maximize,
    minimizeToTray,
    quitApp,
  };
}
