/**
 * Categories Routes
 * Handles test category CRUD operations
 */

const express = require('express');
const router = express.Router();
const { executeQuery } = require('../config/db');
const { v4: uuidv4 } = require('uuid');

// GET /api/categories - Get all categories
router.get('/', async (req, res) => {
  try {
    const result = await executeQuery('SELECT * FROM categories ORDER BY name');
    res.json(result);
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/categories/:id - Get category by ID
router.get('/:id', async (req, res) => {
  try {
    const result = await executeQuery('SELECT * FROM categories WHERE id = @id', { id: req.params.id });
    
    if (result.length === 0) {
      return res.status(404).json({ error: 'Category not found' });
    }
    
    res.json(result[0]);
  } catch (error) {
    console.error('Error fetching category:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST /api/categories - Create new category
router.post('/', async (req, res) => {
  try {
    const { name, color } = req.body;
    const id = uuidv4();
    
    await executeQuery(
      'INSERT INTO categories (id, name, color, createdAt) VALUES (@id, @name, @color, GETDATE())',
      { id, name, color: color || '#3b82f6' }
    );
    
    const result = await executeQuery('SELECT * FROM categories WHERE id = @id', { id });
    res.status(201).json(result[0]);
  } catch (error) {
    console.error('Error creating category:', error);
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/categories/:id - Update category
router.put('/:id', async (req, res) => {
  try {
    const { name, color } = req.body;
    
    await executeQuery(
      'UPDATE categories SET name = @name, color = @color WHERE id = @id',
      { id: req.params.id, name, color: color || '#3b82f6' }
    );
    
    const result = await executeQuery('SELECT * FROM categories WHERE id = @id', { id: req.params.id });
    res.json(result[0]);
  } catch (error) {
    console.error('Error updating category:', error);
    res.status(500).json({ error: error.message });
  }
});

// DELETE /api/categories/:id - Delete category
router.delete('/:id', async (req, res) => {
  try {
    // Check if category has tests
    const tests = await executeQuery(
      'SELECT COUNT(*) as count FROM tests WHERE categoryId = @categoryId',
      { categoryId: req.params.id }
    );
    
    if (tests[0].count > 0) {
      return res.status(400).json({ error: 'Cannot delete category with existing tests' });
    }
    
    await executeQuery('DELETE FROM categories WHERE id = @id', { id: req.params.id });
    res.json({ success: true, message: 'Category deleted successfully' });
  } catch (error) {
    console.error('Error deleting category:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;