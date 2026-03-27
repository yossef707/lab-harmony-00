/**
 * Doctors Routes
 * Handles doctor CRUD operations
 */

const express = require('express');
const router = express.Router();
const { executeQuery } = require('../config/db');
const { v4: uuidv4 } = require('uuid');

// GET /api/doctors - Get all doctors
router.get('/', async (req, res) => {
  try {
    const { search } = req.query;
    
    let query = 'SELECT * FROM doctors WHERE 1=1';
    const params = {};
    
    if (search) {
      query += ' AND name LIKE @search';
      params.search = `%${search}%`;
    }
    
    query += ' ORDER BY name';
    
    const result = await executeQuery(query, params);
    res.json(result);
  } catch (error) {
    console.error('Error fetching doctors:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/doctors/:id - Get doctor by ID
router.get('/:id', async (req, res) => {
  try {
    const result = await executeQuery('SELECT * FROM doctors WHERE id = @id', { id: req.params.id });
    
    if (result.length === 0) {
      return res.status(404).json({ error: 'Doctor not found' });
    }
    
    res.json(result[0]);
  } catch (error) {
    console.error('Error fetching doctor:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST /api/doctors - Create new doctor
router.post('/', async (req, res) => {
  try {
    const { name, specialty, phone, hospital, ticketPrice, commissionPercentage } = req.body;
    const id = uuidv4();
    
    await executeQuery(`
      INSERT INTO doctors (id, name, specialty, phone, hospital, ticketPrice, commissionPercentage, createdAt)
      VALUES (@id, @name, @specialty, @phone, @hospital, @ticketPrice, @commissionPercentage, GETDATE())
    `, {
      id, name, specialty: specialty || null, phone: phone || null,
      hospital: hospital || null, ticketPrice: ticketPrice || 0,
      commissionPercentage: commissionPercentage || 0
    });
    
    const result = await executeQuery('SELECT * FROM doctors WHERE id = @id', { id });
    res.status(201).json(result[0]);
  } catch (error) {
    console.error('Error creating doctor:', error);
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/doctors/:id - Update doctor
router.put('/:id', async (req, res) => {
  try {
    const { name, specialty, phone, hospital, ticketPrice, commissionPercentage } = req.body;
    
    await executeQuery(`
      UPDATE doctors SET
        name = @name, specialty = @specialty, phone = @phone,
        hospital = @hospital, ticketPrice = @ticketPrice,
        commissionPercentage = @commissionPercentage, updatedAt = GETDATE()
      WHERE id = @id
    `, {
      id: req.params.id, name, specialty: specialty || null, phone: phone || null,
      hospital: hospital || null, ticketPrice: ticketPrice || 0,
      commissionPercentage: commissionPercentage || 0
    });
    
    const result = await executeQuery('SELECT * FROM doctors WHERE id = @id', { id: req.params.id });
    res.json(result[0]);
  } catch (error) {
    console.error('Error updating doctor:', error);
    res.status(500).json({ error: error.message });
  }
});

// DELETE /api/doctors/:id - Delete doctor
router.delete('/:id', async (req, res) => {
  try {
    await executeQuery('DELETE FROM doctors WHERE id = @id', { id: req.params.id });
    res.json({ success: true, message: 'Doctor deleted successfully' });
  } catch (error) {
    console.error('Error deleting doctor:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;