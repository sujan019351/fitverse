import express from 'express';
import {
  searchFoods,
  autocompleteFoods,
  getFoodById,
  getRecommendedFoods,
  searchUsdaCatalog,
  importUsdaFood,
} from '../controllers/foodController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/', searchFoods);
router.get('/autocomplete', autocompleteFoods);
router.get('/recommended', getRecommendedFoods);
router.get('/usda/search', searchUsdaCatalog);
router.post('/usda/import', importUsdaFood);
router.get('/:id', getFoodById);

export default router;
