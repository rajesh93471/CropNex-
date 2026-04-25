import express from 'express';
import { FarmingTool, ToolUsage } from '../models.js';

const router = express.Router();

// Get All Tools
router.get('/', async (req, res) => {
  try {
    const { category } = req.query;
    let query = {};
    if (category) query.category = category;

    const tools = await FarmingTool.find(query).sort({ name: 1 });
    res.json(tools);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get Tool by ID
router.get('/:id', async (req, res) => {
  try {
    const tool = await FarmingTool.findById(req.params.id);
    if (!tool) return res.status(404).json({ error: 'Tool not found' });
    res.json(tool);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create Tool
router.post('/', async (req, res) => {
  try {
    const { name, category, description, benefits, suitableCrops } = req.body;

    const tool = new FarmingTool({
      name,
      category,
      description,
      benefits,
      suitableCrops
    });

    await tool.save();
    res.status(201).json({ message: 'Tool created successfully', tool });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get Tool Categories
router.get('/categories/all', async (req, res) => {
  try {
    const categories = await FarmingTool.distinct('category');
    res.json(categories);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Search Tools
router.get('/search/:term', async (req, res) => {
  try {
    const tools = await FarmingTool.find({
      $or: [
        { name: { $regex: req.params.term, $options: 'i' } },
        { description: { $regex: req.params.term, $options: 'i' } },
        { category: { $regex: req.params.term, $options: 'i' } }
      ]
    }).sort({ name: 1 });

    res.json(tools);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get Recommended Tools
router.get('/recommended/:crops', async (req, res) => {
  try {
    const crops = req.params.crops.split(',');
    const tools = await FarmingTool.find({ suitableCrops: { $in: crops } }).sort({ name: 1 });
    res.json(tools);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Record Tool Usage
router.post('/usage', async (req, res) => {
  try {
    const { farmerId, toolId, usageDate, notes, effectivenessRating } = req.body;

    const usage = new ToolUsage({
      farmerId,
      toolId,
      usageDate,
      notes,
      effectivenessRating
    });

    await usage.save();
    res.status(201).json({ message: 'Tool usage recorded successfully', usage });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get Tool Usage by Farmer
router.get('/usage/:farmerId', async (req, res) => {
  try {
    const usages = await ToolUsage.find({ farmerId: req.params.farmerId })
      .populate('toolId')
      .sort({ usageDate: -1 });

    res.json(usages);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
