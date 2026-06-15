# ✈️ Pixel Pilot (WinUI 3)

> 一款像素风格的飞机射击游戏，采用 WinUI 3 Fluent Design 界面，通过 Electron 打包为 Windows 桌面应用。
>
> A pixel-style airplane shooter game featuring WinUI 3 Fluent Design UI, packaged as a Windows desktop app with Electron.

---

## 📖 目录 / Table of Contents

| 中文 | English |
|---|---|
| [🎮 游戏介绍](#-游戏介绍) | [🎮 About](#-about) |
| [✨ 核心功能](#-核心功能) | [✨ Features](#-features) |
| [⌨️ 操作指南](#-操作指南) | [⌨️ Controls](#-controls) |
| [🚀 快速开始](#-快速开始) | [🚀 Getting Started](#-getting-started) |
| [🛠 项目构建](#-项目构建) | [🛠 Build from Source](#-build-from-source) |
| [🌐 技术栈](#-技术栈) | [🌐 Tech Stack](#-tech-stack) |
| [📄 许可证](#-许可证) | [📄 License](#-license) |

---

## 🎮 游戏介绍 / About

**中文：**
Pixel Pilot 是一款经典的像素风格飞机射击游戏，融合现代 Windows 11 Fluent Design 美学。游戏采用 HTML5 Canvas 渲染，通过 Electron 打包为原生 Windows 应用，无需安装即可运行。

**English:**
Pixel Pilot is a classic pixel-style airplane shooter game, fused with modern Windows 11 Fluent Design aesthetics. The game runs on HTML5 Canvas and is packaged as a native Windows app via Electron — no installation required.

---

## ✨ 核心功能 / Features

| 功能 | Feature |
|---|---|
| 🎨 WinUI 3 Fluent Design 界面 | WinUI 3 Fluent Design UI |
| 🌓 浅色 / 深色主题切换 | Light / Dark theme toggle |
| 🌐 中英文双语切换 | Bilingual UI (EN / 中文) |
| 💥 像素风格爆炸效果 | Pixel-style explosion effects |
| 🎯 智能炸弹：清除范围内敌机 | Smart bombs: clear enemies in radius |
| 📊 实时分数 / 生命值统计 | Real-time score & HP display |
| 💻 单文件 EXE 便携版 | Single-file portable EXE |
| 🔌 无需安装 | Zero installation |

---

## ⌨️ 操作指南 / Controls

| 按键 | Key | 功能 | Action |
|---|---|---|---|
| **A / D** | 左右移动 | Move Left / Right |
| **Space** | 射击 | Fire bullets |
| **鼠标点击** | 自动射击 | Auto-fire |
| **Q** | 投放炸弹（3 枚） | Drop bomb (3 available) |
| **P** | 暂停 / 继续 | Pause / Resume |
| **Esc** | 打开菜单 | Open menu |
| **R / F5** | 重新开始 | Restart game |

---

## 🚀 快速开始 / Getting Started

### 方式一：下载便携版 EXE（推荐）

1. 访问 [GitHub Releases 页面](https://github.com/02ws/Pixel-Pilot-WinUI3/releases)
2. 下载最新的 `Pixel-Pilot-v1.0.0-Portable.exe`
3. **双击即玩** ✅

### Method 1: Download Portable EXE (Recommended)

1. Visit the [GitHub Releases page](https://github.com/02ws/Pixel-Pilot-WinUI3/releases)
2. Download the latest `Pixel-Pilot-v1.0.0-Portable.exe`
3. **Double-click and play** ✅

---

### 方式二：从源码运行（开发者）

```bash
# 克隆仓库 / Clone the repository
git clone https://github.com/02ws/Pixel-Pilot-WinUI3.git
cd Pixel-Pilot-WinUI3

# 安装依赖 / Install dependencies
npm install

# 运行游戏 / Run the game
npm start
```

### Method 2: Run from Source (Developers)

Same commands as above.

---

## 🛠 项目构建 / Build from Source

```bash
# 生成单文件便携版 EXE / Build portable EXE
npm run build-portable

# 生成 NSIS 安装版 / Build NSIS installer
npm run build-nsis

# 输出位置 / Output: ./dist/
```

构建产物位于 `./dist/` 目录。

---

## 🌐 技术栈 / Tech Stack

| 分类 | Technology |
|---|---|
| **游戏渲染** | HTML5 Canvas 2D |
| **UI 设计** | WinUI 3 Fluent Design (CSS) |
| **逻辑语言** | JavaScript (ES6+) |
| **桌面打包** | Electron 30 + electron-builder |
| **目标平台** | Windows 10 / 11 (x64) |
| **构建工具** | npm |

---

## 📄 许可证 / License

[MIT License](LICENSE) — 你可以自由使用、修改、分发本项目源代码。

---

<div align="center">

✈️ **Happy Flying! 祝你好运！**

*Made with ❤️ and Windows Fluent Design*

</div>
