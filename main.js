/**
 * Electron 主进程 - Pixel Pilot (像素飞行员)
 * 功能:
 *  - 创建自定义窗口
 *  - 本地 Web 服务器加载游戏
 *  - 原生菜单和快捷键
 */

const {
  app,
  BrowserWindow,
  Menu,
  ipcMain,
  dialog,
  shell,
  nativeImage,
  screen,
  Tray
} = require('electron');
const path = require('path');
const fs = require('fs');
const http = require('http');
const url = require('url');
const os = require('os');

// 全局对象
let mainWindow = null;
let tray = null;
let localServer = null;

// 游戏页面文件
const GAME_HTML = '飞机大战.html';

/**
 * 启动本地 HTTP 服务器，用于加载游戏文件
 * 端口: 5858 (随机自动重试)
 */
function startLocalServer() {
  return new Promise((resolve) => {
    const baseDir = __dirname;
    let port = 5858;

    const tryCreateServer = (portToTry) => {
      const server = http.createServer((req, res) => {
        try {
          const parsedUrl = url.parse(req.url);
          let filePath = decodeURIComponent(parsedUrl.pathname);

          if (filePath === '/' || filePath === '') {
            filePath = '/' + GAME_HTML;
          }

          if (filePath.includes('..') || filePath.includes('~')) {
            res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
            res.end('403 Forbidden');
            return;
          }

          const fullPath = path.join(baseDir, filePath);

          if (!fs.existsSync(fullPath) || !fs.statSync(fullPath).isFile()) {
            res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
            res.end('404 Not Found: ' + filePath);
            return;
          }

          const ext = path.extname(fullPath).toLowerCase();
          const mimeTypes = {
            '.html': 'text/html; charset=utf-8',
            '.css': 'text/css; charset=utf-8',
            '.js': 'application/javascript; charset=utf-8',
            '.json': 'application/json; charset=utf-8',
            '.png': 'image/png',
            '.jpg': 'image/jpeg',
            '.jpeg': 'image/jpeg',
            '.gif': 'image/gif',
            '.svg': 'image/svg+xml',
            '.ico': 'image/x-icon',
            '.woff': 'font/woff',
            '.woff2': 'font/woff2',
            '.ttf': 'font/ttf'
          };

          const contentType = mimeTypes[ext] || 'application/octet-stream';
          const fileContent = fs.readFileSync(fullPath);
          res.writeHead(200, {
            'Content-Type': contentType,
            'Cache-Control': 'no-cache',
            'Access-Control-Allow-Origin': '*'
          });
          res.end(fileContent);
        } catch (error) {
          console.error('[服务器] 错误:', error.message);
          res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
          res.end('500 Internal Server Error');
        }
      });

      server.listen(portToTry, '127.0.0.1', () => {
        console.log(`[服务器] 已启动: http://127.0.0.1:${portToTry}`);
        resolve({ server, port: portToTry });
      });

      server.on('error', (err) => {
        if (err.code === 'EADDRINUSE') {
          tryCreateServer(portToTry + 1);
        } else {
          console.error('[服务器] 启动失败:', err.message);
          resolve(null);
        }
      });
    };

    tryCreateServer(port);
  });
}

/**
 * 创建主窗口
 */
