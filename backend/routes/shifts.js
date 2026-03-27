/**
 * Shifts Routes
 * Handles shift management operations
 */

const express = require('express');
const router = express.Router();
const { executeQuery } = require('../config/db');
const { v4: uuidv4 } = require('uuid');

// GET /api/shifts - Get all shifts
router.get('/', async (req, res) => {
  try {
    const { active, limit = 50 } = req.query;
    
    let query = 'SELECT * FROM shifts WHERE 1=1';
    const params = { limit: parseInt(limit) };
    
    if (active === 'true') {
      query += ' AND isActive = 1';
    }
    
    query += ' ORDER BY startTime DESC';
    
    const result = await executeQuery(query, params);
    res.json(result);
  } catch (error) {
    console.error('Error fetching shifts:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/shifts/active - Get active shift
router.get('/active', async (req, res) => {
  try {
    const result = await executeQuery('SELECT * FROM shifts WHERE isActive = 1 ORDER BY startTime DESC');
    res.json(result.length > 0 ? result[0] : null);
  } catch (error) {
    console.error('Error fetching active shift:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/shifts/:id - Get shift by ID
router.get('/:id', async (req, res) => {
  try {
    const result = await executeQuery('SELECT * FROM shifts WHERE id = @id', { id: req.params.id });
    
    if (result.length === 0) {
      return res.status(404).json({ error: 'Shift not found' });
    }
    
    res.json(result[0]);
  } catch (error) {
    console.error('Error fetching shift:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST /api/shifts - Create new shift
router.post('/', async (req, res) => {
  try {
    const { type, shiftNumber } = req.body;
    const id = uuidv4();
    
    // Get max shift number
    const maxShift = await executeQuery('SELECT MAX(shiftNumber) as maxShift FROM shifts');
    const newShiftNumber = shiftNumber || (maxShift[0].maxShift || 0) + 1;
    
    await executeQuery(`
      INSERT INTO shifts (id, type, startTime, isActive, patientCount, shiftNumber, createdAt)
      VALUES (@id, @type, GETDATE(), 1, 0, @shiftNumber, GETDATE())
    `, {
      id, type: type || 'morning', shiftNumber: newShiftNumber
    });
    
    const result = await executeQuery('SELECT * FROM shifts WHERE id = @id', { id });
    res.status(201).json(result[0]);
  } catch (error) {
    console.error('Error creating shift:', error);
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/shifts/:id - Update shift
router.put('/:id', async (req, res) => {
  try {
    const { type, patientCount } = req.body;
    
    await executeQuery(`
      UPDATE shifts SET type = @type, patientCount = @patientCount WHERE id = @id
    `, { id: req.params.id, type: type || 'morning', patientCount: patientCount || 0 });
    
    const result = await executeQuery('SELECT * FROM shifts WHERE id = @id', { id: req.params.id });
    res.json(result[0]);
  } catch (error) {
    console.error('Error updating shift:', error);
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/shifts/:id/end - End shift
router.put('/:id/end', async (req, res) => {
  try {
    await executeQuery(`
      UPDATE shifts SET isActive = 0, endTime = GETDATE() WHERE id = @id
    `, { id: req.params.id });
    
    const result = await executeQuery('SELECT * FROM shifts WHERE id = @id', { id: req.params.id });
    res.json(result[0]);
  } catch (error) {
    console.error('Error ending shift:', error);
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/shifts/:id/increment - Increment patient count
router.put('/:id/increment', async (req, res) => {
  try {
    await executeQuery(`
      UPDATE shifts SET patientCount = patientCount + 1 WHERE id = @id
    `, { id: req.params.id });
    
    const result = await executeQuery('SELECT * FROM shifts WHERE id = @id', { id: req.params.id });
    res.json(result[0]);
  } catch (error) {
    console.error('Error incrementing patient count:', error);
    res.status(500).json({ error: error.message });
  }
});

// DELETE /api/shifts/:id - Delete shift
router.delete('/:id', async (req, res) => {
  try {
    await executeQuery('DELETE FROM shifts WHERE id = @id', { id: req.params.id });
    res.json({ success: true, message: 'Shift deleted successfully' });
  } catch (error) {
    console.error('Error deleting shift:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;