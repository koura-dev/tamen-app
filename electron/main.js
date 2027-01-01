const fs = require('node:fs');
const path = require('node:path');
const { Readable } = require('node:stream');
const {
  app,
  BrowserWindow,
  Menu,
  Tray,
  ipcMain,
  nativeImage,
  protocol,
  screen,
  session,
  shell,
} = require('electron');

const APP_SCHEME = 'tamen';
const APP_URL = `${APP_SCHEME}://app/`;
const DEV_URL = process.env.ELECTRON_START_URL;
const DIST_DIR = path.join(__dirname, '..', 'dist');
const ASSETS_DIR = path.join(__dirname, '..', 'assets');
const ICON_PATH = path.join(ASSETS_DIR, 'icon.png');
const STATE_FILE = path.join(app.getPath('userData'), 'window-state.json');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.cjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.map': 'application/json; charset=utf-8',
};

protocol.registerSchemesAsPrivileged([
  {
    scheme: APP_SCHEME,
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true,
      stream: true,
    },
  },
]);

let mainWindow = null;
let tray = null;
let isQuitting = false;

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
}

function loadWindowState() {
  try {
    if (fs.existsSync(STATE_FILE)) {
      const data = fs.readFileSync(STATE_FILE, 'utf8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Unable to load window state:', error);
  }
  return null;
}

function saveWindowState() {
  if (!mainWindow) return;
  try {
    const isMaximized = mainWindow.isMaximized();
    const bounds = mainWindow.getBounds();
    const state = {
      x: bounds.x,
      y: bounds.y,
      width: bounds.width,
      height: bounds.height,
      isMaximized,
    };
    fs.writeFileSync(STATE_FILE, JSON.stringify(state), 'utf8');
  } catch (error) {
    console.error('Unable to save window state:', error);
  }
}

function getContentType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  return MIME_TYPES[ext] || 'application/octet-stream';
}

function resolveDistFile(requestPath) {
  const cleanRelative = decodeURIComponent(requestPath).replace(/^\/+/, '');
  const candidates = [];

  if (!cleanRelative) {
    candidates.push(path.join(DIST_DIR, 'index.html'));
  } else {
    const direct = path.resolve(DIST_DIR, cleanRelative);
    if (direct.startsWith(DIST_DIR)) {
      candidates.push(direct);
      if (!path.extname(direct)) {
        candidates.push(`${direct}.html`);
        candidates.push(path.join(direct, 'index.html'));
      }
    }
    if (cleanRelative.startsWith('assets/')) {
      const assetFallback = path.resolve(ASSETS_DIR, cleanRelative.slice('assets/'.length));
      if (assetFallback.startsWith(ASSETS_DIR)) {
        candidates.push(assetFallback);
      }
    }
  }

  for (const candidate of candidates) {
    try {
      const stat = fs.statSync(candidate);
      if (stat.isFile()) {
        return candidate;
      }
    } catch {
      // Try next candidate
    }
  }

  if (!path.extname(cleanRelative)) {
    const fallbackIndex = path.join(DIST_DIR, 'index.html');
    if (fs.existsSync(fallbackIndex)) {
      return fallbackIndex;
    }
  }

  return null;
}

function registerAppProtocol() {
  protocol.handle(APP_SCHEME, async (request) => {
    const url = new URL(request.url);
    const filePath = resolveDistFile(url.pathname);

    if (!filePath) {
      return new Response('Not Found', { status: 404 });
    }

    const stat = fs.statSync(filePath);
    const contentType = getContentType(filePath);
    const rangeHeader = request.headers.get('range');

    if (rangeHeader) {
      const match = /bytes=(\d+)-(\d*)/.exec(rangeHeader);
      if (match) {
        const start = Number.parseInt(match[1], 10);
        const end = match[2] ? Math.min(Number.parseInt(match[2], 10), stat.size - 1) : stat.size - 1;
        if (start >= 0 && start <= end && end < stat.size) {
          const stream = fs.createReadStream(filePath, { start, end });
          return new Response(Readable.toWeb(stream), {
            status: 206,
            headers: {
              'Content-Type': contentType,
              'Content-Length': String(end - start + 1),
              'Content-Range': `bytes ${start}-${end}/${stat.size}`,
              'Accept-Ranges': 'bytes',
            },
          });
        }
      }
    }

    const stream = fs.createReadStream(filePath);
    return new Response(Readable.toWeb(stream), {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Content-Length': String(stat.size),
        'Accept-Ranges': 'bytes',
      },
    });
  });
}

function showMainWindow() {
  if (!mainWindow) {
    createWindow();
    return;
  }
  if (mainWindow.isMinimized()) {
    mainWindow.restore();
  }
  mainWindow.show();
  mainWindow.focus();
}

function createTray() {
  if (tray || !fs.existsSync(ICON_PATH)) {
    return;
  }
  const icon = nativeImage.createFromPath(ICON_PATH).resize({ width: 16, height: 16 });
  tray = new Tray(icon);
  tray.setToolTip('طمن — Tamen');

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'فتح طمن | Open Tamen',
      click: () => showMainWindow(),
    },
    {
      label: 'إخفاء في الخلفية | Minimize to Tray',
      click: () => mainWindow?.hide(),
    },
    { type: 'separator' },
    {
      label: 'إنهاء التطبيق | Quit',
      click: () => {
        isQuitting = true;
        app.quit();
      },
    },
  ]);

  tray.setContextMenu(contextMenu);
  tray.on('click', () => {
    if (!mainWindow) {
      createWindow();
      return;
    }
    if (mainWindow.isVisible()) {
      mainWindow.focus();
    } else {
      showMainWindow();
    }
  });
}

