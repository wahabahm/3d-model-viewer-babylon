// mainScene.js 
import * as BABYLON from '@babylonjs/core';
import {
  Engine, Scene, Color4, Color3, ArcRotateCamera, Vector3, Vector2,
  HemisphericLight, DirectionalLight, SceneLoader, MultiMaterial, VertexBuffer,
  CubeTexture
} from '@babylonjs/core';
import { FxaaPostProcess } from '@babylonjs/core/PostProcesses/fxaaPostProcess';
import { SharpenPostProcess } from '@babylonjs/core/PostProcesses/sharpenPostProcess';
import { BlurPostProcess } from '@babylonjs/core/PostProcesses/blurPostProcess';
import '@babylonjs/loaders';
import * as INSPECTOR from '@babylonjs/inspector';
import './style.css';
import { createHairMaterial } from './materialConfig.js';
import { CharacterImporter } from './characterImporter.js';
import { PhotoDome } from '@babylonjs/core/Helpers/photoDome';


window.BABYLON = BABYLON;
window.BJSINSPECTOR = INSPECTOR;

window.addEventListener('DOMContentLoaded', async () => {
  const canvas = document.getElementById('renderCanvas');

  // Check WebGL support before creating engine
  if (!BABYLON.Engine.isSupported()) {
    const errorDiv = document.createElement('div');
    errorDiv.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: #ff4444;
      color: white;
      padding: 20px;
      border-radius: 8px;
      font-family: Arial, sans-serif;
      text-align: center;
      z-index: 1000;
      max-width: 400px;
    `;
    errorDiv.innerHTML = `
      <h3>WebGL Not Supported</h3>
      <p>Your browser or graphics drivers don't support WebGL, which is required for this 3D application.</p>
      <p><strong>Solutions:</strong></p>
      <ul style="text-align: left; margin: 10px 0;">
        <li>Update your graphics drivers</li>
        <li>Enable hardware acceleration in your browser</li>
        <li>Try a different browser (Chrome, Firefox, Edge)</li>
        <li>Update your browser to the latest version</li>
      </ul>
    `;
    document.body.appendChild(errorDiv);
    return;
  }

  // Engine + Scene
  let engine;
  try {
    engine = new Engine(canvas, true, {
      antialias: true,
      stencil: true,
      preserveDrawingBuffer: true,
      powerPreference: "high-performance",
      failIfMajorPerformanceCaveat: false,
      xrCompatible: false,
      audioEngine: false
    });
    
    engine.getCaps().antialias = true;
    engine.getCaps().maxTextureSize = Math.min(engine.getCaps().maxTextureSize, 4096);
    // Removed hardware scaling to improve depth precision and reduce flickering
    // engine.setHardwareScalingLevel(0.5);
  } catch (error) {
    console.error('Failed to create Babylon.js engine:', error);
    const errorDiv = document.createElement('div');
    errorDiv.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: #ff4444;
      color: white;
      padding: 20px;
      border-radius: 8px;
      font-family: Arial, sans-serif;
      text-align: center;
      z-index: 1000;
      max-width: 400px;
    `;
    errorDiv.innerHTML = `
      <h3>3D Engine Failed to Initialize</h3>
      <p>Failed to create the 3D engine. This might be due to:</p>
      <ul style="text-align: left; margin: 10px 0;">
        <li>WebGL context creation failed</li>
        <li>Graphics drivers are outdated</li>
        <li>Hardware acceleration is disabled</li>
        <li>Browser security restrictions</li>
      </ul>
      <p><strong>Error:</strong> ${error.message}</p>
    `;
    document.body.appendChild(errorDiv);
    return;
  }

  const scene  = new Scene(engine);
  scene.clearColor = new Color4(0.5, 0.5, 0.5, 1);
  scene.autoClear = true;
  scene.autoClearDepthAndStencil = true;
  scene.useRightHandedSystem = false;
  
  // Enable logarithmic depth to fix Z-fighting and flickering on hair
  scene.useLogarithmicDepth = true;

  // Environment setup
  const env = CubeTexture.CreateFromPrefilteredData('/assets/environment/studio_small_09_4k.env', scene);
  env.gammaSpace = false;
  env.level = 0.6;
  scene.environmentTexture = env;
  scene.environmentIntensity = 0.7;
  env.rotationY = BABYLON.Tools.ToRadians(30);
  
  // Advanced image processing for noise reduction and smoother rendering
  const imgProc = scene.imageProcessingConfiguration;
  imgProc.exposure = 1.1;
  imgProc.contrast = 1.15; // Slightly reduced for smoother hair
  imgProc.toneMappingEnabled = true;
  imgProc.saturation = 1.05;
  imgProc.vignetteEnabled = false; // Disable vignette for cleaner look
  imgProc.vignetteWeight = 1.0;

  // Skybox
const skybox = scene.createDefaultSkybox(env, true, 1000, 0);
if (skybox?.material?.reflectionTexture) {
  skybox.material.reflectionTexture.rotationY = BABYLON.Tools.ToRadians(30);
}

  // PhotoDome background
const dome = new PhotoDome(
  'hdrBG',
    '/assets/environment/studio_small_09_4k.jpg',
    { size: 2, resolution: 24 },
  scene
);
dome.rotation.y = BABYLON.Tools.ToRadians(1);
dome.fovMultiplier = 0.9;
dome.mesh.isPickable = false;

  // Camera
  const camera = new ArcRotateCamera('camera', Math.PI/2, Math.PI/2.2, 1.0, Vector3.Zero(), scene);
  camera.attachControl(canvas, true);
  
  camera.inertia = 0.9;
  camera.angularSensibilityX = 2000;
  camera.angularSensibilityY = 2000;
  camera.wheelPrecision = 80;
  camera.panningSensibility = 50;
  
  camera.lowerRadiusLimit = 0.5;
  camera.upperRadiusLimit = 2.0;
  // Improved depth precision for hair cards to reduce flickering
  // Tighter near/far range improves depth buffer precision
  camera.minZ = 0.001;
  camera.maxZ = 10;
  
  camera.lowerBetaLimit = 0.3;
  camera.upperBetaLimit = Math.PI - 0.2;
  
  camera.wheelDeltaPercentage = 0.01;
  camera.pinchDeltaPercentage = 0.01;

  // Basic rendering pipeline with maximum anti-aliasing for smooth hair
  const pipeline = new BABYLON.DefaultRenderingPipeline("basicPipeline", true, scene, [camera]);
  // Maximum MSAA to eliminate noise on hair edges (increased for maximum quality)
  try {
    pipeline.samples = 32; // Try maximum samples for smoothest edges
  } catch (e) {
    pipeline.samples = 16; // Fallback to 16 if 32 not supported
  }
  pipeline.fxaaEnabled = true;
  pipeline.imageProcessingEnabled = true;
  
  // Adjust exposure for smoother hair appearance
  scene.imageProcessingConfiguration.exposure = 1.15;
  
  // Improve depth precision and transparency rendering
  scene.enableDepthBuffer = true;
  scene.autoClear = true;
  
  // Gamma correction for better rendering quality
  scene.gammaCorrection = true;
  
  // Settings for proper transparency rendering
  scene.prePassEnabled = false; // Disable pre-pass for hair transparency
  scene.autoClearDepthAndStencil = true;
  
  // Alpha mode for proper transparency sorting
  scene.transparencyAsAlpha = false;
  
  // Force anti-aliasing for smooth edges (fixes jagged hair problem)
  engine.setHardwareScalingLevel(1.0); // Full resolution for maximum quality
  
  // FXAA is enabled above with pipeline.fxaaEnabled = true

  // Basic lighting setup with noise reduction
  const hemi = new HemisphericLight('hemi', new Vector3(0, 1, 0), scene);
  hemi.intensity = 0.7;
  hemi.diffuse = new Color3(1, 1, 1);
  hemi.specular = new Color3(0.8, 0.8, 0.8);
  
  const dirLight = new DirectionalLight('dir', new Vector3(-0.3, -0.8, 0.4), scene);
  dirLight.intensity = 0.8;
  dirLight.diffuse = new Color3(1, 1, 1);
  dirLight.specular = new Color3(0.9, 0.9, 0.9);

  // Load GLB
  const result = await SceneLoader.ImportMeshAsync(null, '/assets/models/', 'Character3.glb', scene);
  const root = result.meshes[0];
  root.position = Vector3.Zero();
  
  // Store character reference for rotation logic
  // Try to find the main visual mesh (often the root or its first child)
  let character = root;
  // If root has children, check if any child is a better candidate
  if (root.getChildMeshes && root.getChildMeshes().length > 0) {
    // Check if root itself is a transform node and child is the visual mesh
    const childMeshes = root.getChildMeshes();
    if (childMeshes.length === 1 && childMeshes[0].geometry) {
      character = childMeshes[0];
      console.log('Using child mesh for rotation:', character.name);
    }
  }
  console.log('Character loaded for rotation:', character.name, 'Position:', character.position);
  
  // Set initial rotation to front (not back) when character loads
  // Since character's forward direction is back side, we add 180 degrees (Math.PI)
  if (character.rotationQuaternion) {
    character.rotationQuaternion = null; // Force Euler mode
  }
  character.rotation.y = Math.PI; // Face front initially
  
  // Gaze control state - only turn toward camera when button is pressed
  let gazeFollowEnabled = false;
  // Set default rotation to Math.PI so character loads facing front (not back)
  let defaultRotationY = Math.PI; // Store default rotation when gaze is disabled
  
  // Smooth interpolation state for head rotation
  let currentRotationY = Math.PI; // Current smooth rotation Y
  let currentRotationX = 0; // Current smooth rotation X
  const rotationLerpSpeed = 0.15; // Smooth transition speed (0.1 = slower, 0.3 = faster)

  // If rigged: blend between animation keys to avoid micro-jitter
  for (const skel of scene.skeletons) {
    skel.enableBlending(0.05);
  }

  // Apply hair material and configure hair meshes to reduce flickering
  scene.executeWhenReady(async () => {
    const hairMat = await createHairMaterial(scene);

    let replaced = 0, subReplaced = 0;
    const hairMeshes = [];
    
    for (const m of result.meshes) {
      if (!m.material) continue;

      const isHairByName = /hair|card|strand/i.test(m.name);
      const isHairByMat  = /hair/i.test(m.material?.name || '');
      if (!(isHairByName || isHairByMat)) continue;

      if (m.material instanceof MultiMaterial) {
        const mm = m.material;
        for (let i = 0; i < mm.subMaterials.length; i++) {
          const sm = mm.subMaterials[i];
          const n  = (sm?.name || sm?.id || '').toLowerCase();
          if (n.includes('hair') || n.includes('card') || n.includes('strand')) {
            mm.subMaterials[i] = hairMat;
            subReplaced++;
          }
        }
      } else {
        m.material = hairMat;
        replaced++;
      }
      
      // Store hair meshes for configuration
      hairMeshes.push(m);
    }
    
    // Configure hair meshes for flicker-free rendering
    for (const mesh of hairMeshes) {
      // Keep in default rendering group
      mesh.renderingGroupId = 0;
      
      // Mark as always active to prevent flickering during camera movement
      mesh.alwaysSelectAsActiveMesh = true;
      
      // Disable pointer events for performance
      mesh.enablePointerMoveTrigger = false;
      
      // Optimize for smooth hair edges and proper transparency
      if (mesh.material) {
        // Ensure proper alpha handling for transparency
        mesh.material.useAlphaFromAlbedoTexture = false;
        mesh.material.needAlphaBlending = true;
        mesh.material.forceDepthWrite = false;
        mesh.material.needDepthPrePass = true;
      }
    }
    
    console.log(`[hair] replaced: ${replaced}, sub-materials: ${subReplaced}`);
  });

  // Keyboard controls for camera
  const keys = {};
  window.addEventListener('keydown', (e) => {
    keys[e.key.toLowerCase()] = true;
  });
  window.addEventListener('keyup', (e) => {
    keys[e.key.toLowerCase()] = false;
  });
  
  // Camera movement with keyboard
  scene.registerBeforeRender(() => {
    const speed = 0.02;
    if (keys['w'] || keys['arrowup']) camera.alpha -= speed;
    if (keys['s'] || keys['arrowdown']) camera.alpha += speed;
    if (keys['a'] || keys['arrowleft']) camera.beta -= speed;
    if (keys['d'] || keys['arrowright']) camera.beta += speed;
    if (keys['q']) camera.radius += 0.1;
    if (keys['e']) camera.radius -= 0.1;
    
    // Reset camera position
    if (keys['r']) {
      camera.alpha = Math.PI/2;
      camera.beta = Math.PI/2.2;
      camera.radius = 1.0;
    }

    // Character rotation based on camera position - make character look at camera
    // Only when gaze follow is enabled via button
    if (character) {
      if (gazeFollowEnabled) {
        // Calculate direction vector from character to camera (3D direction)
        const cameraPos = camera.position;
        const characterPos = character.position;
        
        // Full 3D direction vector (not just horizontal)
        const direction = new Vector3(
          cameraPos.x - characterPos.x,
          cameraPos.y - characterPos.y, // Include vertical difference for head tilt
          cameraPos.z - characterPos.z
        );
        
        // Horizontal rotation (Y-axis) - left/right
        const horizontalDirection = new Vector3(direction.x, 0, direction.z);
        let horizontalAngle = Math.atan2(horizontalDirection.x, horizontalDirection.z);
        
        // Fix: Character ka forward direction back side pe hai, so add 180 degrees (Math.PI)
        horizontalAngle += Math.PI;
        
        // Limit horizontal rotation to 30 degrees in each direction from default position
        const maxGazeAngle = Math.PI / 6; // 30 degrees in radians
        const relativeAngle = horizontalAngle - defaultRotationY;
        // Normalize relative angle to -PI to PI range for proper clamping
        let normalizedRelativeAngle = relativeAngle;
        if (normalizedRelativeAngle > Math.PI) normalizedRelativeAngle -= 2 * Math.PI;
        if (normalizedRelativeAngle < -Math.PI) normalizedRelativeAngle += 2 * Math.PI;
        // Clamp to ±30 degrees
        const clampedRelativeAngle = Math.max(-maxGazeAngle, Math.min(maxGazeAngle, normalizedRelativeAngle));
        // Apply clamped angle from default position
        horizontalAngle = defaultRotationY + clampedRelativeAngle;
        
        // Vertical rotation (X-axis) - up/down head tilt
        // Calculate distance in horizontal plane
        const horizontalDistance = Math.sqrt(horizontalDirection.x * horizontalDirection.x + horizontalDirection.z * horizontalDirection.z);
        // Calculate vertical angle (how much to tilt head up/down)
        let verticalAngle = Math.atan2(direction.y, horizontalDistance);
        
        // Limit vertical rotation to realistic head movement (max +/- 45 degrees)
        const maxTilt = Math.PI / 4; // 45 degrees
        verticalAngle = Math.max(-maxTilt, Math.min(maxTilt, verticalAngle));
        
        // Smooth interpolation: gradually transition to target rotation
        // Use lerp for smooth head movement instead of instant snap
        currentRotationY = BABYLON.Scalar.Lerp(currentRotationY, horizontalAngle, rotationLerpSpeed);
        currentRotationX = BABYLON.Scalar.Lerp(currentRotationX, verticalAngle, rotationLerpSpeed);
        
        // Apply smooth rotation - character looks toward camera (both horizontal and vertical)
        if (character.rotationQuaternion) {
          character.rotationQuaternion = null; // Force Euler rotation mode
        }
        character.rotation.y = currentRotationY; // Horizontal (left/right) - smooth
        character.rotation.x = currentRotationX;   // Vertical (up/down head tilt) - smooth
      } else {
        // When gaze follow is disabled, smoothly return to default rotation (front facing)
        // Smooth interpolation back to default position
        currentRotationY = BABYLON.Scalar.Lerp(currentRotationY, defaultRotationY, rotationLerpSpeed);
        currentRotationX = BABYLON.Scalar.Lerp(currentRotationX, 0, rotationLerpSpeed);
        
        // Apply smooth rotation transition back to default
        if (character.rotationQuaternion) {
          character.rotationQuaternion = null;
        }
        character.rotation.y = currentRotationY; // Smooth return to front
        character.rotation.x = currentRotationX; // Smooth head tilt reset
      }
    }
  });

  // Gaze button control
  const gazeButton = document.getElementById('gazeButton');
  if (gazeButton) {
    gazeButton.addEventListener('click', () => {
      gazeFollowEnabled = !gazeFollowEnabled;
      
      if (gazeFollowEnabled) {
        gazeButton.textContent = 'Free Look';
        gazeButton.classList.add('active');
      } else {
        gazeButton.textContent = 'Look at Camera';
        gazeButton.classList.remove('active');
        // Save current rotation as default when disabling
        if (character) {
          defaultRotationY = character.rotation.y;
        }
      }
    });
  }

  // Inspector
  scene.debugLayer.show();

  // Render
  engine.runRenderLoop(() => scene.render());
  window.addEventListener('resize', () => engine.resize());
});