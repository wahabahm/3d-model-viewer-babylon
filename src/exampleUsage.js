// exampleUsage.js - Examples of how to use the improved character import system

import { CharacterImporter, loadCharacter } from './characterImporter.js';

/**
 * Example 1: Load a single character with default settings
 */
export async function loadSingleCharacter(scene) {
  const character = await loadCharacter(scene, 'Character3', {
    position: new BABYLON.Vector3(0, 0, 0),
    applyHairMaterial: true,
    hairTextureIndex: 3
  });
  
  console.log('Character loaded:', character.name);
  return character;
}

/**
 * Example 2: Load multiple characters with different settings
 */
export async function loadMultipleCharacters(scene) {
  const importer = new CharacterImporter(scene);
  
  // Load Character with hair texture 1
  const char1 = await importer.loadCharacter('Character', {
    position: new BABYLON.Vector3(-2, 0, 0),
    applyHairMaterial: true,
    hairTextureIndex: 1
  });
  
  // Load Character1 with hair texture 2
  const char2 = await importer.loadCharacter('Character1', {
    position: new BABYLON.Vector3(0, 0, 0),
    applyHairMaterial: true,
    hairTextureIndex: 2
  });
  
  // Load Character2 without hair material
  const char3 = await importer.loadCharacter('Character2', {
    position: new BABYLON.Vector3(2, 0, 0),
    applyHairMaterial: false
  });
  
  return [char1, char2, char3];
}

/**
 * Example 3: Load character and apply hair material later
 */
export async function loadCharacterWithDelayedHairMaterial(scene) {
  const importer = new CharacterImporter(scene);
  
  // Load character without hair material
  const character = await importer.loadCharacter('Character3', {
    position: new BABYLON.Vector3(0, 0, 0),
    applyHairMaterial: false
  });
  
  // Apply hair material later
  await importer.applyHairMaterial(character, 3);
  
  return character;
}

/**
 * Example 4: Character management
 */
export async function characterManagementExample(scene) {
  const importer = new CharacterImporter(scene);
  
  // Load multiple characters
  await importer.loadCharacter('Character', { position: new BABYLON.Vector3(-1, 0, 0) });
  await importer.loadCharacter('Character1', { position: new BABYLON.Vector3(0, 0, 0) });
  await importer.loadCharacter('Character2', { position: new BABYLON.Vector3(1, 0, 0) });
  
  // Get all loaded characters
  const allCharacters = importer.getAllCharacters();
  console.log('Loaded characters:', Array.from(allCharacters.keys()));
  
  // Get specific character
  const char1 = importer.getCharacter('Character');
  console.log('Character1 meshes:', char1.meshes.length);
  
  // Remove a character
  importer.removeCharacter('Character2');
  console.log('Remaining characters:', Array.from(importer.getAllCharacters().keys()));
}
