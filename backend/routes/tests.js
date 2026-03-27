/**
 * Tests Routes
 * Handles test CRUD operations
 */

const express = require('express');
const router = express.Router();
const { executeQuery } = require('../config/db');
const { v4: uuidv4 } = require('uuid');

// GET /api/tests - Get all tests
router.get('/', async (req, res) => {
  try {
    const { categoryId, search } = req.query;
    
    let query = 'SELECT * FROM tests WHERE 1=1';
    const params = {};
    
    if (categoryId) {
      query += ' AND categoryId = @categoryId';
      params.categoryId = categoryId;
    }
    
    if (search) {
      query += ' AND (name LIKE @search OR code LIKE @search)';
      params.search = `%${search}%`;
    }
    
    query += ' ORDER BY name';
    
    const result = await executeQuery(query, params);
    
    // Parse JSON fields
    const tests = result.map(test => ({
      ...test,
      profileTests: test.profileTests ? JSON.parse(test.profileTests) : null,
      comments: test.comments ? JSON.parse(test.comments) : null,
      resultOptions: test.resultOptions ? JSON.parse(test.resultOptions) : null,
      dropdownOptions: test.dropdownOptions ? JSON.parse(test.dropdownOptions) : null,
      autoCalculate: test.autoCalculate ? JSON.parse(test.autoCalculate) : null,
      linkedInventoryIds: test.linkedInventoryIds ? JSON.parse(test.linkedInventoryIds) : null,
      antibiotics: test.antibiotics ? JSON.parse(test.antibiotics) : null,
      subTestOrder: test.subTestOrder ? JSON.parse(test.subTestOrder) : null
    }));
    
    res.json(tests);
  } catch (error) {
    console.error('Error fetching tests:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/tests/:id - Get test by ID
router.get('/:id', async (req, res) => {
  try {
    const result = await executeQuery('SELECT * FROM tests WHERE id = @id', { id: req.params.id });
    
    if (result.length === 0) {
      return res.status(404).json({ error: 'Test not found' });
    }
    
    const test = result[0];
    // Parse JSON fields
    test.profileTests = test.profileTests ? JSON.parse(test.profileTests) : null;
    test.comments = test.comments ? JSON.parse(test.comments) : null;
    test.resultOptions = test.resultOptions ? JSON.parse(test.resultOptions) : null;
    test.dropdownOptions = test.dropdownOptions ? JSON.parse(test.dropdownOptions) : null;
    test.autoCalculate = test.autoCalculate ? JSON.parse(test.autoCalculate) : null;
    
    res.json(test);
  } catch (error) {
    console.error('Error fetching test:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST /api/tests - Create new test
router.post('/', async (req, res) => {
  try {
    const {
      code, name, price, unit, normalRange, normalMin, normalMax,
      categoryId, isProfile, profileTests, comments, resultOptions,
      defaultValue, subTestOrder, linkedInventoryIds, antibiotics,
      isiValue, controlPT, hbPercentMultiplier, isTitleOnly, testType,
      dropdownOptions, autoCalculate
    } = req.body;
    
    const id = uuidv4();
    
    const query = `
      INSERT INTO tests (
        id, code, name, price, unit, normalRange, normalMin, normalMax,
        categoryId, isProfile, profileTests, comments, resultOptions,
        defaultValue, subTestOrder, linkedInventoryIds, antibiotics,
        isiValue, controlPT, hbPercentMultiplier, isTitleOnly, testType,
        dropdownOptions, autoCalculate, createdAt
      )
      VALUES (
        @id, @code, @name, @price, @unit, @normalRange, @normalMin, @normalMax,
        @categoryId, @isProfile, @profileTests, @comments, @resultOptions,
        @defaultValue, @subTestOrder, @linkedInventoryIds, @antibiotics,
        @isiValue, @controlPT, @hbPercentMultiplier, @isTitleOnly, @testType,
        @dropdownOptions, @autoCalculate, GETDATE()
      )
    `;
    
    await executeQuery(query, {
      id,
      code: code || null,
      name,
      price: price || 0,
      unit: unit || null,
      normalRange: normalRange || null,
      normalMin: normalMin || null,
      normalMax: normalMax || null,
      categoryId: categoryId || null,
      isProfile: isProfile || false,
      profileTests: profileTests ? JSON.stringify(profileTests) : null,
      comments: comments ? JSON.stringify(comments) : null,
      resultOptions: resultOptions ? JSON.stringify(resultOptions) : null,
      defaultValue: defaultValue || null,
      subTestOrder: subTestOrder ? JSON.stringify(subTestOrder) : null,
      linkedInventoryIds: linkedInventoryIds ? JSON.stringify(linkedInventoryIds) : null,
      antibiotics: antibiotics ? JSON.stringify(antibiotics) : null,
      isiValue: isiValue || null,
      controlPT: controlPT || null,
      hbPercentMultiplier: hbPercentMultiplier || null,
      isTitleOnly: isTitleOnly || false,
      testType: testType || 'numeric',
      dropdownOptions: dropdownOptions ? JSON.stringify(dropdownOptions) : null,
      autoCalculate: autoCalculate ? JSON.stringify(autoCalculate) : null
    });
    
    const result = await executeQuery('SELECT * FROM tests WHERE id = @id', { id });
    res.status(201).json(result[0]);
  } catch (error) {
    console.error('Error creating test:', error);
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/tests/:id - Update test
router.put('/:id', async (req, res) => {
  try {
    const {
      code, name, price, unit, normalRange, normalMin, normalMax,
      categoryId, isProfile, profileTests, comments, resultOptions,
      defaultValue, subTestOrder, linkedInventoryIds, antibiotics,
      isiValue, controlPT, hbPercentMultiplier, isTitleOnly, testType,
      dropdownOptions, autoCalculate
    } = req.body;
    
    const query = `
      UPDATE tests SET
        code = @code,
        name = @name,
        price = @price,
        unit = @unit,
        normalRange = @normalRange,
        normalMin = @normalMin,
        normalMax = @normalMax,
        categoryId = @categoryId,
        isProfile = @isProfile,
        profileTests = @profileTests,
        comments = @comments,
        resultOptions = @resultOptions,
        defaultValue = @defaultValue,
        subTestOrder = @subTestOrder,
        linkedInventoryIds = @linkedInventoryIds,
        antibiotics = @antibiotics,
        isiValue = @isiValue,
        controlPT = @controlPT,
        hbPercentMultiplier = @hbPercentMultiplier,
        isTitleOnly = @isTitleOnly,
        testType = @testType,
        dropdownOptions = @dropdownOptions,
        autoCalculate = @autoCalculate,
        updatedAt = GETDATE()
      WHERE id = @id
    `;
    
    await executeQuery(query, {
      id: req.params.id,
      code: code || null,
      name,
      price: price || 0,
      unit: unit || null,
      normalRange: normalRange || null,
      normalMin: normalMin || null,
      normalMax: normalMax || null,
      categoryId: categoryId || null,
      isProfile: isProfile || false,
      profileTests: profileTests ? JSON.stringify(profileTests) : null,
      comments: comments ? JSON.stringify(comments) : null,
      resultOptions: resultOptions ? JSON.stringify(resultOptions) : null,
      defaultValue: defaultValue || null,
      subTestOrder: subTestOrder ? JSON.stringify(subTestOrder) : null,
      linkedInventoryIds: linkedInventoryIds ? JSON.stringify(linkedInventoryIds) : null,
      antibiotics: antibiotics ? JSON.stringify(antibiotics) : null,
      isiValue: isiValue || null,
      controlPT: controlPT || null,
      hbPercentMultiplier: hbPercentMultiplier || null,
      isTitleOnly: isTitleOnly || false,
      testType: testType || 'numeric',
      dropdownOptions: dropdownOptions ? JSON.stringify(dropdownOptions) : null,
      autoCalculate: autoCalculate ? JSON.stringify(autoCalculate) : null
    });
    
    const result = await executeQuery('SELECT * FROM tests WHERE id = @id', { id: req.params.id });
    res.json(result[0]);
  } catch (error) {
    console.error('Error updating test:', error);
    res.status(500).json({ error: error.message });
  }
});

// DELETE /api/tests/:id - Delete test
router.delete('/:id', async (req, res) => {
  try {
    // Check if test is used in any visits
    const visits = await executeQuery(
      'SELECT COUNT(*) as count FROM visit_tests WHERE testId = @testId',
      { testId: req.params.id }
    );
    
    if (visits[0].count > 0) {
      return res.status(400).json({ error: 'Cannot delete test that is used in visits' });
    }
    
    await executeQuery('DELETE FROM tests WHERE id = @id', { id: req.params.id });
    res.json({ success: true, message: 'Test deleted successfully' });
  } catch (error) {
    console.error('Error deleting test:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;