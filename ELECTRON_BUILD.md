# Lab Harmony - Desktop App (EXE) Build Guide

## Prerequisites

1. **Node.js** (v18 or higher) - Download from https://nodejs.org/
2. **npm** (comes with Node.js)
3. **Windows** (for building Windows EXE) or **macOS/Linux** (for other platforms)

## Quick Start

### 1. Install Dependencies

```bash
cd lab-harmony-00
npm install
```

### 2. Development Mode

Run the app in development mode with hot reload:

```bash
# Start Vite dev server
npm run dev

# In another terminal, start Electron
npm run electron:preview
```

### 3. Build for Production

Build the desktop application:

```bash
# Build the React app and create EXE installer
npm run electron:build
```

## Build Output

After running `npm run electron:build`, you'll find:

- **Windows**: `release/` folder containing:
  - `Lab Harmony Setup 1.0.0.exe` - Windows installer
  - `win-unpacked/` - Unpacked application files

## Configuration Files

### package.json Build Settings

```json
{
  "build": {
    "appId": "com.labharmony.app",
    "productName": "Lab Harmony",
    "directories": {
      "output": "release"
    },
    "files": [
      "dist/**/*",
      "electron/**/*"
    ],
    "win": {
      "target": [
        {
          "target": "nsis",
          "arch": ["x64", "ia32"]
        }
      ],
      "icon": "public/icon.ico"
    },
    "nsis": {
      "oneClick": false,
      "allowToChangeInstallationDirectory": true,
      "createDesktopShortcut": true,
      "createStartMenuShortcut": true
    }
  }
}
```

## Step-by-Step Build Process

### Step 1: Prepare Application Icon

Create an icon for your application:
- **Windows**: `public/icon.ico` (256x256 pixels recommended)
- **macOS**: `public/icon.icns`
- **Linux**: `public/icon.png` (512x512 pixels)

You can use online tools like:
- https://icoconvert.com/
- https://www.favicon-generator.org/

### Step 2: Update Version and Metadata

Edit `package.json`:

```json
{
  "name": "lab-harmony",
  "version": "2.0.0",
  "description": "Lab Harmony - Laboratory Management System",
  "author": "Dr. Yousif Badreldin Yousif"
}
```

### Step 3: Build the Application

```bash
# Clean previous builds
rm -rf dist release

# Build React app
npm run build

# Build Electron app
npm run electron:build
```

### Step 4: Test the Installer

1. Navigate to `release/` folder
2. Run `Lab Harmony Setup 1.0.0.exe`
3. Install and test the application

## Environment Variables

Create a `.env` file for production builds:

```env
VITE_APP_TITLE=Lab Harmony
VITE_APP_VERSION=2.0.0
NODE_ENV=production
```

## Code Signing (Optional but Recommended)

For Windows, you can sign your application with a code signing certificate:

1. Purchase a code signing certificate from a trusted CA
2. Configure electron-builder:

```json
{
  "build": {
    "win": {
      "certificateFile": "path/to/certificate.pfx",
      "certificatePassword": "your-password",
      "signingHashAlgorithms": ["sha256"],
      "sign": null
    }
  }
}
```

## Auto-Update Configuration

To enable automatic updates:

1. Install electron-updater:

```bash
npm install electron-updater
```

2. Update electron/main.js:

```javascript
const { autoUpdater } = require('electron-updater');

app.whenReady().then(() => {
  createWindow();
  autoUpdater.checkForUpdatesAndNotify();
});
```

3. Publish configuration in package.json:

```json
{
  "build": {
    "publish": {
      "provider": "github",
      "owner": "yossef707",
      "repo": "lab-harmony-00"
    }
  }
}
```

## Troubleshooting

### Build Fails

1. Clear npm cache: `npm cache clean --force`
2. Delete node_modules and reinstall: `rm -rf node_modules && npm install`
3. Check Node.js version: `node --version` (should be v18+)

### White Screen on Launch

1. Check if `dist/index.html` exists
2. Verify paths in `vite.config.ts`:
```typescript
export default defineConfig({
  base: './',
  // ...
});
```

### Electron Dev Tools

Press `Ctrl+Shift+I` or `F12` to open Developer Tools in development mode.

## Distribution

### Windows

- **NSIS Installer**: Standard Windows installer with wizard
- **Portable**: Standalone EXE (no installation required)
- **AppX**: For Microsoft Store

### macOS

- **DMG**: Standard macOS disk image
- **MAS**: Mac App Store package

### Linux

- **AppImage**: Universal Linux package
- **DEB**: Debian/Ubuntu package
- **RPM**: Red Hat/Fedora package

## Build Commands Summary

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite development server |
| `npm run build` | Build React app for production |
| `npm run electron:preview` | Run Electron with current build |
| `npm run electron:dev` | Build and run Electron in dev mode |
| `npm run electron:build` | Create distributable installer |

## Support

For issues and support:
- **WhatsApp**: 0112344033
- **Email**: yossef707@gmail.com
- **GitHub**: https://github.com/yossef707/lab-harmony-00