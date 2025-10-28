// characterImporter.js - Simple character import utility
import { SceneLoader, Vector3, MultiMaterial } from '@babylonjs/core';
import { createHairMaterial } from './materialConfig.js';

/**
 * Simple character importer with better control over assets
 */
export class CharacterImporter {
  constructor(scene) {
    this.scene = scene;
    this.loadedCharacters = new Map();
  }

  /**
   * Load a character model
   * @param {string} characterName - Name of the character file (without .glb)
   * @param {Object} options - Loading options
   * @returns {Promise<Object>} Character data
   */
  async loadCharacter(characterName, options = {}) {
    const {
      position = Vector3.Zero(),
      applyHairMaterial = true,
      hairTextureIndex = 3 // Default to Hair_BaseColor3.png
    } = options;

    try {
      console.log(`Loading character: ${characterName}`);
      
      // Load the GLB file
      const result = await SceneLoader.ImportMeshAsync(
        null, 
        '/assets/models/', 
        `${characterName}.glb`, 
        this.scene
      );

      const root = result.meshes[0];
      root.position = position;

      // Enable blending for rigged characters
      for (const skeleton of this.scene.skeletons) {
        skeleton.enableBlending(0.05);
      }

      const characterData = {
        name: characterName,
        root: root,
        meshes: result.meshes,
        skeletons: this.scene.skeletons.filter(s => s.name.includes(characterName)),
        animations: result.animationGroups || []
      };

      // Apply hair material if requested
      if (applyHairMaterial) {
        await this.applyHairMaterial(characterData, hairTextureIndex);
      }

      // Store character data
      this.loadedCharacters.set(characterName, characterData);

      console.log(`Character ${characterName} loaded successfully`);
      return characterData;

    } catch (error) {
      console.error(`Failed to load character ${characterName}:`, error);
      throw error;
    }
  }

  /**
   * Apply hair material to character
   * @param {Object} characterData - Character data
   * @param {number} textureIndex - Hair texture index (1, 2, or 3)
   */
  async applyHairMaterial(characterData, textureIndex = 3) {
    const hairMat = await createHairMaterial(this.scene);

    let replaced = 0, subReplaced = 0;
    const hairMeshes = [];
    
    for (const mesh of characterData.meshes) {
      if (!mesh.material) continue;

      const isHairByName = /hair|card|strand/i.test(mesh.name);
      const isHairByMat = /hair/i.test(mesh.material?.name || '');
      
      if (!(isHairByName || isHairByMat)) continue;

      if (mesh.material instanceof MultiMaterial) {
        const multiMat = mesh.material;
        for (let i = 0; i < multiMat.subMaterials.length; i++) {
          const subMat = multiMat.subMaterials[i];
          const subMatName = (subMat?.name || subMat?.id || '').toLowerCase();
          
          if (subMatName.includes('hair') || subMatName.includes('card') || subMatName.includes('strand')) {
            multiMat.subMaterials[i] = hairMat;
            subReplaced++;
          }
        }
      } else {
        mesh.material = hairMat;
        replaced++;
      }
      
      // Store hair meshes for configuration
      hairMeshes.push(mesh);
    }
    
    // Configure hair meshes for smooth rendering and proper transparency
    for (const mesh of hairMeshes) {
      // Keep in default rendering group
      mesh.renderingGroupId = 0;
      
      // Disable pointer events for performance
      mesh.enablePointerMoveTrigger = false;
      
      // Optimize for proper transparency
      if (mesh.material) {
        mesh.material.useAlphaFromAlbedoTexture = false;
        mesh.material.needAlphaBlending = true;
        mesh.material.forceDepthWrite = false;
        mesh.material.needDepthPrePass = true;
      }
    }

    console.log(`Applied hair material: ${replaced} meshes, ${subReplaced} sub-materials`);
  }

  /**
   * Get a loaded character
   * @param {string} characterName - Name of the character
   * @returns {Object|null} Character data or null
   */
  getCharacter(characterName) {
    return this.loadedCharacters.get(characterName) || null;
  }

  /**
   * Remove a character from the scene
   * @param {string} characterName - Name of the character to remove
   */
  removeCharacter(characterName) {
    const character = this.loadedCharacters.get(characterName);
    if (character) {
      // Dispose of meshes
      for (const mesh of character.meshes) {
        mesh.dispose();
      }
      
      // Dispose of skeletons
      for (const skeleton of character.skeletons) {
        skeleton.dispose();
      }
      
      // Remove from loaded characters
      this.loadedCharacters.delete(characterName);
      
      console.log(`Character ${characterName} removed from scene`);
    }
  }

  /**
   * Get all loaded characters
   * @returns {Map} Map of loaded characters
   */
  getAllCharacters() {
    return this.loadedCharacters;
  }
}

/**
 * Utility function to quickly load a character
 * @param {Scene} scene - Babylon.js scene
 * @param {string} characterName - Name of the character
 * @param {Object} options - Loading options
 * @returns {Promise<Object>} Character data
 */
export async function loadCharacter(scene, characterName, options = {}) {
  const importer = new CharacterImporter(scene);
  return await importer.loadCharacter(characterName, options);
}
