/**
 * Unified Storage Service
 * Handles data storage between SQL Server and local storage
 * Provides seamless fallback when SQL Server is unavailable
 */

import apiService from './api';
import { initDatabase, saveDatabase, selectAll, selectOne, runQuery, generateId } from './database';

// Types
export type StorageMode = 'sqlserver' | 'local';

interface StorageConfig {
  mode: StorageMode;
  lastSyncTime: string | null;
  sqlServerConnected: boolean;
}

const STORAGE_CONFIG_KEY = 'labharmony_storage_config';

class UnifiedStorageService {
  private config: StorageConfig;
  private initialized: boolean = false;
  private onConnectionChangeCallbacks: ((connected: boolean) => void)[] = [];

  constructor() {
    // Load config from localStorage
    const savedConfig = localStorage.getItem(STORAGE_CONFIG_KEY);
    this.config = savedConfig ? JSON.parse(savedConfig) : {
      mode: 'local' as StorageMode,
      lastSyncTime: null,
      sqlServerConnected: false
    };
  }

  // Initialize storage
  async initialize(): Promise<void> {
    if (this.initialized) return;

    // Initialize local SQLite database
    await initDatabase();

    // Check SQL Server connection
    if (this.config.mode === 'sqlserver') {
      const status = await apiService.checkConnection();
      this.config.sqlServerConnected = status.success;
      
      if (!status.success) {
        console.warn('SQL Server not available, falling back to local storage');
        // Don't change mode, just use local as fallback
      }
    }

    // Set up connection monitoring
    apiService.onConnectionStatusChange((status) => {
      const wasConnected = this.config.sqlServerConnected;
      this.config.sqlServerConnected = status.success;
      this.saveConfig();
      
      if (wasConnected !== status.success) {
        this.notifyConnectionChange(status.success);
      }
    });

    apiService.startConnectionCheck(30000); // Check every 30 seconds

    this.initialized = true;
  }

  // Get current storage mode
  getMode(): StorageMode {
    return this.config.mode;
  }

  // Set storage mode
  setMode(mode: StorageMode): void {
    this.config.mode = mode;
    this.saveConfig();
  }

  // Check if SQL Server is connected
  isSqlServerConnected(): boolean {
    return this.config.sqlServerConnected;
  }

  // Get effective storage (considers fallback)
  getEffectiveStorage(): StorageMode {
    if (this.config.mode === 'sqlserver' && !this.config.sqlServerConnected) {
      return 'local'; // Fallback to local
    }
    return this.config.mode;
  }

  // Register connection change callback
  onConnectionChange(callback: (connected: boolean) => void): void {
    this.onConnectionChangeCallbacks.push(callback);
  }

  // Notify all callbacks
  private notifyConnectionChange(connected: boolean): void {
    this.onConnectionChangeCallbacks.forEach(cb => cb(connected));
  }

  // Save config to localStorage
  private saveConfig(): void {
    localStorage.setItem(STORAGE_CONFIG_KEY, JSON.stringify(this.config));
  }

  // Sync data from local to SQL Server
  async syncToSqlServer(data: {
    patients: any[];
    visits: any[];
    tests: any[];
    categories: any[];
    doctors: any[];
    labs: any[];
    inventory: any[];
    users: any[];
    settings: any;
  }): Promise<{ success: boolean; results?: any; error?: string }> {
    try {
      const result = await apiService.syncToServer(data);
      this.config.lastSyncTime = new Date().toISOString();
      this.saveConfig();
      return { success: true, results: result };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Sync failed' };
    }
  }

  // Sync data from SQL Server to local
  async syncFromSqlServer(): Promise<{ success: boolean; data?: any; error?: string }> {
    try {
      const data = await apiService.downloadFromServer();
      
      // Store in local SQLite
      // This would involve clearing and repopulating the local database
      // Implementation depends on your specific needs
      
      this.config.lastSyncTime = new Date().toISOString();
      this.saveConfig();
      
      return { success: true, data };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Download failed' };
    }
  }

  // Generic CRUD operations that work with both storage modes

  // GET all records from a table
  async getAll(table: string): Promise<any[]> {
    const mode = this.getEffectiveStorage();
    
    if (mode === 'sqlserver') {
      try {
        return await apiService.request<any[]>(table);
      } catch (error) {
        console.error(`SQL Server error in getAll(${table}), falling back to local:`, error);
        return selectAll(`SELECT * FROM ${table}`);
      }
    }
    
    return selectAll(`SELECT * FROM ${table}`);
  }

  // GET single record by ID
  async getById(table: string, id: string): Promise<any | null> {
    const mode = this.getEffectiveStorage();
    
    if (mode === 'sqlserver') {
      try {
        return await apiService.request<any>(`${table}/${id}`);
      } catch (error) {
        console.error(`SQL Server error in getById(${table}), falling back to local:`, error);
        return selectOne(`SELECT * FROM ${table} WHERE id = ?`, [id]);
      }
    }
    
    return selectOne(`SELECT * FROM ${table} WHERE id = ?`, [id]);
  }

  // CREATE record
  async create(table: string, data: any): Promise<any> {
    const mode = this.getEffectiveStorage();
    const id = data.id || generateId();
    
    if (mode === 'sqlserver') {
      try {
        return await apiService.request(table, { method: 'POST', body: { ...data, id } });
      } catch (error) {
        console.error(`SQL Server error in create(${table}), falling back to local:`, error);
        // Fall through to local storage
      }
    }
    
    // Local storage
    const columns = Object.keys(data).join(', ');
    const placeholders = Object.keys(data).map(() => '?').join(', ');
    const values = Object.values(data);
    
    runQuery(`INSERT INTO ${table} (${columns}) VALUES (${placeholders})`, values);
    saveDatabase();
    
    return { ...data, id };
  }

  // UPDATE record
  async update(table: string, id: string, data: any): Promise<any> {
    const mode = this.getEffectiveStorage();
    
    if (mode === 'sqlserver') {
      try {
        return await apiService.request(`${table}/${id}`, { method: 'PUT', body: data });
      } catch (error) {
        console.error(`SQL Server error in update(${table}), falling back to local:`, error);
        // Fall through to local storage
      }
    }
    
    // Local storage
    const setClause = Object.keys(data).map(k => `${k} = ?`).join(', ');
    const values = [...Object.values(data), id];
    
    runQuery(`UPDATE ${table} SET ${setClause} WHERE id = ?`, values);
    saveDatabase();
    
    return { ...data, id };
  }

  // DELETE record
  async delete(table: string, id: string): Promise<{ success: boolean }> {
    const mode = this.getEffectiveStorage();
    
    if (mode === 'sqlserver') {
      try {
        await apiService.request(`${table}/${id}`, { method: 'DELETE' });
        return { success: true };
      } catch (error) {
        console.error(`SQL Server error in delete(${table}), falling back to local:`, error);
        // Fall through to local storage
      }
    }
    
    // Local storage
    runQuery(`DELETE FROM ${table} WHERE id = ?`, [id]);
    saveDatabase();
    
    return { success: true };
  }

  // Get last sync time
  getLastSyncTime(): string | null {
    return this.config.lastSyncTime;
  }

  // Cleanup
  destroy(): void {
    apiService.stopConnectionCheck();
    this.onConnectionChangeCallbacks = [];
  }
}

export const unifiedStorage = new UnifiedStorageService();
export default unifiedStorage;