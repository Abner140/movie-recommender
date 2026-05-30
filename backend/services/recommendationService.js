import { 
  getMovieFactors, 
  getAllMovieIds, 
  tmdbToMovieLensId, 
  movieLensToTmdbId,
  hasMovieFactors,
  getAvailableTmdbIds
} from './recommendationData.js';

/**
 * Calculate cosine similarity between two vectors
 */
function cosineSimilarity(vec1, vec2) {
  if (!vec1 || !vec2 || vec1.length !== vec2.length) {
    return 0;
  }

  let dotProduct = 0;
  let norm1 = 0;
  let norm2 = 0;

  for (let i = 0; i < vec1.length; i++) {
    dotProduct += vec1[i] * vec2[i];
    norm1 += vec1[i] * vec1[i];
    norm2 += vec2[i] * vec2[i];
  }

  const denominator = Math.sqrt(norm1) * Math.sqrt(norm2);
  return denominator === 0 ? 0 : dotProduct / denominator;
}

/**
 * Get similar movies based on ALS feature vectors
 * @param {number} tmdbId - TMDB movie ID
 * @param {number} limit - Number of recommendations to return
 * @returns {Array} Array of {tmdbId, similarity} objects
 */
export function getSimilarMovies(tmdbId, limit = 10) {
  // Convert TMDB ID to MovieLens ID
  const movieLensId = tmdbToMovieLensId(tmdbId);
  
  if (!movieLensId) {
    console.log(`No MovieLens ID found for TMDB ID: ${tmdbId}`);
    return [];
  }

  // Get the feature vector for this movie
  const sourceFactors = getMovieFactors(movieLensId);
  
  if (!sourceFactors) {
    console.log(`No factors found for MovieLens ID: ${movieLensId}`);
    return [];
  }

  // Calculate similarity with all other movies
  const allMovieIds = getAllMovieIds();
  const similarities = [];

  for (const otherMovieId of allMovieIds) {
    // Skip the source movie itself
    if (otherMovieId === movieLensId) continue;

    const otherFactors = getMovieFactors(otherMovieId);
    if (!otherFactors) continue;

    const similarity = cosineSimilarity(sourceFactors, otherFactors);
    
    // Convert back to TMDB ID
    const otherTmdbId = movieLensToTmdbId(otherMovieId);
    if (otherTmdbId) {
      similarities.push({
        tmdbId: otherTmdbId,
        similarity: similarity,
        movieLensId: otherMovieId
      });
    }
  }

  // Sort by similarity (descending) and take top N
  similarities.sort((a, b) => b.similarity - a.similarity);
  
  return similarities.slice(0, limit);
}

/**
 * Get personalized recommendations for a user
 * This is a placeholder - would need user history to implement properly
 * @param {string} userId - User ID (MongoDB ObjectId)
 * @param {number} limit - Number of recommendations
 * @returns {Array} Array of {tmdbId, score} objects
 */
export function getPersonalizedRecommendations(userId, limit = 10) {
  // For now, return popular movies from the model as a fallback
  // In a real implementation, this would:
  // 1. Get user's rating history from MongoDB
  // 2. Calculate user vector from their ratings
  // 3. Find movies with high predicted ratings
  
  const allTmdbIds = getAvailableTmdbIds();
  
  // Return a random sample of movies from the model
  const shuffled = allTmdbIds.sort(() => 0.5 - Math.random());
  return shuffled.slice(0, limit).map(tmdbId => ({
    tmdbId: tmdbId,
    score: Math.random() // Placeholder score
  }));
}

/**
 * Check if a movie is available in the recommendation model
 */
export function isMovieInModel(tmdbId) {
  return hasMovieFactors(tmdbId);
}

export default {
  getSimilarMovies,
  getPersonalizedRecommendations,
  isMovieInModel
};