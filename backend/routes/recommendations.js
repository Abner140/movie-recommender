import express from 'express';
import { getSimilarMovies, isMovieInModel } from '../services/recommendationService.js';

const router = express.Router();

// Get similar movies based on ALS model
router.get("/recommendations/similar/:tmdbId", async (req, res) => {
  try {
    const { tmdbId } = req.params;
    const limit = parseInt(req.query.limit) || 10;

    if (!tmdbId) {
      return res.status(400).json({ error: "TMDB ID is required" });
    }

    // Check if movie is in our model
    const inModel = isMovieInModel(parseInt(tmdbId));

    if (!inModel) {
      // Movie not in model - return empty (frontend will use TMDB fallback)
      return res.status(200).json({ 
        recommendations: [],
        source: "tmdb_fallback"
      });
    }

    const recommendations = getSimilarMovies(parseInt(tmdbId), limit);
    
    res.status(200).json({ 
      recommendations: recommendations,
      source: "als_model"
    });
  } catch (error) {
    console.error("Error getting similar movies:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

export default router;