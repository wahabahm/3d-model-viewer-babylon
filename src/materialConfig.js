// Material config (ESM, no BABYLON namespace usage)
import { PBRMaterial, Texture, Color3, Engine } from '@babylonjs/core';

/** Load a texture with proper glTF-friendly defaults. */
function loadTex(scene, url, opts = {}) {
  const { noMipmap = false, invertY = false, clamp = true, samplingMode } = opts;
  const tex = new Texture(
    url,
    scene,
    noMipmap,
    invertY,
    samplingMode ?? Texture.TRILINEAR_SAMPLINGMODE
  );
  if (clamp) {
    tex.wrapU = Texture.CLAMP_ADDRESSMODE;
    tex.wrapV = Texture.CLAMP_ADDRESSMODE;
  }
  return tex;
}

/* Hair with smooth edges and no noise */
export async function createHairMaterial(scene) {
  const mat = new PBRMaterial('hairMaterial', scene);

  const albedo = loadTex(scene, '/assets/textures/Hair_BaseColor3.png', { 
    invertY: false
  });
  const normal = loadTex(scene, '/assets/textures/Hair_Normal2.png', { 
    invertY: false
  });
  
  albedo.anisotropicFilteringLevel = 16;
  normal.anisotropicFilteringLevel = 16;
  
  albedo.updateSamplingMode(Texture.TRILINEAR_SAMPLINGMODE);
  normal.updateSamplingMode(Texture.TRILINEAR_SAMPLINGMODE);
  
  mat.albedoTexture = albedo;
  
  mat.albedoColor = new Color3(0.95, 0.85, 0.70);

  const opacity = loadTex(scene, '/assets/textures/Hair_Opacity3.png', { 
    invertY: false
  });
  opacity.anisotropicFilteringLevel = 16;
  opacity.updateSamplingMode(Texture.TRILINEAR_SAMPLINGMODE);
  mat.opacityTexture = opacity;

  mat.useAlphaFromAlbedoTexture = false;
  mat.transparencyMode = PBRMaterial.PBRMATERIAL_ALPHATEST;
  mat.alphaCutOff = 0.5;

  mat.backFaceCulling = false;
  mat.twoSidedLighting = true;
  mat.forceDepthWrite = true;
  mat.needDepthPrePass = false;
  mat.separateCullingPass = false;
  
  mat.needAlphaBlending = true;
  mat.alphaMode = Engine.ALPHA_COMBINE;
  
  mat.bumpScale = 0.0;
  
  mat.transparencyWeight = 1.0;
  
  mat.opacityTexture.level = 1.0;

  mat.roughness = 0.9;
  mat.metallic  = 0.0;
  mat.specularIntensity = 0.8;
  
  mat.subSurface.isTranslucencyEnabled = true;
  mat.subSurface.translucencyIntensity = 0.5;
  mat.subSurface.tintColor = new Color3(1.0, 0.90, 0.75);
  
  mat.emissiveColor = new Color3(0.06, 0.055, 0.045);
  mat.emissiveIntensity = 0.2;
  
  mat.reflectivityColor = new Color3(0.95, 0.85, 0.70);
  
  mat.clearCoat.isEnabled = false;
  
  mat.disableDepthWrite = false;
  mat.maxSimultaneousLights = 4;

  return mat;
}
