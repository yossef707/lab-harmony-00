/**
 * Database Configuration for SQL Server
 * Uses mssql package for connection pooling
 */

const sql = require('mssql');
require('dotenv').config();

// Database configuration
const dbConfig = {
  server: process.env.DB_SERVER || 'localhost\\SQLEXPRESS',
  database: process.env.DB_DATABASE || 'LabHarmony',
  user: process.env.DB_USER || 'sa',
  password: process.env.DB_PASSWORD || '',
  port: parseInt(process.env.DB_PORT) || 1433,
  options: {
    encrypt: false, // Set to true for Azure
    trustServerCertificate: true, // Set to true for local development
    enableArithAbort: true,
    useUTC: false
  },
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000
  }
};

// Connection pool
let pool = null;
let connectionStatus = 'disconnected';

/**
 * Initialize database connection
 */
async function initializePool() {
  try {
    if (!pool) {
      pool = await new sql.ConnectionPool(dbConfig).connect();
      connectionStatus = 'connected';
      console.log('✅ SQL Server connected successfully');
      
      pool.on('error', err => {
        console.error('❌ Connection pool error:', err);
        connectionStatus = 'error';
        pool = null;
      });
    }
    return pool;
  } catch (error) {
    console.error('❌ Failed to connect to SQL Server:', error.message);
    connectionStatus = 'error';
    throw error;
  }
}

/**
 * Get connection pool
 */
function getPool() {
  return pool;
}

/**
 * Get connection status
 */
function getConnectionStatus() {
  return connectionStatus;
}

/**
 * Execute a query
 * @param {string} query - SQL query
 * @param {object} params - Parameters for the query
 */
async function executeQuery(query, params = {}) {
  try {
    if (!pool) {
      await initializePool();
    }
    
    const request = pool.request();
    
    // Add parameters to request
    for (const [key, value] of Object.entries(params)) {
      if (value === null || value === undefined) {
        request.input(key, sql.VarChar, null);
      } else if (typeof value === 'number') {
        if (Number.isInteger(value)) {
          request.input(key, sql.Int, value);
        } else {
          request.input(key, sql.Decimal(10, 2), value);
        }
      } else if (typeof value === 'boolean') {
        request.input(key, sql.Bit, value);
      } else if (value instanceof Date) {
        request.input(key, sql.DateTime, value);
      } else {
        request.input(key, sql.NVarChar(sql.MAX), value);
      }
    }
    
    const result = await request.query(query);
    return result.recordset;
  } catch (error) {
    console.error('Query error:', error.message);
    throw error;
  }
}

/**
 * Execute a stored procedure
 * @param {string} procName - Procedure name
 * @param {object} params - Parameters for the procedure
 */
async function executeProcedure(procName, params = {}) {
  try {
    if (!pool) {
      await initializePool();
    }
    
    const request = pool.request();
    
    // Add parameters
    for (const [key, value] of Object.entries(params)) {
      if (value === null || value === undefined) {
        request.input(key, sql.VarChar, null);
      } else if (typeof value === 'number') {
        if (Number.isInteger(value)) {
          request.input(key, sql.Int, value);
        } else {
          request.input(key, sql.Decimal(10, 2), value);
        }
      } else if (typeof value === 'boolean') {
        request.input(key, sql.Bit, value);
      } else if (value instanceof Date) {
        request.input(key, sql.DateTime, value);
      } else {
        request.input(key, sql.NVarChar(sql.MAX), value);
      }
    }
    
    const result = await request.execute(procName);
    return result.recordset;
  } catch (error) {
    console.error('Procedure error:', error.message);
    throw error;
  }
}

/**
 * Test database connection
 */
async function testConnection() {
  try {
    const result = await executeQuery('SELECT GETDATE() AS serverTime, DB_NAME() AS databaseName');
    return {
      success: true,
      status: 'connected',
      serverTime: result[0].serverTime,
      databaseName: result[0].databaseName
    };
  } catch (error) {
    return {
      success: false,
      status: 'error',
      error: error.message
    };
  }
}

/**
 * Close connection pool
 */
async function closePool() {
  try {
    if (pool) {
      await pool.close();
      pool = null;
      connectionStatus = 'disconnected';
      console.log('SQL Server connection closed');
    }
  } catch (error) {
    console.error('Error closing connection:', error.message);
  }
}

// SQL types for external use
const sqlTypes = {
  Int: sql.Int,
  BigInt: sql.BigInt,
  Decimal: sql.Decimal,
  Float: sql.Float,
  Bit: sql.Bit,
  VarChar: sql.VarChar,
  NVarChar: sql.NVarChar,
  Text: sql.Text,
  NText: sql.NText,
  DateTime: sql.DateTime,
  Date: sql.Date,
  Time: sql.Time,
  UniqueIdentifier: sql.UniqueIdentifier
};

module.exports = {
  initializePool,
  getPool,
  getConnectionStatus,
  executeQuery,
  executeProcedure,
  testConnection,
  closePool,
  sql,
  sqlTypes
};