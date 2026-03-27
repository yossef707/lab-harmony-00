/**
 * Sync Routes
 * Handles data synchronization between SQL Server and local storage
 */

const express = require('express');
const router = express.Router();
const { executeQuery } = require('../config/db');
const { v4: uuidv4 } = require('uuid');

// POST /api/sync/upload - Sync data from local storage to SQL Server
router.post('/upload', async (req, res) => {
  try {
    const { patients, visits, tests, categories, doctors, labs, inventory, users, settings } = req.body;
    const results = {
      patients: { success: 0, failed: 0 },
      visits: { success: 0, failed: 0 },
      tests: { success: 0, failed: 0 },
      categories: { success: 0, failed: 0 },
      doctors: { success: 0, failed: 0 },
      labs: { success: 0, failed: 0 },
      inventory: { success: 0, failed: 0 },
      users: { success: 0, failed: 0 },
      settings: { success: false, error: null }
    };

    // Sync categories
    if (categories && categories.length > 0) {
      for (const cat of categories) {
        try {
          const existing = await executeQuery('SELECT id FROM categories WHERE id = @id', { id: cat.id });
          if (existing.length === 0) {
            await executeQuery(`
              INSERT INTO categories (id, name, color, createdAt)
              VALUES (@id, @name, @color, GETDATE())
            `, { id: cat.id, name: cat.name, color: cat.color || '#3b82f6' });
          }
          results.categories.success++;
        } catch (e) {
          results.categories.failed++;
        }
      }
    }

    // Sync tests
    if (tests && tests.length > 0) {
      for (const test of tests) {
        try {
          const existing = await executeQuery('SELECT id FROM tests WHERE id = @id', { id: test.id });
          if (existing.length === 0) {
            await executeQuery(`
              INSERT INTO tests (id, code, name, price, unit, normalRange, normalMin, normalMax,
                categoryId, isProfile, profileTests, testType, createdAt)
              VALUES (@id, @code, @name, @price, @unit, @normalRange, @normalMin, @normalMax,
                @categoryId, @isProfile, @profileTests, @testType, GETDATE())
            `, {
              id: test.id, code: test.code || null, name: test.name,
              price: test.price || 0, unit: test.unit || null,
              normalRange: test.normalRange || test.referenceRange || null,
              normalMin: test.normalMin || test.referenceMin || null,
              normalMax: test.normalMax || test.referenceMax || null,
              categoryId: test.categoryId || null, isProfile: test.isProfile || false,
              profileTests: test.profileTests ? JSON.stringify(test.profileTests) : null,
              testType: test.testType || 'numeric'
            });
          }
          results.tests.success++;
        } catch (e) {
          results.tests.failed++;
        }
      }
    }

    // Sync patients
    if (patients && patients.length > 0) {
      for (const patient of patients) {
        try {
          const existing = await executeQuery('SELECT id FROM patients WHERE id = @id', { id: patient.id });
          if (existing.length === 0) {
            await executeQuery(`
              INSERT INTO patients (id, name, age, gender, title, phone, job, createdAt)
              VALUES (@id, @name, @age, @gender, @title, @phone, @job, GETDATE())
            `, {
              id: patient.id, name: patient.name, age: patient.age || null,
              gender: patient.gender || null, title: patient.title || null,
              phone: patient.phone || null, job: patient.job || null
            });
          }
          results.patients.success++;
        } catch (e) {
          results.patients.failed++;
        }
      }
    }

    // Sync doctors
    if (doctors && doctors.length > 0) {
      for (const doctor of doctors) {
        try {
          const existing = await executeQuery('SELECT id FROM doctors WHERE id = @id', { id: doctor.id });
          if (existing.length === 0) {
            await executeQuery(`
              INSERT INTO doctors (id, name, specialty, phone, hospital, ticketPrice, commissionPercentage, createdAt)
              VALUES (@id, @name, @specialty, @phone, @hospital, @ticketPrice, @commissionPercentage, GETDATE())
            `, {
              id: doctor.id, name: doctor.name, specialty: doctor.specialty || null,
              phone: doctor.phone || null, hospital: doctor.hospital || null,
              ticketPrice: doctor.ticketPrice || 0, commissionPercentage: doctor.commissionPercentage || 0
            });
          }
          results.doctors.success++;
        } catch (e) {
          results.doctors.failed++;
        }
      }
    }

    // Sync labs
    if (labs && labs.length > 0) {
      for (const lab of labs) {
        try {
          const existing = await executeQuery('SELECT id FROM external_labs WHERE id = @id', { id: lab.id });
          if (existing.length === 0) {
            await executeQuery(`
              INSERT INTO external_labs (id, name, address, phone, contactPerson, createdAt)
              VALUES (@id, @name, @address, @phone, @contactPerson, GETDATE())
            `, {
              id: lab.id, name: lab.name, address: lab.address || null,
              phone: lab.phone || null, contactPerson: lab.contactPerson || null
            });
          }
          results.labs.success++;
        } catch (e) {
          results.labs.failed++;
        }
      }
    }

    // Sync inventory
    if (inventory && inventory.length > 0) {
      for (const item of inventory) {
        try {
          const existing = await executeQuery('SELECT id FROM inventory WHERE id = @id', { id: item.id });
          if (existing.length === 0) {
            await executeQuery(`
              INSERT INTO inventory (id, name, category, quantity, minQuantity, unit, supplier, createdAt)
              VALUES (@id, @name, @category, @quantity, @minQuantity, @unit, @supplier, GETDATE())
            `, {
              id: item.id, name: item.name, category: item.category || null,
              quantity: item.quantity || 0, minQuantity: item.minQuantity || 0,
              unit: item.unit || null, supplier: item.supplier || null
            });
          }
          results.inventory.success++;
        } catch (e) {
          results.inventory.failed++;
        }
      }
    }

    // Sync users
    if (users && users.length > 0) {
      for (const user of users) {
        try {
          const existing = await executeQuery('SELECT id FROM users WHERE id = @id', { id: user.id });
          if (existing.length === 0) {
            await executeQuery(`
              INSERT INTO users (id, username, password, fullName, role, permissions, createdAt)
              VALUES (@id, @username, @password, @fullName, @role, @permissions, GETDATE())
            `, {
              id: user.id, username: user.username, password: user.password || '',
              fullName: user.fullName || null, role: user.role || 'user',
              permissions: user.permissions ? JSON.stringify(user.permissions) : null
            });
          }
          results.users.success++;
        } catch (e) {
          results.users.failed++;
        }
      }
    }

    // Sync settings
    if (settings) {
      try {
        const existing = await executeQuery('SELECT id FROM settings WHERE id = 1');
        if (existing.length === 0) {
          await executeQuery(`
            INSERT INTO settings (id, labName, labAddress, labPhone, doctorName, updatedAt)
            VALUES (1, @labName, @labAddress, @labPhone, @doctorName, GETDATE())
          `, {
            labName: settings.labName || 'Medical Laboratory',
            labAddress: settings.labAddress || null,
            labPhone: settings.labPhone || null,
            doctorName: settings.doctorName || null
          });
        } else {
          await executeQuery(`
            UPDATE settings SET
              labName = @labName,
              labAddress = @labAddress,
              labPhone = @labPhone,
              doctorName = @doctorName,
              updatedAt = GETDATE()
            WHERE id = 1
          `, {
            labName: settings.labName || 'Medical Laboratory',
            labAddress: settings.labAddress || null,
            labPhone: settings.labPhone || null,
            doctorName: settings.doctorName || null
          });
        }
        results.settings.success = true;
      } catch (e) {
        results.settings.error = e.message;
      }
    }

    res.json({
      success: true,
      message: 'Sync completed',
      results
    });
  } catch (error) {
    console.error('Error during sync:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/sync/download - Download all data from SQL Server
router.get('/download', async (req, res) => {
  try {
    const [patients, visits, tests, categories, doctors, labs, inventory, users, settings] = await Promise.all([
      executeQuery('SELECT * FROM patients'),
      executeQuery(`
        SELECT v.*, p.name as patientName 
        FROM visits v 
        LEFT JOIN patients p ON v.patientId = p.id
      `),
      executeQuery('SELECT * FROM tests'),
      executeQuery('SELECT * FROM categories'),
      executeQuery('SELECT id, name, specialty, phone, hospital, ticketPrice, commissionPercentage FROM doctors'),
      executeQuery('SELECT * FROM external_labs'),
      executeQuery('SELECT * FROM inventory'),
      executeQuery('SELECT id, username, fullName, role, photo, permissions FROM users'),
      executeQuery('SELECT * FROM settings WHERE id = 1')
    ]);

    // Get visit tests
    const visitTests = await executeQuery('SELECT * FROM visit_tests');
    const visitTestResults = await executeQuery('SELECT * FROM visit_test_results');

    res.json({
      patients,
      visits,
      visitTests,
      visitTestResults,
      tests,
      categories,
      doctors,
      labs,
      inventory,
      users,
      settings: settings.length > 0 ? settings[0] : null,
      exportedAt: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error downloading data:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;