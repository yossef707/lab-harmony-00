/**
 * Logs Routes
 * Handles system logs CRUD operations
 */

const express = require('express');
const router = express.Router();
const { executeQuery } = require('../config/db');
const { v4: uuidv4 } = require('uuid');

// GET /api/logs - Get all logs
router.get('/', async (req, res) => {
  try {
    const { type, action, limit = 100, offset = 0, startDate, endDate } = req.query;
    
    let query = 'SELECT * FROM logs WHERE 1=1';
    const params = { limit: parseInt(limit), offset: parseInt(offset) };
    
    if (type) {
      query += ' AND type = @type';
      params.type = type;
    }
    
    if (action) {
      query += ' AND action = @action';
      params.action = action;
    }
    
    if (startDate) {
      query += ' AND timestamp >= @startDate';
      params.startDate = startDate;
    }
    
    if (endDate) {
      query += ' AND timestamp <= @endDate';
      params.endDate = endDate;
    }
    
    query += ' ORDER BY timestamp DESC OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY';
    
    const result = await executeQuery(query, params);
    
    // Parse details
    const logs = result.map(log => ({
      ...log,
      details: log.details ? JSON.parse(log.details) : null
    }));
    
    res.json(logs);
  } catch (error) {
    console.error('Error fetching logs:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/logs/:id - Get log by ID
router.get('/:id', async (req, res) => {
  try {
    const result = await executeQuery('SELECT * FROM logs WHERE id = @id', { id: req.params.id });
    
    if (result.length === 0) {
      return res.status(404).json({ error: 'Log not found' });
    }
    
    const log = result[0];
    log.details = log.details ? JSON.parse(log.details) : null;
    
    res.json(log);
  } catch (error) {
    console.error('Error fetching log:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST /api/logs - Create new log
router.post('/', async (req, res) => {
  try {
    const { type, action, itemName, itemId, userId, userName, reason, details, amount, affectedIncome } = req.body;
    const id = uuidv4();
    
    await executeQuery(`
      INSERT INTO logs (id, type, action, itemName, itemId, userId, userName, timestamp, reason, details, amount, affectedIncome)
      VALUES (@id, @type, @action, @itemName, @itemId, @userId, @userName, GETDATE(), @reason, @details, @amount, @affectedIncome)
    `, {
      id, type, action, itemName: itemName || null, itemId: itemId || null,
      userId: userId || null, userName: userName || null, reason: reason || null,
      details: details ? JSON.stringify(details) : null, amount: amount || null,
      affectedIncome: affectedIncome || false
    });
    
    const result = await executeQuery('SELECT * FROM logs WHERE id = @id', { id });
    res.status(201).json(result[0]);
  } catch (error) {
    console.error('Error creating log:', error);
    res.status(500).json({ error: error.message });
  }
});

// DELETE /api/logs/:id - Delete log
router.delete('/:id', async (req, res) => {
  try {
    await executeQuery('DELETE FROM logs WHERE id = @id', { id: req.params.id });
    res.json({ success: true, message: 'Log deleted successfully' });
  } catch (error) {
    console.error('Error deleting log:', error);
    res.status(500).json({ error: error.message });
  }
});

// DELETE /api/logs/clear/all - Clear all logs
router.delete('/clear/all', async (req, res) => {
  try {
    await executeQuery('DELETE FROM logs');
    res.json({ success: true, message: 'All logs cleared successfully' });
  } catch (error) {
    console.error('Error clearing logs:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/logs/stats/summary - Get log statistics
router.get('/stats/summary', async (req, res) => {
  try {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    
    const stats = await executeQuery(`
      SELECT 
        COUNT(*) as totalLogs,
        SUM(CASE WHEN type = 'patient' THEN 1 ELSE 0 END) as patientLogs,
        SUM(CASE WHEN type = 'visit' THEN 1 ELSE 0 END) as visitLogs,
        SUM(CASE WHEN action = 'delete' THEN 1 ELSE 0 END) as deleteActions,
        SUM(CASE WHEN action = 'edit' THEN 1 ELSE 0 END) as editActions,
        SUM(CASE WHEN affectedIncome = 1 THEN amount ELSE 0 END) as totalAffectedAmount
      FROM logs
      WHERE timestamp >= @todayStart
    `, { todayStart });
    
    res.json(stats[0]);
  } catch (error) {
    console.error('Error fetching log stats:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;