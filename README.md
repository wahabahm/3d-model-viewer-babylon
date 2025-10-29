# Babylon.js Character Scene Template

A professional 3D character visualization template built with Babylon.js, featuring high-quality rendering, interactive camera controls, and advanced hair material system.

## 🚀 Features

- **3D Character Rendering**: Load and display GLB character models with optimized rendering pipeline
- **Advanced Hair Material System**: Custom PBR material with realistic hair texture support, transparency, and subsurface scattering
- **Interactive Camera Controls**: 
  - Mouse orbit and pan
  - Keyboard controls (WASD/Arrow keys)
  - Mouse wheel zoom
  - Camera reset functionality
- **Gaze Follow System**: Toggle character head rotation to follow camera position with smooth interpolation
- **High-Quality Rendering**:
  - HDR environment lighting
  - Logarithmic depth buffer (prevents Z-fighting)
  - FXAA anti-aliasing
  - Maximum MSAA samples (32/16 fallback)
  - Advanced image processing
- **Multiple Character Support**: Template includes 4 character models (Character, Character1, Character2, Character3)
- **Hair Texture Variations**: Multiple hair texture sets for character customization
- **Babylon.js Inspector**: Built-in debugging tools for scene inspection

## 📋 Prerequisites

- Node.js (v16 or higher recommended)
- npm or yarn package manager
- Modern browser with WebGL 2.0 support (Chrome, Firefox, Edge, Safari)

## 🛠️ Installation

1. **Clone or download the repository**

2. **Install dependencies:**
   ```bash
   npm install
   ```

## 🎮 Usage

### Development Mode

Start the development server:
```bash
npm run dev
```

The application will automatically open in your browser at `http://localhost:3002`

### Build for Production

Build the project for production:
```bash
npm run build
```

The optimized files will be generated in the `dist` directory.

### Preview Production Build

Preview the production build locally:
```bash
npm run preview
```

## 🎯 Controls

### Camera Controls

- **Mouse Drag**: Orbit around the character
- **Mouse Wheel**: Zoom in/out
- **W / ↑**: Rotate camera up
- **S / ↓**: Rotate camera down
- **A / ←**: Rotate camera left
- **D / →**: Rotate camera right
- **Q**: Zoom in
- **E**: Zoom out
- **R**: Reset camera to default position

### Interactive Features

- **"Look at Camera" Button**: Toggle character head rotation to follow camera
  - Click to enable/disable gaze follow
  - Character smoothly rotates head to look at camera position
  - Limited to ±30° horizontal and ±45° vertical for realistic movement

## 📁 Project Structure

```
sceneTemplate/
├── public/
│   └── assets/
│       ├── environment/       # HDR environment maps
│       ├── models/            # GLB character models
│       └── textures/          # Hair texture sets
├── src/
│   ├── mainScene.js          # Main scene setup and logic
│   ├── materialConfig.js     # Material configuration (hair materials)
│   └── style.css             # Global styles
├── dist/                     # Build output directory
├── index.html                # Entry HTML file
├── package.json              # Project dependencies and scripts
├── vite.config.js           # Vite configuration
└── README.md                # This file
```

## 🔧 Configuration

### Changing Character Model

Edit `src/mainScene.js` line 216:
```javascript
const result = await SceneLoader.ImportMeshAsync(null, '/assets/models/', 'Character3.glb', scene);
```
Replace `'Character3.glb'` with your desired character model:
- `'Character.glb'`
- `'Character1.glb'`
- `'Character2.glb'`
- `'Character3.glb'`

### Changing Hair Textures

Edit `src/materialConfig.js` to modify hair texture indices:
```javascript
const albedo = loadTex(scene, '/assets/textures/Hair_BaseColor3.png', { 
  invertY: false
});
```

Available texture sets:
- `Hair_BaseColor.png` / `Hair_Opacity.png`
- `Hair_BaseColor1.png` / `Hair_Opacity1.png`
- `Hair_BaseColor2.png` / `Hair_Opacity2.png`
- `Hair_BaseColor3.png` / `Hair_Opacity3.png`

### Server Port

Change the development server port in `vite.config.js`:
```javascript
port: 3002  // Change to your desired port
```

## 🎨 Customization

### Hair Material Properties

Modify hair appearance in `src/materialConfig.js`:

- **Hair Color**: Change `albedoColor` RGB values (line 40)
- **Roughness**: Adjust `roughness` value (0.0 - 1.0)
- **Subsurface Scattering**: Modify `translucencyIntensity` for hair depth
- **Emissive Intensity**: Adjust glow effect

### Camera Settings

Adjust camera behavior in `src/mainScene.js`:

- **Camera Distance**: Modify `camera.radius` initial value
- **Rotation Limits**: Change `lowerRadiusLimit` and `upperRadiusLimit`
- **Smooth Rotation Speed**: Adjust `rotationLerpSpeed` (0.15 default)

## 🛠️ Technologies Used

- **[Babylon.js 8.8.5](https://www.babylonjs.com/)** - 3D engine and rendering
- **[Vite 6.1.0](https://vitejs.dev/)** - Build tool and dev server
- **ES6 Modules** - Modern JavaScript module system

### Dependencies

- `@babylonjs/core` - Core Babylon.js engine
- `@babylonjs/loaders` - GLB/GLTF model loading
- `@babylonjs/inspector` - Development debugging tools
- `@babylonjs/gui` - UI components

## 🐛 Troubleshooting

### WebGL Not Supported

If you see a "WebGL Not Supported" error:
- Update your graphics drivers
- Enable hardware acceleration in browser settings
- Try a different browser (Chrome, Firefox, Edge)
- Update your browser to the latest version

### Character Not Loading

- Verify the character model file exists in `public/assets/models/`
- Check browser console for loading errors
- Ensure the file path matches the filename in `mainScene.js`

### Performance Issues

- Reduce MSAA samples in `mainScene.js` (change from 32 to 16 or 8)
- Lower environment map resolution
- Disable Babylon.js Inspector in production (`scene.debugLayer.show()`)

## 📝 Browser Compatibility

- Chrome 90+
- Firefox 88+
- Edge 90+
- Safari 14+

## 🔒 License

This project is private and proprietary.

## 👤 Author

Scene Template v0.0.1

---

**Note**: This template is optimized for high-quality character visualization. Ensure your system meets the requirements for smooth 60 FPS rendering.

