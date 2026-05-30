import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Paths to data files (local copies)
const ITEM_FACTORS_PATH = path.join(__dirname, '../data/item_factors_final.csv');
const LINKS_PATH = path.join(__dirname, '../data/links.csv');

// In-memory data structures
let movieFactors = new Map(); // movieId (MovieLens) -> feature vector array
let tmdbToMovieLens = new Map(); // TMDB ID -> MovieLens ID
let movieLensToTmdb = new Map(); // MovieLens ID -> TMDB ID
let isLoaded = false;

/**
 * Parse a CSV line handling quoted fields
 */
function parseCSVLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

/**
 * Load all recommendation data into memory
 */
export async function loadRecommendationData() {
  if (isLoaded) {
    console.log('Recommendation data already loaded');
    return;
  }

  try {
    // Load item factors (ALS vectors)
    console.log('Loading item factors from:', ITEM_FACTORS_PATH);
    const factorsContent = fs.readFileSync(ITEM_FACTORS_PATH, 'utf-8');
    const factorsLines = factorsContent.split('\n').filter(line => line.trim());
    
    // Skip header
    for (let i = 1; i < factorsLines.length; i++) {
      const line = factorsLines[i];
      const parts = parseCSVLine(line);
      if (parts.length >= 2) {
        const movieId = parseInt(parts[0]);
        const features = parts[1].split(',').map(Number);
        if (!isNaN(movieId) && features.length === 10 && !features.some(isNaN)) {
          movieFactors.set(movieId, features);
        }
      }
    }
    console.log(`Loaded ${movieFactors.size} movie factors`);

    // Load links (MovieLens -> TMDB mapping)
    console.log('Loading links from:', LINKS_PATH);
    const linksContent = fs.readFileSync(LINKS_PATH, 'utf-8');
    const linksLines = linksContent.split('\n').filter(line => line.trim());
    
    // Skip header
    for (let i = 1; i < linksLines.length; i++) {
      const line = linksLines[i];
      const parts = parseCSVLine(line);
      if (parts.length >= 3) {
        const movieId = parseInt(parts[0]);
        const tmdbId = parseInt(parts[2]);
        if (!isNaN(movieId) && !isNaN(tmdbId)) {
          tmdbToMovieLens.set(tmdbId, movieId);
          movieLensToTmdb.set(movieId, tmdbId);
        }
      }
    }
    console.log(`Loaded ${tmdbToMovieLens.size} TMDB to MovieLens mappings`);

    isLoaded = true;
    console.log('Recommendation data loaded successfully!');
  } catch (error) {
    console.error('Error loading recommendation data:', error);
    throw error;
  }
}

/**
 * Get the feature vector for a MovieLens movie ID
 */
export function getMovieFactors(movieId) {
  return movieFactors.get(movieId);
}

/**
 * Get all movie IDs that have factors
 */
export function getAllMovieIds() {
  return Array.from(movieFactors.keys());
}

/**
 * Convert TMDB ID to MovieLens ID
 */
export function tmdbToMovieLensId(tmdbId) {
  return tmdbToMovieLens.get(tmdbId);
}

/**
 * Convert MovieLens ID to TMDB ID
 */
export function movieLensToTmdbId(movieLensId) {
  return movieLensToTmdb.get(movieLensId);
}

/**
 * Check if a TMDB ID is in our model
 */
export function hasMovieFactors(tmdbId) {
  const movieLensId = tmdbToMovieLensId(tmdbId);
  return movieLensId ? movieFactors.has(movieLensId) : false;
}

/**
 * Get all available TMDB IDs (movies in our model)
 */
export function getAvailableTmdbIds() {
  return Array.from(tmdbToMovieLens.keys());
}

export default {
  loadRecommendationData,
  getMovieFactors,
  getAllMovieIds,
  tmdbToMovieLensId,
  movieLensToTmdbId,
  hasMovieFactors,
  getAvailableTmdbIds
};