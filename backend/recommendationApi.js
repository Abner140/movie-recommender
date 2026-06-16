import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ==================== DATA LOADING ====================
const ITEM_FACTORS_PATH = path.join(__dirname, 'data/item_factors_final.csv');
const LINKS_PATH = path.join(__dirname, 'data/links.csv');

const movieFactors = new Map();
const tmdbToMovieLens = new Map();
const movieLensToTmdb = new Map();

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

function loadData() {
  // Load item factors
  const factorsContent = fs.readFileSync(ITEM_FACTORS_PATH, 'utf-8');
  const factorsLines = factorsContent.split('\n').filter(line => line.trim());
  
  for (let i = 1; i < factorsLines.length; i++) {
    const line = factorsLines[i];
    // Format: movieId,"factor1,factor2,..."
    const firstComma = line.indexOf(',');
    if (firstComma === -1) continue;
    
    const movieId = parseInt(line.substring(0, firstComma));
    const factorsStr = line.substring(firstComma + 1).replace(/"/g, '');
    const factors = factorsStr.split(',').map(Number);
    
    if (movieId && factors.length === 10 && !isNaN(factors[0])) {
      movieFactors.set(movieId, factors);
    }
  }
  console.log(`Loaded ${movieFactors.size} movie factors`);

  // Load links
  const linksContent = fs.readFileSync(LINKS_PATH, 'utf-8');
  const linksLines = linksContent.split('\n').filter(line => line.trim());
  
  for (let i = 1; i < linksLines.length; i++) {
    const parts = parseCSVLine(linksLines[i]);
    if (parts.length >= 3) {
      const movieLensId = parseInt(parts[0]);
      const tmdbId = parseInt(parts[2]);
      if (movieLensId && tmdbId) {
        tmdbToMovieLens.set(tmdbId, movieLensId);
        movieLensToTmdb.set(movieLensId, tmdbId);
      }
    }
  }
  console.log(`Loaded ${tmdbToMovieLens.size} TMDB to MovieLens mappings`);
}

// ==================== SIMILARITY CALCULATION ====================
function cosineSimilarity(vec1, vec2) {
  if (!vec1 || !vec2 || vec1.length !== vec2.length) return 0;
  let dotProduct = 0, norm1 = 0, norm2 = 0;
  for (let i = 0; i < vec1.length; i++) {
    dotProduct += vec1[i] * vec2[i];
    norm1 += vec1[i] * vec1[i];
    norm2 += vec2[i] * vec2[i];
  }
  const denominator = Math.sqrt(norm1) * Math.sqrt(norm2);
  return denominator === 0 ? 0 : dotProduct / denominator;
}

function getSimilarMovies(tmdbId, limit = 10) {
  const movieLensId = tmdbToMovieLens.get(parseInt(tmdbId));
  if (!movieLensId) return [];
  
  const sourceFactors = movieFactors.get(movieLensId);
  if (!sourceFactors) return [];
  
  const similarities = [];
  for (const [otherMovieId, otherFactors] of movieFactors) {
    if (otherMovieId === movieLensId) continue;
    const similarity = cosineSimilarity(sourceFactors, otherFactors);
    const otherTmdbId = movieLensToTmdb.get(otherMovieId);
    if (otherTmdbId) {
      similarities.push({ tmdbId: otherTmdbId, similarity, movieLensId: otherMovieId });
    }
  }
  
  similarities.sort((a, b) => b.similarity - a.similarity);
  return similarities.slice(0, limit);
}

function isMovieInModel(tmdbId) {
  const movieLensId = tmdbToMovieLens.get(parseInt(tmdbId));
  return movieLensId ? movieFactors.has(movieLensId) : false;
}

// ==================== API ROUTES ====================
const router = express.Router();

router.get("/recommendations/similar/:tmdbId", async (req, res) => {
  try {
    const { tmdbId } = req.params;
    const limit = parseInt(req.query.limit) || 10;

    if (!tmdbId) {
      return res.status(400).json({ error: "TMDB ID is required" });
    }

    const inModel = isMovieInModel(parseInt(tmdbId));

    if (!inModel) {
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

// ==================== SERVER SETUP ====================
const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());
app.use("/api", router);

// Load data and start server
loadData();

app.listen(PORT, () => {
  console.log(`Recommendation API running on http://localhost:${PORT}`);
  console.log(`Endpoint: GET /api/recommendations/similar/:tmdbId?limit=10`);
});

export default router;