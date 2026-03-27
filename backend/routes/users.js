/**
 * Users Routes
 * Handles user CRUD operations
 */

const express = require('express');
const router = express.Router();
const { executeQuery } = require('../config/db');
const { v4: uuidv4 } = require('uuid');

// GET /api/users - Get all users
router.get('/', async (req, res) => {
  try {
    const result = await executeQuery('SELECT id, username, fullName, role, photo, permissions, createdAt FROM users ORDER BY username');
    
    // Parse permissions
    const users = result.map(user => ({
      ...user,
      permissions: user.permissions ? JSON.parse(user.permissions) : null
    }));
    
    res.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/users/:id - Get user by ID
router.get('/:id', async (req, res) => {
  try {
    const result = await executeQuery(
      'SELECT id, username, fullName, role, photo, permissions, createdAt FROM users WHERE id = @id',
      { id: req.params.id }
    );
    
    if (result.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const user = result[0];
    user.permissions = user.permissions ? JSON.parse(user.permissions) : null;
    
    res.json(user);
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST /api/users - Create new user
router.post('/', async (req, res) => {
  try {
    const { username, password, fullName, role, photo, permissions } = req.body;
    
    // Check if username exists
    const existing = await executeQuery('SELECT id FROM users WHERE username = @username', { username });
    if (existing.length > 0) {
      return res.status(400).json({ error: 'Username already exists' });
    }
    
    const id = uuidv4();
    
    await executeQuery(`
      INSERT INTO users (id, username, password, fullName, role, photo, permissions, createdAt)
      VALUES (@id, @username, @password, @fullName, @role, @photo, @permissions, GETDATE())
    `, {
      id, username, password, fullName: fullName || null, role: role || 'user',
      photo: photo || null, permissions: permissions ? JSON.stringify(permissions) : null
    });
    
    const result = await executeQuery(
      'SELECT id, username, fullName, role, photo, permissions FROM users WHERE id = @id',
      { id }
    );
    res.status(201).json(result[0]);
  } catch (error) {
    console.error('Error creating user:', error);
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/users/:id - Update user
router.put('/:id', async (req, res) => {
  try {
    const { fullName, role, photo, permissions, password } = req.body;
    
    let query, params;
    
    if (password) {
      query = `
        UPDATE users SET
          fullName = @fullName, role = @role, photo = @photo,
          permissions = @permissions, password = @password, updatedAt = GETDATE()
        WHERE id = @id
      `;
      params = {
        id: req.params.id, fullName: fullName || null, role: role || 'user',
        photo: photo || null, permissions: permissions ? JSON.stringify(permissions) : null,
        password
      };
    } else {
      query = `
        UPDATE users SET
          fullName = @fullName, role = @role, photo = @photo,
          permissions = @permissions, updatedAt = GETDATE()
        WHERE id = @id
      `;
      params = {
        id: req.params.id, fullName: fullName || null, role: role || 'user',
        photo: photo || null, permissions: permissions ? JSON.stringify(permissions) : null
      };
    }
    
    await executeQuery(query, params);
    
    const result = await executeQuery(
      'SELECT id, username, fullName, role, photo, permissions FROM users WHERE id = @id',
      { id: req.params.id }
    );
    res.json(result[0]);
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({ error: error.message });
  }
});

// DELETE /api/users/:id - Delete user
router.delete('/:id', async (req, res) => {
  try {
    // Prevent deleting the last admin
    const admins = await executeQuery("SELECT COUNT(*) as count FROM users WHERE role = 'admin'");
    const user = await executeQuery('SELECT role FROM users WHERE id = @id', { id: req.params.id });
    
    if (user.length > 0 && user[0].role === 'admin' && admins[0].count <= 1) {
      return res.status(400).json({ error: 'Cannot delete the last admin user' });
    }
    
    await executeQuery('DELETE FROM users WHERE id = @id', { id: req.params.id });
    res.json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST /api/users/login - User login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    const result = await executeQuery(
      'SELECT id, username, fullName, role, photo, permissions FROM users WHERE username = @username AND password = @password',
      { username, password }
    );
    
    if (result.length === 0) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }
    
    const user = result[0];
    user.permissions = user.permissions ? JSON.parse(user.permissions) : null;
    
    res.json(user);
  } catch (error) {
    console.error('Error during login:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;