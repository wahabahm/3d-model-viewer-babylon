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
import { PhotoDome } from '@babylonjs/core/Helpers/photoDome';


window.BABYLON = BABYLON;
window.BJSINSPECTOR = INSPECTOR;

window.addEventListener('DOMContentLoaded', async () => {
  const canvas = document.getElementById('renderCanvas');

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
  
  scene.useLogarithmicDepth = true;

  const env = CubeTexture.CreateFromPrefilteredData('/assets/environment/studio_small_09_4k.env', scene);
  env.gammaSpace = false;
  env.level = 0.6;
  scene.environmentTexture = env;
  scene.environmentIntensity = 0.7;
  env.rotationY = BABYLON.Tools.ToRadians(30);
  
  const imgProc = scene.imageProcessingConfiguration;
  imgProc.exposure = 1.1;
  imgProc.contrast = 1.15;
  imgProc.toneMappingEnabled = true;
  imgProc.saturation = 1.05;
  imgProc.vignetteEnabled = false;
  imgProc.vignetteWeight = 1.0;

const skybox = scene.createDefaultSkybox(env, true, 1000, 0);
if (skybox?.material?.reflectionTexture) {
  skybox.material.reflectionTexture.rotationY = BABYLON.Tools.ToRadians(30);
}

const dome = new PhotoDome(
  'hdrBG',
    '/assets/environment/studio_small_09_4k.jpg',
    { size: 2, resolution: 24 },
  scene
);
dome.rotation.y = BABYLON.Tools.ToRadians(1);
dome.fovMultiplier = 0.9;
dome.mesh.isPickable = false;

  const camera = new ArcRotateCamera('camera', Math.PI/2, Math.PI/2.2, 1.0, Vector3.Zero(), scene);
  camera.attachControl(canvas, true);
  
  camera.inertia = 0.9;
  camera.angularSensibilityX = 2000;
  camera.angularSensibilityY = 2000;
  camera.wheelPrecision = 80;
  camera.panningSensibility = 50;
  
  camera.lowerRadiusLimit = 0.5;
  camera.upperRadiusLimit = 2.0;
  camera.minZ = 0.001;
  camera.maxZ = 10;
  
  camera.lowerBetaLimit = 0.3;
  camera.upperBetaLimit = Math.PI - 0.2;
  
  camera.wheelDeltaPercentage = 0.01;
  camera.pinchDeltaPercentage = 0.01;

  const pipeline = new BABYLON.DefaultRenderingPipeline("basicPipeline", true, scene, [camera]);
  try {
    pipeline.samples = 32;
  } catch (e) {
    pipeline.samples = 16;
  }
  pipeline.fxaaEnabled = true;
  pipeline.imageProcessingEnabled = true;
  
  scene.imageProcessingConfiguration.exposure = 1.15;
  
  scene.enableDepthBuffer = true;
  scene.autoClear = true;
  
  scene.gammaCorrection = true;
  
  scene.prePassEnabled = false;
  scene.autoClearDepthAndStencil = true;
  
  scene.transparencyAsAlpha = false;
  
  engine.setHardwareScalingLevel(1.0);

  const hemi = new HemisphericLight('hemi', new Vector3(0, 1, 0), scene);
  hemi.intensity = 0.7;
  hemi.diffuse = new Color3(1, 1, 1);
  hemi.specular = new Color3(0.8, 0.8, 0.8);
  
  const dirLight = new DirectionalLight('dir', new Vector3(-0.3, -0.8, 0.4), scene);
  dirLight.intensity = 0.8;
  dirLight.diffuse = new Color3(1, 1, 1);
  dirLight.specular = new Color3(0.9, 0.9, 0.9);

  const result = await SceneLoader.ImportMeshAsync(null, '/assets/models/', 'Character3.glb', scene);
  const root = result.meshes[0];
  root.position = Vector3.Zero();
  
  let character = root;
  if (root.getChildMeshes && root.getChildMeshes().length > 0) {
    const childMeshes = root.getChildMeshes();
    if (childMeshes.length === 1 && childMeshes[0].geometry) {
      character = childMeshes[0];
      console.log('Using child mesh for rotation:', character.name);
    }
  }
  console.log('Character loaded for rotation:', character.name, 'Position:', character.position);
  
  if (character.rotationQuaternion) {
    character.rotationQuaternion = null;
  }
  character.rotation.y = Math.PI;

  let gazeFollowEnabled = false;
  let defaultRotationY = Math.PI;
  
  let currentRotationY = Math.PI;
  let currentRotationX = 0;
  const rotationLerpSpeed = 0.15;

  for (const skel of scene.skeletons) {
    skel.enableBlending(0.05);
  }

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
      
      hairMeshes.push(m);
    }
    
    for (const mesh of hairMeshes) {
      mesh.renderingGroupId = 0;
      mesh.alwaysSelectAsActiveMesh = true;
      mesh.enablePointerMoveTrigger = false;
      
      if (mesh.material) {
        mesh.material.useAlphaFromAlbedoTexture = false;
        mesh.material.needAlphaBlending = true;
        mesh.material.forceDepthWrite = false;
        mesh.material.needDepthPrePass = true;
      }
    }
    
    console.log(`[hair] replaced: ${replaced}, sub-materials: ${subReplaced}`);
  });

  const keys = {};
  window.addEventListener('keydown', (e) => {
    keys[e.key.toLowerCase()] = true;
  });
  window.addEventListener('keyup', (e) => {
    keys[e.key.toLowerCase()] = false;
  });
  
  scene.registerBeforeRender(() => {
    const speed = 0.02;
    if (keys['w'] || keys['arrowup']) camera.alpha -= speed;
    if (keys['s'] || keys['arrowdown']) camera.alpha += speed;
    if (keys['a'] || keys['arrowleft']) camera.beta -= speed;
    if (keys['d'] || keys['arrowright']) camera.beta += speed;
    if (keys['q']) camera.radius += 0.1;
    if (keys['e']) camera.radius -= 0.1;
    
    if (keys['r']) {
      camera.alpha = Math.PI/2;
      camera.beta = Math.PI/2.2;
      camera.radius = 1.0;
    }

    if (character) {
      if (gazeFollowEnabled) {
        const cameraPos = camera.position;
        const characterPos = character.position;
        
        const direction = new Vector3(
          cameraPos.x - characterPos.x,
          cameraPos.y - characterPos.y,
          cameraPos.z - characterPos.z
        );
        
        const horizontalDirection = new Vector3(direction.x, 0, direction.z);
        let horizontalAngle = Math.atan2(horizontalDirection.x, horizontalDirection.z);
        
        // Fix: Character ka forward direction back side pe hai, so add 180 degrees (Math.PI)
        horizontalAngle += Math.PI;
        
        const maxGazeAngle = Math.PI / 6;
        const relativeAngle = horizontalAngle - defaultRotationY;
        let normalizedRelativeAngle = relativeAngle;
        if (normalizedRelativeAngle > Math.PI) normalizedRelativeAngle -= 2 * Math.PI;
        if (normalizedRelativeAngle < -Math.PI) normalizedRelativeAngle += 2 * Math.PI;
        const clampedRelativeAngle = Math.max(-maxGazeAngle, Math.min(maxGazeAngle, normalizedRelativeAngle));
        horizontalAngle = defaultRotationY + clampedRelativeAngle;
        
        const horizontalDistance = Math.sqrt(horizontalDirection.x * horizontalDirection.x + horizontalDirection.z * horizontalDirection.z);
        let verticalAngle = Math.atan2(direction.y, horizontalDistance);
        
        const maxTilt = Math.PI / 4;
        verticalAngle = Math.max(-maxTilt, Math.min(maxTilt, verticalAngle));
        
        currentRotationY = BABYLON.Scalar.Lerp(currentRotationY, horizontalAngle, rotationLerpSpeed);
        currentRotationX = BABYLON.Scalar.Lerp(currentRotationX, verticalAngle, rotationLerpSpeed);
        
        if (character.rotationQuaternion) {
          character.rotationQuaternion = null;
        }
        character.rotation.y = currentRotationY;
        character.rotation.x = currentRotationX;
      } else {
        currentRotationY = BABYLON.Scalar.Lerp(currentRotationY, defaultRotationY, rotationLerpSpeed);
        currentRotationX = BABYLON.Scalar.Lerp(currentRotationX, 0, rotationLerpSpeed);
        
        if (character.rotationQuaternion) {
          character.rotationQuaternion = null;
        }
        character.rotation.y = currentRotationY;
        character.rotation.x = currentRotationX;
      }
    }
  });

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
        if (character) {
          defaultRotationY = character.rotation.y;
        }
      }
    });
  }

  scene.debugLayer.show();

  engine.runRenderLoop(() => scene.render());
  window.addEventListener('resize', () => engine.resize());
});
