// Material config (ESM, no BABYLON namespace usage)
import { PBRMaterial, Texture, Color3, Engine } from '@babylonjs/core';
import * as BABYLON from '@babylonjs/core';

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

/* Generic PBR */
export async function createPBRMaterial(scene, name, tex = {}, props = {}, options = {}) {
  const mat = new PBRMaterial(name, scene);

  if (tex.albedo)  mat.albedoTexture  = loadTex(scene, tex.albedo,  { invertY: false });
  if (tex.normal)  mat.bumpTexture    = loadTex(scene, tex.normal,  { invertY: false });
  if (tex.opacity) mat.opacityTexture = loadTex(scene, tex.opacity, { invertY: false });

  mat.albedoColor = props.albedoColor ?? new Color3(1, 1, 1);
  mat.roughness   = props.roughness   ?? 0.8;
  mat.metallic    = props.metallic    ?? 0.0;

  if (options.transparent) {
    mat.needDepthPrePass = true;
  } else {
    mat.transparencyMode = PBRMaterial.PBRMATERIAL_OPAQUE;
    mat.backFaceCulling  = false;
    mat.forceDepthWrite  = true;
  }
  return mat;
}

/* Skin */
export async function createSkinMaterial(scene) {
  return createPBRMaterial(
    scene,
    'skinMaterial',
    {
      albedo: '/assets/textures/diffuseHeadTexture_1024.png',
      normal: '/assets/textures/NormalMapHeadTexture_1024.png',
    },
    { albedoColor: new Color3(1.0, 0.9, 0.8), roughness: 0.8, metallic: 0.0 },
    { transparent: false }
  );
}

/* Hair with smooth edges and no noise */
export async function createHairMaterial(scene) {
  const mat = new PBRMaterial('hairMaterial', scene);

  // Load textures with maximum quality settings
  const albedo = loadTex(scene, '/assets/textures/Hair_BaseColor3.png', { 
    invertY: false
  });
  const normal = loadTex(scene, '/assets/textures/Hair_Normal2.png', { 
    invertY: false
  });
  
  // Maximum anisotropic filtering for best quality
  albedo.anisotropicFilteringLevel = 16;
  normal.anisotropicFilteringLevel = 16;
  
  // Use trilinear filtering for smoothest texture sampling
  albedo.updateSamplingMode(Texture.TRILINEAR_SAMPLINGMODE);
  normal.updateSamplingMode(Texture.TRILINEAR_SAMPLINGMODE);
  
  mat.albedoTexture = albedo;
  // Remove bump/normal map to prevent chunky/separated strand appearance
  // mat.bumpTexture = null; // Disable bump for ultra-smooth hair
  
  // Golden blonde hair color - warm and vibrant
  mat.albedoColor = new Color3(0.95, 0.85, 0.70); // RGB(242, 217, 179) - warm golden blonde

  const opacity = loadTex(scene, '/assets/textures/Hair_Opacity3.png', { 
    invertY: false
  });
  opacity.anisotropicFilteringLevel = 16;
  opacity.updateSamplingMode(Texture.TRILINEAR_SAMPLINGMODE);
  mat.opacityTexture = opacity;

  // Use ALPHATEST for sharper hair edges with proper transparency
  mat.useAlphaFromAlbedoTexture = false;
  mat.transparencyMode = PBRMaterial.PBRMATERIAL_ALPHATEST;
  mat.alphaCutOff = 0.5; // Threshold for hair transparency

  // Hair card settings for proper transparency rendering
  mat.backFaceCulling = false;
  mat.twoSidedLighting = true;
  mat.forceDepthWrite = true; // Write depth for proper sorting
  mat.needDepthPrePass = false; // Disable for better performance
  mat.separateCullingPass = false;
  
  // Enable alpha blending for smooth transparency
  mat.needAlphaBlending = true;
  mat.alphaMode = Engine.ALPHA_COMBINE;
  
  // Disable bump completely to prevent chunky/separated strands
  mat.bumpScale = 0.0; // Zero bump for ultra-smooth, flowing hair
  
  // Transparency render priority for proper hair sorting
  mat.transparencyWeight = 1.0;
  
  // Ensure opacity texture is properly applied
  mat.opacityTexture.level = 1.0;

  // PBR response - optimized for ultra-smooth, noise-free hair
  mat.roughness = 0.9; // Higher roughness reduces specular noise
  mat.metallic  = 0.0; // Zero metallic for completely natural hair
  mat.specularIntensity = 0.8; // Reduced to minimize noise
  
  // Add subsurface scattering for natural depth (fixes stiffness)
  mat.subSurface.isTranslucencyEnabled = true;
  mat.subSurface.translucencyIntensity = 0.5;
  mat.subSurface.tintColor = new Color3(1.0, 0.90, 0.75); // Warm golden tint for natural subsurface glow
  
  // Increase emissive to smooth out noise and texture gaps
  mat.emissiveColor = new Color3(0.06, 0.055, 0.045);
  mat.emissiveIntensity = 0.2; // Stronger emissive to hide texture separation
  
  // Adjust reflectivity for golden blonde hair
  mat.reflectivityColor = new Color3(0.95, 0.85, 0.70); // Golden blonde reflection
  
  // Disable micro-surface features that cause chunkiness
  mat.clearCoat.isEnabled = false;
  
  // Additional smoothing properties
  mat.disableDepthWrite = false;
  mat.maxSimultaneousLights = 4;

  return mat;
}


/* Other example materials */
export async function createEyeMaterial(scene) {
  return createPBRMaterial(
    scene,
    'eyeMaterial',
    { albedo: '/assets/textures/diffuseEye_512.png' },
    { roughness: 0.1, metallic: 0.0 },
    { transparent: false }
  );
}

export async function createTeethMaterial(scene) {
  return createPBRMaterial(
    scene,
    'teethMaterial',
    {
      albedo: '/assets/textures/diffuseTeeth_512.png',
      normal: '/assets/textures/NormalTeeth_1024.png',
    },
    { roughness: 0.5, metallic: 0.0 },
    { transparent: false }
  );
}

export async function createTongueMaterial(scene) {
  return createPBRMaterial(
    scene,
    'tongueMaterial',
    { albedo: '/assets/textures/diffuseTongue_256.png' },
    { albedoColor: new Color3(0.9, 0.3, 0.3), roughness: 0.7, metallic: 0.0 },
    { transparent: false }
  );
}

export async function createClothMaterial(scene) {
  return createPBRMaterial(
    scene,
    'clothMaterial',
    {},
    { albedoColor: new Color3(1, 1, 1), roughness: 0.9, metallic: 0.0 },
    { transparent: false }
  );
}
