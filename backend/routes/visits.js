/**
 * Visits Routes
 * Handles visit CRUD operations with unique visit codes
 */

const express = require('express');
const router = express.Router();
const { executeQuery, executeProcedure } = require('../config/db');
const { v4: uuidv4 } = require('uuid');

// Generate unique visit code
async function generateVisitCode() {
  try {
    // Try to use stored procedure first
    const result = await executeProcedure('sp_GenerateVisitCode');
    return result[0]?.visitCode;
  } catch (error) {
    // Fallback: generate manually
    const date = new Date();
    const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `V-${dateStr}-${random}`;
  }
}

// GET /api/visits - Get all visits
router.get('/', async (req, res) => {
  try {
    const { status, date, patientId, limit = 100, offset = 0 } = req.query;
    
    let query = `
      SELECT v.*, p.name as patientName, p.age as patientAge, p.gender as patientGender
      FROM visits v
      LEFT JOIN patients p ON v.patientId = p.id
      WHERE 1=1
    `;
    const params = { limit: parseInt(limit), offset: parseInt(offset) };
    
    if (status) {
      query += ' AND v.status = @status';
      params.status = status;
    }
    
    if (date) {
      query += ' AND CONVERT(DATE, v.visitDate) = @date';
      params.date = date;
    }
    
    if (patientId) {
      query += ' AND v.patientId = @patientId';
      params.patientId = patientId;
    }
    
    query += ' ORDER BY v.visitDate DESC OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY';
    
    const visits = await executeQuery(query, params);
    
    // Get tests for each visit
    for (const visit of visits) {
      const tests = await executeQuery(`
        SELECT vt.*, t.code as testCode
        FROM visit_tests vt
        LEFT JOIN tests t ON vt.testId = t.id
        WHERE vt.visitId = @visitId
      `, { visitId: visit.id });
      visit.tests = tests;
    }
    
    res.json(visits);
  } catch (error) {
    console.error('Error fetching visits:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/visits/:id - Get visit by ID
router.get('/:id', async (req, res) => {
  try {
    const result = await executeQuery(`
      SELECT v.*, p.name as patientName, p.age as patientAge, p.gender as patientGender
      FROM visits v
      LEFT JOIN patients p ON v.patientId = p.id
      WHERE v.id = @id
    `, { id: req.params.id });
    
    if (result.length === 0) {
      return res.status(404).json({ error: 'Visit not found' });
    }
    
    const visit = result[0];
    
    // Get tests with results
    const tests = await executeQuery(`
      SELECT vt.*, t.code as testCode, t.profileTests
      FROM visit_tests vt
      LEFT JOIN tests t ON vt.testId = t.id
      WHERE vt.visitId = @visitId
    `, { visitId: visit.id });
    
    // Get sub-results for each test
    for (const test of tests) {
      const subResults = await executeQuery(`
        SELECT * FROM visit_test_results WHERE visitTestId = @visitTestId
      `, { visitTestId: test.id });
      test.subResults = subResults;
      
      // Get culture sensitivity if applicable
      if (test.testType === 'culture') {
        const sensitivity = await executeQuery(`
          SELECT * FROM culture_sensitivity WHERE visitTestId = @visitTestId
        `, { visitTestId: test.id });
        test.cultureSensitivity = sensitivity;
      }
    }
    
    visit.tests = tests;
    res.json(visit);
  } catch (error) {
    console.error('Error fetching visit:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/visits/code/:code - Get visit by visit code
router.get('/code/:code', async (req, res) => {
  try {
    const result = await executeQuery(`
      SELECT v.*, p.name as patientName, p.age as patientAge, p.gender as patientGender
      FROM visits v
      LEFT JOIN patients p ON v.patientId = p.id
      WHERE v.visitCode = @visitCode
    `, { visitCode: req.params.code });
    
    if (result.length === 0) {
      return res.status(404).json({ error: 'Visit not found with this code' });
    }
    
    const visit = result[0];
    
    // Get tests
    const tests = await executeQuery(`
      SELECT vt.*, t.code as testCode
      FROM visit_tests vt
      LEFT JOIN tests t ON vt.testId = t.id
      WHERE vt.visitId = @visitId
    `, { visitId: visit.id });
    
    visit.tests = tests;
    res.json(visit);
  } catch (error) {
    console.error('Error fetching visit by code:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST /api/visits - Create new visit
router.post('/', async (req, res) => {
  try {
    const {
      patientId, visitDate, referringDoctor, referringLab, tests,
      totalAmount, paid, status, queueNumber, shiftId, shiftType,
      createdBy, createdByName, paymentMethod, discount
    } = req.body;
    
    const id = uuidv4();
    const visitCode = await generateVisitCode();
    
    // Create visit
    const visitQuery = `
      INSERT INTO visits (
        id, patientId, visitDate, referringDoctor, referringLab,
        totalAmount, paid, status, queueNumber, shiftId, shiftType,
        createdBy, createdByName, paymentMethod, discount, visitCode
      )
      VALUES (
        @id, @patientId, @visitDate, @referringDoctor, @referringLab,
        @totalAmount, @paid, @status, @queueNumber, @shiftId, @shiftType,
        @createdBy, @createdByName, @paymentMethod, @discount, @visitCode
      )
    `;
    
    await executeQuery(visitQuery, {
      id,
      patientId,
      visitDate: visitDate || new Date().toISOString(),
      referringDoctor: referringDoctor || null,
      referringLab: referringLab || null,
      totalAmount: totalAmount || 0,
      paid: paid || false,
      status: status || 'pending',
      queueNumber: queueNumber || null,
      shiftId: shiftId || null,
      shiftType: shiftType || null,
      createdBy: createdBy || null,
      createdByName: createdByName || null,
      paymentMethod: paymentMethod || 'cash',
      discount: discount || 0,
      visitCode
    });
    
    // Add tests
    if (tests && tests.length > 0) {
      for (const test of tests) {
        const testId = uuidv4();
        await executeQuery(`
          INSERT INTO visit_tests (id, visitId, testId, testName, price)
          VALUES (@id, @visitId, @testId, @testName, @price)
        `, {
          id: testId,
          visitId: id,
          testId: test.testId,
          testName: test.testName,
          price: test.price
        });
      }
    }
    
    // Return created visit
    const result = await executeQuery(`
      SELECT v.*, p.name as patientName FROM visits v
      LEFT JOIN patients p ON v.patientId = p.id
      WHERE v.id = @id
    `, { id });
    
    res.status(201).json({ ...result[0], visitCode });
  } catch (error) {
    console.error('Error creating visit:', error);
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/visits/:id - Update visit
router.put('/:id', async (req, res) => {
  try {
    const {
      referringDoctor, referringLab, totalAmount, paid, status,
      paymentMethod, discount, editReason
    } = req.body;
    
    const query = `
      UPDATE visits SET
        referringDoctor = @referringDoctor,
        referringLab = @referringLab,
        totalAmount = @totalAmount,
        paid = @paid,
        status = @status,
        paymentMethod = @paymentMethod,
        discount = @discount,
        editReason = @editReason,
        updatedAt = GETDATE()
      WHERE id = @id
    `;
    
    await executeQuery(query, {
      id: req.params.id,
      referringDoctor: referringDoctor || null,
      referringLab: referringLab || null,
      totalAmount: totalAmount || 0,
      paid: paid || false,
      status: status || 'pending',
      paymentMethod: paymentMethod || 'cash',
      discount: discount || 0,
      editReason: editReason || null
    });
    
    const result = await executeQuery('SELECT * FROM visits WHERE id = @id', { id: req.params.id });
    res.json(result[0]);
  } catch (error) {
    console.error('Error updating visit:', error);
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/visits/:id/tests/:testId/result - Update test result
router.put('/:id/tests/:testId/result', async (req, res) => {
  try {
    const { result: testResult, numericResult, flag, comment, completedAt } = req.body;
    
    await executeQuery(`
      UPDATE visit_tests SET
        result = @result,
        numericResult = @numericResult,
        flag = @flag,
        comment = @comment,
        completedAt = @completedAt
      WHERE id = @id AND visitId = @visitId
    `, {
      id: req.params.testId,
      visitId: req.params.id,
      result: testResult || null,
      numericResult: numericResult || null,
      flag: flag || null,
      comment: comment || null,
      completedAt: completedAt || new Date().toISOString()
    });
    
    // Check if all tests are completed
    const allTests = await executeQuery(`
      SELECT COUNT(*) as total, COUNT(completedAt) as completed
      FROM visit_tests WHERE visitId = @visitId
    `, { visitId: req.params.id });
    
    if (allTests[0].total === allTests[0].completed) {
      await executeQuery(`UPDATE visits SET status = 'completed' WHERE id = @id`, { id: req.params.id });
    } else {
      await executeQuery(`UPDATE visits SET status = 'in_progress' WHERE id = @id`, { id: req.params.id });
    }
    
    res.json({ success: true });
  } catch (error) {
    console.error('Error updating test result:', error);
    res.status(500).json({ error: error.message });
  }
});

// DELETE /api/visits/:id - Delete visit
router.delete('/:id', async (req, res) => {
  try {
    // Delete visit tests first
    await executeQuery('DELETE FROM visit_test_results WHERE visitTestId IN (SELECT id FROM visit_tests WHERE visitId = @visitId)', { visitId: req.params.id });
    await executeQuery('DELETE FROM culture_sensitivity WHERE visitTestId IN (SELECT id FROM visit_tests WHERE visitId = @visitId)', { visitId: req.params.id });
    await executeQuery('DELETE FROM visit_tests WHERE visitId = @visitId', { visitId: req.params.id });
    await executeQuery('DELETE FROM visit_nursing_services WHERE visitId = @visitId', { visitId: req.params.id });
    
    // Delete visit
    await executeQuery('DELETE FROM visits WHERE id = @id', { id: req.params.id });
    
    res.json({ success: true, message: 'Visit deleted successfully' });
  } catch (error) {
    console.error('Error deleting visit:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;