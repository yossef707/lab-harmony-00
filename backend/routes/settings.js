/**
 * Settings Routes
 * Handles lab settings operations
 */

const express = require('express');
const router = express.Router();
const { executeQuery } = require('../config/db');

// GET /api/settings - Get all settings
router.get('/', async (req, res) => {
  try {
    const result = await executeQuery('SELECT * FROM settings WHERE id = 1');
    if (result.length === 0) {
      return res.json({});
    }
    
    const settings = result[0];
    // Parse JSON fields
    const jsonFields = ['reportColorScheme', 'sqlParameterMapping'];
    jsonFields.forEach(field => {
      if (settings[field] && typeof settings[field] === 'string') {
        try {
          settings[field] = JSON.parse(settings[field]);
        } catch (e) {
          settings[field] = null;
        }
      }
    });
    
    res.json(settings);
  } catch (error) {
    console.error('Error fetching settings:', error);
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/settings - Update settings
router.put('/', async (req, res) => {
  try {
    const data = req.body;
    
    const query = `
      UPDATE settings SET
        labName = @labName,
        labLogo = @labLogo,
        labAddress = @labAddress,
        labPhone = @labPhone,
        doctorSignature = @doctorSignature,
        doctorName = @doctorName,
        loginWelcomeTitle = @loginWelcomeTitle,
        loginWelcomeSubtitle = @loginWelcomeSubtitle,
        loginTagline = @loginTagline,
        reportLogoPosition = @reportLogoPosition,
        reportHeaderFontSize = @reportHeaderFontSize,
        reportLabNameFontSize = @reportLabNameFontSize,
        reportDoctorPosition = @reportDoctorPosition,
        printMode = @printMode,
        reportLogoHeight = @reportLogoHeight,
        hidePatientNameInHeader = @hidePatientNameInHeader,
        navMode = @navMode,
        homeScreenBackground = @homeScreenBackground,
        backupPath = @backupPath,
        autoBackup = @autoBackup,
        userPercentage = @userPercentage,
        doctorPercentage = @doctorPercentage,
        sqlServer = @sqlServer,
        sqlDatabase = @sqlDatabase,
        sqlUsername = @sqlUsername,
        sqlPassword = @sqlPassword,
        useLocalStorage = @useLocalStorage,
        updatedAt = GETDATE()
      WHERE id = 1
    `;
    
    await executeQuery(query, {
      labName: data.labName || 'Medical Laboratory',
      labLogo: data.labLogo || null,
      labAddress: data.labAddress || '',
      labPhone: data.labPhone || null,
      doctorSignature: data.doctorSignature || null,
      doctorName: data.doctorName || null,
      loginWelcomeTitle: data.loginWelcomeTitle || null,
      loginWelcomeSubtitle: data.loginWelcomeSubtitle || null,
      loginTagline: data.loginTagline || null,
      reportLogoPosition: data.reportLogoPosition || 'left',
      reportHeaderFontSize: data.reportHeaderFontSize || 12,
      reportLabNameFontSize: data.reportLabNameFontSize || 16,
      reportDoctorPosition: data.reportDoctorPosition || 'left',
      printMode: data.printMode || 'color',
      reportLogoHeight: data.reportLogoHeight || 60,
      hidePatientNameInHeader: data.hidePatientNameInHeader || false,
      navMode: data.navMode || 'sidebar',
      homeScreenBackground: data.homeScreenBackground || null,
      backupPath: data.backupPath || null,
      autoBackup: data.autoBackup || false,
      userPercentage: data.userPercentage || 0,
      doctorPercentage: data.doctorPercentage || 0,
      sqlServer: data.sqlServer || null,
      sqlDatabase: data.sqlDatabase || null,
      sqlUsername: data.sqlUsername || null,
      sqlPassword: data.sqlPassword || null,
      useLocalStorage: data.useLocalStorage !== undefined ? data.useLocalStorage : true
    });
    
    res.json({ success: true, message: 'Settings updated successfully' });
  } catch (error) {
    console.error('Error updating settings:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/settings/connection-status - Check database connection
router.get('/connection-status', async (req, res) => {
  try {
    const result = await executeQuery('SELECT GETDATE() AS serverTime, DB_NAME() AS databaseName');
    res.json({
      success: true,
      status: 'connected',
      serverTime: result[0].serverTime,
      databaseName: result[0].databaseName
    });
  } catch (error) {
    res.json({
      success: false,
      status: 'error',
      error: error.message
    });
  }
});

// GET /api/settings/databases - List available databases
router.get('/databases', async (req, res) => {
  try {
    const result = await executeQuery('SELECT name FROM sys.databases WHERE name NOT IN (\'master\', \'tempdb\', \'model\', \'msdb\') ORDER BY name');
    res.json(result.map(r => r.name));
  } catch (error) {
    console.error('Error fetching databases:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;