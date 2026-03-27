/**
 * External Labs Routes
 * Handles external lab CRUD operations
 */

const express = require('express');
const router = express.Router();
const { executeQuery } = require('../config/db');
const { v4: uuidv4 } = require('uuid');

// GET /api/labs - Get all external labs
router.get('/', async (req, res) => {
  try {
    const result = await executeQuery('SELECT * FROM external_labs ORDER BY name');
    res.json(result);
  } catch (error) {
    console.error('Error fetching labs:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/labs/:id - Get lab by ID
router.get('/:id', async (req, res) => {
  try {
    const result = await executeQuery('SELECT * FROM external_labs WHERE id = @id', { id: req.params.id });
    
    if (result.length === 0) {
      return res.status(404).json({ error: 'Lab not found' });
    }
    
    res.json(result[0]);
  } catch (error) {
    console.error('Error fetching lab:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST /api/labs - Create new lab
router.post('/', async (req, res) => {
  try {
    const { name, address, phone, contactPerson } = req.body;
    const id = uuidv4();
    
    await executeQuery(`
      INSERT INTO external_labs (id, name, address, phone, contactPerson, createdAt)
      VALUES (@id, @name, @address, @phone, @contactPerson, GETDATE())
    `, {
      id, name, address: address || null, phone: phone || null, contactPerson: contactPerson || null
    });
    
    const result = await executeQuery('SELECT * FROM external_labs WHERE id = @id', { id });
    res.status(201).json(result[0]);
  } catch (error) {
    console.error('Error creating lab:', error);
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/labs/:id - Update lab
router.put('/:id', async (req, res) => {
  try {
    const { name, address, phone, contactPerson } = req.body;
    
    await executeQuery(`
      UPDATE external_labs SET
        name = @name, address = @address, phone = @phone,
        contactPerson = @contactPerson, updatedAt = GETDATE()
      WHERE id = @id
    `, {
      id: req.params.id, name, address: address || null,
      phone: phone || null, contactPerson: contactPerson || null
    });
    
    const result = await executeQuery('SELECT * FROM external_labs WHERE id = @id', { id: req.params.id });
    res.json(result[0]);
  } catch (error) {
    console.error('Error updating lab:', error);
    res.status(500).json({ error: error.message });
  }
});

// DELETE /api/labs/:id - Delete lab
router.delete('/:id', async (req, res) => {
  try {
    await executeQuery('DELETE FROM external_labs WHERE id = @id', { id: req.params.id });
    res.json({ success: true, message: 'Lab deleted successfully' });
  } catch (error) {
    console.error('Error deleting lab:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;