async function createWindow() {
  const serverResult = await startLocalServer();
  if (serverResult) {
    localServer = serverResult.server;
  }

  const { width, height } = screen.getPrimaryDisplay().workAreaSize;
  const windowWidth = 520;
  const windowHeight = Math.min(920, height - 20);
  const windowX = Math.floor((width - windowWidth) / 2);
  const windowY = Math.floor((height - windowHeight) / 2);

  mainWindow = new BrowserWindow({
    width: windowWidth,
    height: windowHeight,
    x: windowX,
    y: windowY,
    minWidth: 480,
    maxWidth: 520,
    minHeight: 880,
    maxHeight: 940,
    resizable: false,
    maximizable: false,
    fullscreenable: false,
    backgroundColor: '#F3F3F3',
    title: 'Pixel Pilot',
    icon: path.join(__dirname, 'icon-airplane.ico'),
    frame: true,
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      spellcheck: false,
      backgroundThrottling: false
    }
  });

  if (serverResult) {
    mainWindow.loadURL(`http://127.0.0.1:${serverResult.port}/${GAME_HTML}`);
  } else {
    mainWindow.loadFile(path.join(__dirname, GAME_HTML));
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    mainWindow.focus();
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

/**
 * 创建系统托盘
 */
function createTray() {
  try {
    const iconPath = path.join(__dirname, 'icon-airplane.ico');
    let trayIcon;
    if (fs.existsSync(iconPath)) {
      trayIcon = nativeImage.createFromPath(iconPath).resize({ width: 16, height: 16 });
    } else {
      trayIcon = nativeImage.createEmpty();
    }

    tray = new Tray(trayIcon);
    tray.setToolTip('Pixel Pilot');

    const contextMenu = Menu.buildFromTemplate([
      {
        label: '显示主窗口',
        click: () => {
          if (mainWindow) {
            if (mainWindow.isMinimized()) mainWindow.restore();
            mainWindow.show();
            mainWindow.focus();
          }
        }
      },
      { type: 'separator' },
      {
        label: '在浏览器中打开',
        click: () => {
          shell.openExternal('http://127.0.0.1:5858/' + GAME_HTML);
        }
      },
      { type: 'separator' },
      {
        label: '关于',
        click: () => {
          dialog.showMessageBox(mainWindow, {
            type: 'info',
            title: 'About Pixel Pilot',
            message: 'Pixel Pilot',
            detail: `Version: ${app.getVersion()}\n\nA WinUI 3-style pixel airplane shooter.\nBuilt with Electron.\n\n© ${new Date().getFullYear()} Pixel Pilot Team`,
            buttons: ['确定']
          });
        }
      },
      { type: 'separator' },
      {
        label: '退出',
        click: () => {
          app.quit();
        }
      }
    ]);

    tray.setContextMenu(contextMenu);

    tray.on('double-click', () => {
      if (mainWindow) {
        if (mainWindow.isMinimized()) mainWindow.restore();
        mainWindow.show();
        mainWindow.focus();
      }
    });
  } catch (e) {
    console.error('[托盘] 创建失败:', e.message);
  }
}

/**
 * 创建应用菜单
 */
function createMenu() {
  const isMac = process.platform === 'darwin';

  const template = [
    {
      label: '文件',
      submenu: [
        {
          label: '重新开始游戏',
          accelerator: 'CmdOrCtrl+R',
          click: () => {
            if (mainWindow) {
              mainWindow.webContents.send('game:restart');
            }
          }
        },
        { type: 'separator' },
        {
          label: '刷新页面',
          accelerator: 'F5',
          click: () => {
            if (mainWindow) mainWindow.reload();
          }
        },
        { type: 'separator' },
        {
          label: '退出',
          accelerator: isMac ? 'Cmd+Q' : 'Ctrl+Q',
          click: () => app.quit()
        }
      ]
    },
    {
      label: '编辑',
      submenu: [
        { label: '撤销', accelerator: 'CmdOrCtrl+Z', role: 'undo' },
        { label: '重做', accelerator: 'Shift+CmdOrCtrl+Z', role: 'redo' },
        { type: 'separator' },
        { label: '剪切', accelerator: 'CmdOrCtrl+X', role: 'cut' },
        { label: '复制', accelerator: 'CmdOrCtrl+C', role: 'copy' },
        { label: '粘贴', accelerator: 'CmdOrCtrl+V', role: 'paste' },
        { label: '全选', accelerator: 'CmdOrCtrl+A', role: 'selectall' }
      ]
    },
    {
      label: '视图',
      submenu: [
        {
          label: '放大',
          accelerator: 'CmdOrCtrl+Plus',
          click: () => {
            if (mainWindow) {
              const currentZoom = mainWindow.webContents.getZoomLevel();
              mainWindow.webContents.setZoomLevel(currentZoom + 0.5);
            }
          }
        },
        {
          label: '缩小',
          accelerator: 'CmdOrCtrl+-',
          click: () => {
            if (mainWindow) {
              const currentZoom = mainWindow.webContents.getZoomLevel();
              mainWindow.webContents.setZoomLevel(currentZoom - 0.5);
            }
          }
        },
        {
          label: '重置缩放',
          accelerator: 'CmdOrCtrl+0',
          click: () => {
            if (mainWindow) mainWindow.webContents.setZoomLevel(0);
          }
        },
        { type: 'separator' },
        {
          label: '开发者工具',
          accelerator: 'F12',
          click: () => {
            if (mainWindow) mainWindow.webContents.toggleDevTools();
          }
        },
        {
          label: '全屏',
          accelerator: 'F11',
          click: () => {
            if (mainWindow) mainWindow.setFullScreen(!mainWindow.isFullScreen());
          }
        }
      ]
    },
    {
      label: '帮助',
      submenu: [
        {
          label: '游戏说明',
          accelerator: 'F1',
          click: () => {
            dialog.showMessageBox(mainWindow, {
              type: 'info',
              title: 'How to Play · Pixel Pilot',
              message: '🎮 操作指南',
              detail:
                '【控制飞机】\n' +
                '  A / D 键：左右移动\n' +
                '  鼠标点击：自动射击\n\n' +
                '【游戏控制】\n' +
                '  P 键：暂停/继续\n' +
                '  R 键 / F5：重新开始\n' +
                '  Q 键：投放炸弹（消灭范围内敌机）\n\n' +
                '【关于游戏】\n' +
                '  • 像素风格战机\n' +
                '  • WinUI 3 Fluent Design 界面\n' +
                '  • 支持深浅主题切换\n' +
                '  • 支持中英双语\n\n' +
                '快捷键：\n' +
                '  F1 - 显示帮助\n' +
                '  F11 - 全屏\n' +
                '  F12 - 开发者工具',
              buttons: ['确定']
            });
          }
        },
        { type: 'separator' },
        {
          label: '关于',
          click: () => {
            dialog.showMessageBox(mainWindow, {
              type: 'info',
              title: '关于',
              message: 'Pixel Pilot',
              detail: `版本: ${app.getVersion()}\nElectron: ${process.versions.electron}\n\n一款 WinUI 3 风格的像素飞机大战游戏`,
              buttons: ['确定']
            });
          }
        }
      ]
    }
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

/**
 * Electron 应用生命周期
 */
app.whenReady().then(() => {
  console.log(`[应用] ${app.getName()} v${app.getVersion()} 已启动`);
  console.log(`[应用] 平台: ${process.platform} | Node: ${process.versions.node} | Electron: ${process.versions.electron}`);

  app.setName('Pixel Pilot');
  app.setAppUserModelId('Pixel Pilot');

  createWindow();
  createMenu();

  if (process.platform === 'darwin') {
    // macOS 无托盘
  } else {
    createTray();
  }

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    if (localServer) {
      try {
        localServer.close();
      } catch (e) {}
    }
    app.quit();
  }
});

app.on('before-quit', () => {
  if (localServer) {
    try {
      localServer.close();
      console.log('[服务器] 已关闭');
    } catch (e) {}
  }
});

app.commandLine.appendSwitch('--disable-features', 'HardwareMediaKeyHandling');
