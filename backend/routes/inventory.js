/**
 * Inventory Routes
 * Handles inventory and transactions CRUD operations
 */

const express = require('express');
const router = express.Router();
const { executeQuery } = require('../config/db');
const { v4: uuidv4 } = require('uuid');

// GET /api/inventory - Get all inventory items
router.get('/', async (req, res) => {
  try {
    const { category, lowStock } = req.query;
    
    let query = 'SELECT * FROM inventory WHERE 1=1';
    const params = {};
    
    if (category) {
      query += ' AND category = @category';
      params.category = category;
    }
    
    if (lowStock === 'true') {
      query += ' AND quantity <= minQuantity';
    }
    
    query += ' ORDER BY name';
    
    const result = await executeQuery(query, params);
    
    // Parse JSON fields
    const items = result.map(item => ({
      ...item,
      linkedTestIds: item.linkedTestIds ? JSON.parse(item.linkedTestIds) : null
    }));
    
    res.json(items);
  } catch (error) {
    console.error('Error fetching inventory:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/inventory/:id - Get inventory item by ID
router.get('/:id', async (req, res) => {
  try {
    const result = await executeQuery('SELECT * FROM inventory WHERE id = @id', { id: req.params.id });
    
    if (result.length === 0) {
      return res.status(404).json({ error: 'Inventory item not found' });
    }
    
    const item = result[0];
    item.linkedTestIds = item.linkedTestIds ? JSON.parse(item.linkedTestIds) : null;
    
    res.json(item);
  } catch (error) {
    console.error('Error fetching inventory item:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST /api/inventory - Create new inventory item
router.post('/', async (req, res) => {
  try {
    const { name, category, quantity, minQuantity, unit, supplier, linkedTestIds, initialQuantity } = req.body;
    const id = uuidv4();
    
    await executeQuery(`
      INSERT INTO inventory (id, name, category, quantity, minQuantity, unit, supplier, linkedTestIds, initialQuantity, createdAt)
      VALUES (@id, @name, @category, @quantity, @minQuantity, @unit, @supplier, @linkedTestIds, @initialQuantity, GETDATE())
    `, {
      id, name, category: category || null, quantity: quantity || 0,
      minQuantity: minQuantity || 0, unit: unit || null, supplier: supplier || null,
      linkedTestIds: linkedTestIds ? JSON.stringify(linkedTestIds) : null,
      initialQuantity: initialQuantity || quantity || 0
    });
    
    const result = await executeQuery('SELECT * FROM inventory WHERE id = @id', { id });
    res.status(201).json(result[0]);
  } catch (error) {
    console.error('Error creating inventory item:', error);
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/inventory/:id - Update inventory item
router.put('/:id', async (req, res) => {
  try {
    const { name, category, quantity, minQuantity, unit, supplier, linkedTestIds } = req.body;
    
    await executeQuery(`
      UPDATE inventory SET
        name = @name, category = @category, quantity = @quantity,
        minQuantity = @minQuantity, unit = @unit, supplier = @supplier,
        linkedTestIds = @linkedTestIds, updatedAt = GETDATE()
      WHERE id = @id
    `, {
      id: req.params.id, name, category: category || null,
      quantity: quantity || 0, minQuantity: minQuantity || 0,
      unit: unit || null, supplier: supplier || null,
      linkedTestIds: linkedTestIds ? JSON.stringify(linkedTestIds) : null
    });
    
    const result = await executeQuery('SELECT * FROM inventory WHERE id = @id', { id: req.params.id });
    res.json(result[0]);
  } catch (error) {
    console.error('Error updating inventory item:', error);
    res.status(500).json({ error: error.message });
  }
});

// DELETE /api/inventory/:id - Delete inventory item
router.delete('/:id', async (req, res) => {
  try {
    // Delete transactions first
    await executeQuery('DELETE FROM inventory_transactions WHERE inventoryId = @inventoryId', { inventoryId: req.params.id });
    await executeQuery('DELETE FROM inventory WHERE id = @id', { id: req.params.id });
    res.json({ success: true, message: 'Inventory item deleted successfully' });
  } catch (error) {
    console.error('Error deleting inventory item:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/inventory/:id/transactions - Get transactions for an item
router.get('/:id/transactions', async (req, res) => {
  try {
    const result = await executeQuery(`
      SELECT * FROM inventory_transactions 
      WHERE inventoryId = @inventoryId 
      ORDER BY date DESC
    `, { inventoryId: req.params.id });
    res.json(result);
  } catch (error) {
    console.error('Error fetching transactions:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST /api/inventory/:id/transactions - Add transaction
router.post('/:id/transactions', async (req, res) => {
  try {
    const { type, amount, reason, visitId } = req.body;
    const id = uuidv4();
    
    await executeQuery(`
      INSERT INTO inventory_transactions (id, inventoryId, type, amount, reason, date, visitId, createdAt)
      VALUES (@id, @inventoryId, @type, @amount, @reason, GETDATE(), @visitId, GETDATE())
    `, {
      id, inventoryId: req.params.id, type, amount, reason: reason || null, visitId: visitId || null
    });
    
    // Update quantity
    if (type === 'income') {
      await executeQuery('UPDATE inventory SET quantity = quantity + @amount WHERE id = @id', { id: req.params.id, amount });
    } else {
      await executeQuery('UPDATE inventory SET quantity = quantity - @amount WHERE id = @id', { id: req.params.id, amount });
    }
    
    const result = await executeQuery('SELECT * FROM inventory_transactions WHERE id = @id', { id });
    res.status(201).json(result[0]);
  } catch (error) {
    console.error('Error creating transaction:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;