function setupApplicationMenu() {
  const isMac = process.platform === 'darwin';
  const template = [
    ...(isMac
      ? [
          {
            label: 'طمن',
            submenu: [
              { role: 'about', label: 'عن طمن' },
              { type: 'separator' },
              { role: 'services' },
              { type: 'separator' },
              { role: 'hide', label: 'إخفاء' },
              { role: 'hideOthers', label: 'إخفاء الأخرين' },
              { role: 'unhide', label: 'إظهار الكل' },
              { type: 'separator' },
              {
                label: 'إنهاء',
                accelerator: 'CmdOrCtrl+Q',
                click: () => {
                  isQuitting = true;
                  app.quit();
                },
              },
            ],
          },
        ]
      : []),
    {
      label: 'عرض | View',
      submenu: [
        { role: 'reload', label: 'إعادة تحميل | Reload' },
        { role: 'forceReload', label: 'إعادة تحميل قسرية' },
        { role: 'toggleDevTools', label: 'أدوات التطوير | DevTools' },
        { type: 'separator' },
        { role: 'resetZoom', label: 'الحجم الافتراضي' },
        { role: 'zoomIn', label: 'تكبير' },
        { role: 'zoomOut', label: 'تصغير' },
        { type: 'separator' },
        { role: 'togglefullscreen', label: 'ملء الشاشة | Fullscreen' },
      ],
    },
    {
      label: 'نافذة | Window',
      submenu: [
        { role: 'minimize', label: 'تصغير | Minimize' },
        { role: 'zoom', label: 'تكبير | Zoom' },
        ...(isMac
          ? [
              { type: 'separator' },
              { role: 'front', label: 'إحضار للأمام' },
            ]
          : [
              {
                label: 'إغلاق | Close',
                accelerator: 'CmdOrCtrl+W',
                click: () => mainWindow?.hide(),
              },
            ]),
      ],
    },
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

function createWindow() {
  const { workArea } = screen.getPrimaryDisplay();
  const savedState = loadWindowState();

  const width = savedState?.width || Math.min(1280, Math.max(960, workArea.width - 48));
  const height = savedState?.height || Math.min(840, Math.max(660, workArea.height - 48));

  const options = {
    width,
    height,
    minWidth: 900,
    minHeight: 620,
    center: !savedState,
    show: false,
    title: 'طمن — Tamen',
    icon: fs.existsSync(ICON_PATH) ? ICON_PATH : undefined,
    autoHideMenuBar: true,
    backgroundColor: '#0C4538',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      backgroundThrottling: false,
    },
  };

  if (savedState?.x !== undefined && savedState?.y !== undefined) {
    options.x = savedState.x;
    options.y = savedState.y;
  }

  mainWindow = new BrowserWindow(options);

  if (savedState?.isMaximized) {
    mainWindow.maximize();
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
  });

  mainWindow.on('resize', () => saveWindowState());
  mainWindow.on('move', () => saveWindowState());

  mainWindow.on('close', (event) => {
    if (!isQuitting && tray) {
      event.preventDefault();
      saveWindowState();
      mainWindow?.hide();
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('mailto:')) {
      void shell.openExternal(url);
      return { action: 'deny' };
    }
    return { action: 'allow' };
  });

  mainWindow.webContents.on('will-navigate', (event, url) => {
    const isInternal = url.startsWith(APP_URL) || (DEV_URL && url.startsWith(DEV_URL));
    if (!isInternal && (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('mailto:'))) {
      event.preventDefault();
      void shell.openExternal(url);
    }
  });

  if (DEV_URL) {
    void mainWindow.loadURL(DEV_URL);
  } else {
    void mainWindow.loadURL(APP_URL);
  }
}

app.on('second-instance', () => {
  showMainWindow();
});

app.on('before-quit', () => {
  isQuitting = true;
  saveWindowState();
});

app.whenReady().then(() => {
  if (process.platform === 'win32') {
    app.setAppUserModelId('com.tamen.app');
  }

  session.defaultSession.setPermissionRequestHandler((_webContents, permission, callback) => {
    if (permission === 'notifications' || permission === 'geolocation' || permission === 'media') {
      callback(true);
      return;
    }
    callback(false);
  });

  registerAppProtocol();
  setupApplicationMenu();
  createTray();
  createWindow();

  ipcMain.on('tamen:show-window', () => showMainWindow());
  ipcMain.on('tamen:hide-window', () => mainWindow?.hide());
  ipcMain.on('tamen:quit-app', () => {
    isQuitting = true;
    saveWindowState();
    app.quit();
  });

  ipcMain.on('tamen:window-minimize', () => {
    mainWindow?.minimize();
  });

  ipcMain.on('tamen:window-maximize', () => {
    if (mainWindow) {
      if (mainWindow.isMaximized()) {
        mainWindow.unmaximize();
      } else {
        mainWindow.maximize();
      }
    }
  });

  ipcMain.handle('tamen:is-maximized', () => {
    return mainWindow ? mainWindow.isMaximized() : false;
  });

  ipcMain.on('tamen:set-tray-tooltip', (_event, text) => {
    if (tray && typeof text === 'string') {
      tray.setToolTip(`طمن — ${text}`);
    }
  });

  ipcMain.on('tamen:set-auto-launch', (_event, enable) => {
    app.setLoginItemSettings({
      openAtLogin: Boolean(enable),
      path: app.getPath('exe'),
    });
  });

  ipcMain.handle('tamen:get-auto-launch', () => {
    return app.getLoginItemSettings().openAtLogin;
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    } else {
      showMainWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin' && !tray) {
    app.quit();
  }
});
