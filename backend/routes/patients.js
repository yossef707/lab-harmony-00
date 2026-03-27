/**
 * Patients Routes
 * Handles patient CRUD operations
 */

const express = require('express');
const router = express.Router();
const { executeQuery } = require('../config/db');
const { v4: uuidv4 } = require('uuid');

// GET /api/patients - Get all patients
router.get('/', async (req, res) => {
  try {
    const { search, limit = 100, offset = 0 } = req.query;
    
    let query = 'SELECT * FROM patients';
    const params = {};
    
    if (search) {
      query += ' WHERE name LIKE @search OR phone LIKE @search';
      params.search = `%${search}%`;
    }
    
    query += ' ORDER BY createdAt DESC OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY';
    params.limit = parseInt(limit);
    params.offset = parseInt(offset);
    
    const result = await executeQuery(query, params);
    res.json(result);
  } catch (error) {
    console.error('Error fetching patients:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/patients/:id - Get patient by ID
router.get('/:id', async (req, res) => {
  try {
    const result = await executeQuery('SELECT * FROM patients WHERE id = @id', { id: req.params.id });
    
    if (result.length === 0) {
      return res.status(404).json({ error: 'Patient not found' });
    }
    
    res.json(result[0]);
  } catch (error) {
    console.error('Error fetching patient:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST /api/patients - Create new patient
router.post('/', async (req, res) => {
  try {
    const { name, age, gender, title, phone, job } = req.body;
    const id = uuidv4();
    
    const query = `
      INSERT INTO patients (id, name, age, gender, title, phone, job, createdAt)
      VALUES (@id, @name, @age, @gender, @title, @phone, @job, GETDATE())
    `;
    
    await executeQuery(query, {
      id,
      name,
      age: age || null,
      gender: gender || null,
      title: title || null,
      phone: phone || null,
      job: job || null
    });
    
    // Return the created patient
    const result = await executeQuery('SELECT * FROM patients WHERE id = @id', { id });
    res.status(201).json(result[0]);
  } catch (error) {
    console.error('Error creating patient:', error);
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/patients/:id - Update patient
router.put('/:id', async (req, res) => {
  try {
    const { name, age, gender, title, phone, job } = req.body;
    
    const query = `
      UPDATE patients SET
        name = @name,
        age = @age,
        gender = @gender,
        title = @title,
        phone = @phone,
        job = @job,
        updatedAt = GETDATE()
      WHERE id = @id
    `;
    
    await executeQuery(query, {
      id: req.params.id,
      name,
      age: age || null,
      gender: gender || null,
      title: title || null,
      phone: phone || null,
      job: job || null
    });
    
    // Return the updated patient
    const result = await executeQuery('SELECT * FROM patients WHERE id = @id', { id: req.params.id });
    res.json(result[0]);
  } catch (error) {
    console.error('Error updating patient:', error);
    res.status(500).json({ error: error.message });
  }
});

// DELETE /api/patients/:id - Delete patient
router.delete('/:id', async (req, res) => {
  try {
    // Check if patient has visits
    const visits = await executeQuery('SELECT COUNT(*) as count FROM visits WHERE patientId = @patientId', { patientId: req.params.id });
    
    if (visits[0].count > 0) {
      return res.status(400).json({ error: 'Cannot delete patient with existing visits' });
    }
    
    await executeQuery('DELETE FROM patients WHERE id = @id', { id: req.params.id });
    res.json({ success: true, message: 'Patient deleted successfully' });
  } catch (error) {
    console.error('Error deleting patient:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/patients/search/:term - Search patients
router.get('/search/:term', async (req, res) => {
  try {
    const { term } = req.params;
    const query = `
      SELECT TOP 20 * FROM patients
      WHERE name LIKE @term OR phone LIKE @term
      ORDER BY name
    `;
    
    const result = await executeQuery(query, { term: `%${term}%` });
    res.json(result);
  } catch (error) {
    console.error('Error searching patients:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;