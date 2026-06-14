import express from 'express';
import { scrapeWebsiteAndTrain } from '../controllers/scraper.controller.js';

const router = express.Router();

// Route: http://localhost:8000/api/scraper/scrape
router.post('/scrape', scrapeWebsiteAndTrain);

export default router;