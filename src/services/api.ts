/**
 * Lab Harmony API Service
 * Handles communication with the Node.js backend for SQL Server integration
 */

// Default API base URL for the Node.js backend
const DEFAULT_API_BASE_URL = 'http://localhost:3001/api';

// Storage keys
const STORAGE_KEY_API_URL = 'labharmony_api_url';
const STORAGE_KEY_CONNECTION_STATUS = 'labharmony_connection_status';
const STORAGE_KEY_USE_LOCAL_STORAGE = 'labharmony_use_local_storage';

interface ApiOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: any;
  headers?: Record<string, string>;
}

interface ConnectionStatus {
  success: boolean;
  status: 'connected' | 'disconnected' | 'error';
  serverTime?: string;
  databaseName?: string;
  error?: string;
}

class ApiService {
  private baseUrl: string;
  private isConnected: boolean = false;
  private useLocalStorage: boolean = true;
  private connectionCheckInterval: NodeJS.Timeout | null = null;
  private onConnectionChange: ((status: ConnectionStatus) => void) | null = null;

  constructor(baseUrl: string = DEFAULT_API_BASE_URL) {
    // Load saved URL or use default
    const savedUrl = localStorage.getItem(STORAGE_KEY_API_URL);
    this.baseUrl = savedUrl || baseUrl;
    
    // Load local storage preference
    const savedUseLocal = localStorage.getItem(STORAGE_KEY_USE_LOCAL_STORAGE);
    this.useLocalStorage = savedUseLocal !== null ? savedUseLocal === 'true' : true;
    
    // Load saved connection status
    const savedStatus = localStorage.getItem(STORAGE_KEY_CONNECTION_STATUS);
    this.isConnected = savedStatus === 'connected';
  }

  setBaseUrl(url: string) {
    this.baseUrl = url;
    localStorage.setItem(STORAGE_KEY_API_URL, url);
  }

  getBaseUrl() {
    return this.baseUrl;
  }

  getConnected() {
    return this.isConnected;
  }

  setConnected(status: boolean) {
    this.isConnected = status;
    localStorage.setItem(STORAGE_KEY_CONNECTION_STATUS, status ? 'connected' : 'disconnected');
  }

  setUseLocalStorage(use: boolean) {
    this.useLocalStorage = use;
    localStorage.setItem(STORAGE_KEY_USE_LOCAL_STORAGE, String(use));
  }

  getUseLocalStorage() {
    return this.useLocalStorage;
  }

  // Set callback for connection status changes
  onConnectionStatusChange(callback: (status: ConnectionStatus) => void) {
    this.onConnectionChange = callback;
  }

  // Start periodic connection checks
  startConnectionCheck(intervalMs: number = 30000) {
    if (this.connectionCheckInterval) {
      clearInterval(this.connectionCheckInterval);
    }
    
    // Initial check
    this.checkConnection();
    
    // Periodic checks
    this.connectionCheckInterval = setInterval(() => {
      this.checkConnection();
    }, intervalMs);
  }

  // Stop connection checks
  stopConnectionCheck() {
    if (this.connectionCheckInterval) {
      clearInterval(this.connectionCheckInterval);
      this.connectionCheckInterval = null;
    }
  }

  // Check connection status
  async checkConnection(): Promise<ConnectionStatus> {
    try {
      const response = await fetch(`${this.baseUrl.replace('/api', '')}/api/connection-status`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      });
      
      const data: ConnectionStatus = await response.json();
      
      this.isConnected = data.success;
      this.setConnected(data.success);
      
      if (this.onConnectionChange) {
        this.onConnectionChange(data);
      }
      
      return data;
    } catch (error) {
      const status: ConnectionStatus = {
        success: false,
        status: 'error',
        error: error instanceof Error ? error.message : 'Connection failed'
      };
      
      this.isConnected = false;
      this.setConnected(false);
      
      if (this.onConnectionChange) {
        this.onConnectionChange(status);
      }
      
      return status;
    }
  }

  async request<T>(endpoint: string, options: ApiOptions = {}): Promise<T> {
    const { method = 'GET', body, headers = {} } = options;

    const config: RequestInit = {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
    };

    if (body && method !== 'GET') {
      config.body = JSON.stringify(body);
    }

    try {
      const response = await fetch(`${this.baseUrl}/${endpoint}`, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'API request failed');
      }

      this.isConnected = true;
      this.setConnected(true);
      return data;
    } catch (error) {
      this.isConnected = false;
      this.setConnected(false);
      throw error;
    }
  }

  // Detect SQL Server instances
  async detectServers() {
    return this.request<any>('detect-servers');
  }

  // Get list of databases from a server
  async getDatabases(server: string, username: string, password: string) {
    const baseUrl = this.baseUrl.replace('/api', '');
    const response = await fetch(`${baseUrl}/api/settings/databases`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    });
    return response.json();
  }

  // Test connection with specific credentials
  async testConnection(settings: { server: string; database: string; username: string; password: string }) {
    try {
      const status = await this.checkConnection();
      return status;
    } catch (error) {
      return {
        success: false,
        status: 'error',
        error: error instanceof Error ? error.message : 'Connection test failed'
      };
    }
  }

  // Sync data from local storage to SQL Server
  async syncToServer(data: {
    patients: any[];
    visits: any[];
    tests: any[];
    categories: any[];
    doctors: any[];
    labs: any[];
    inventory: any[];
    users: any[];
    settings: any;
  }) {
    return this.request<any>('sync/upload', { method: 'POST', body: data });
  }

  // Download all data from SQL Server
  async downloadFromServer() {
    return this.request<any>('sync/download');
  }

  // Patients
  async getPatients() {
    return this.request<any[]>('patients');
  }

  async getPatient(id: string) {
    return this.request<any>(`patients/${id}`);
  }

  async createPatient(patient: any) {
    return this.request('patients', { method: 'POST', body: patient });
  }

  async updatePatient(id: string, patient: any) {
    return this.request(`patients/${id}`, { method: 'PUT', body: patient });
  }

  async deletePatient(id: string) {
    return this.request(`patients/${id}`, { method: 'DELETE' });
  }

  async searchPatients(term: string) {
    return this.request<any[]>(`patients/search/${encodeURIComponent(term)}`);
  }

  // Visits
  async getVisits(params?: { status?: string; date?: string; patientId?: string }) {
    const query = params ? '?' + new URLSearchParams(params as any).toString() : '';
    return this.request<any[]>(`visits${query}`);
  }

  async getVisit(id: string) {
    return this.request<any>(`visits/${id}`);
  }

  async getVisitByCode(code: string) {
    return this.request<any>(`visits/code/${code}`);
  }

  async createVisit(visit: any) {
    return this.request('visits', { method: 'POST', body: visit });
  }

  async updateVisit(id: string, visit: any) {
    return this.request(`visits/${id}`, { method: 'PUT', body: visit });
  }

  async deleteVisit(id: string) {
    return this.request(`visits/${id}`, { method: 'DELETE' });
  }

  async updateVisitTestResult(visitId: string, testId: string, result: any) {
    return this.request(`visits/${visitId}/tests/${testId}/result`, { method: 'PUT', body: result });
  }

  // Tests
  async getTests(categoryId?: string) {
    const query = categoryId ? `?categoryId=${categoryId}` : '';
    return this.request<any[]>(`tests${query}`);
  }

  async getTest(id: string) {
    return this.request<any>(`tests/${id}`);
  }

  async createTest(test: any) {
    return this.request('tests', { method: 'POST', body: test });
  }

  async updateTest(id: string, test: any) {
    return this.request(`tests/${id}`, { method: 'PUT', body: test });
  }

  async deleteTest(id: string) {
    return this.request(`tests/${id}`, { method: 'DELETE' });
  }

  // Categories
  async getCategories() {
    return this.request<any[]>('categories');
  }

  async createCategory(category: any) {
    return this.request('categories', { method: 'POST', body: category });
  }

  async updateCategory(id: string, category: any) {
    return this.request(`categories/${id}`, { method: 'PUT', body: category });
  }

  async deleteCategory(id: string) {
    return this.request(`categories/${id}`, { method: 'DELETE' });
  }

  // Doctors
  async getDoctors() {
    return this.request<any[]>('doctors');
  }

  async createDoctor(doctor: any) {
    return this.request('doctors', { method: 'POST', body: doctor });
  }

  async updateDoctor(id: string, doctor: any) {
    return this.request(`doctors/${id}`, { method: 'PUT', body: doctor });
  }

  async deleteDoctor(id: string) {
    return this.request(`doctors/${id}`, { method: 'DELETE' });
  }

  // Labs
  async getLabs() {
    return this.request<any[]>('labs');
  }

  async createLab(lab: any) {
    return this.request('labs', { method: 'POST', body: lab });
  }

  async updateLab(id: string, lab: any) {
    return this.request(`labs/${id}`, { method: 'PUT', body: lab });
  }

  async deleteLab(id: string) {
    return this.request(`labs/${id}`, { method: 'DELETE' });
  }

  // Inventory
  async getInventory() {
    return this.request<any[]>('inventory');
  }

  async getInventoryItem(id: string) {
    return this.request<any>(`inventory/${id}`);
  }

  async createInventoryItem(item: any) {
    return this.request('inventory', { method: 'POST', body: item });
  }

  async updateInventoryItem(id: string, item: any) {
    return this.request(`inventory/${id}`, { method: 'PUT', body: item });
  }

  async deleteInventoryItem(id: string) {
    return this.request(`inventory/${id}`, { method: 'DELETE' });
  }

  async getInventoryTransactions(id: string) {
    return this.request<any[]>(`inventory/${id}/transactions`);
  }

  async addInventoryTransaction(id: string, transaction: any) {
    return this.request(`inventory/${id}/transactions`, { method: 'POST', body: transaction });
  }

  // Users
  async getUsers() {
    return this.request<any[]>('users');
  }

  async createUser(user: any) {
    return this.request('users', { method: 'POST', body: user });
  }

  async updateUser(id: string, user: any) {
    return this.request(`users/${id}`, { method: 'PUT', body: user });
  }

  async deleteUser(id: string) {
    return this.request(`users/${id}`, { method: 'DELETE' });
  }

  async login(username: string, password: string) {
    return this.request<any>('users/login', { method: 'POST', body: { username, password } });
  }

  // Shifts
  async getShifts(active?: boolean) {
    const query = active ? '?active=true' : '';
    return this.request<any[]>(`shifts${query}`);
  }

  async getActiveShift() {
    return this.request<any>('shifts/active');
  }

  async createShift(shift: any) {
    return this.request('shifts', { method: 'POST', body: shift });
  }

  async updateShift(id: string, shift: any) {
    return this.request(`shifts/${id}`, { method: 'PUT', body: shift });
  }

  async endShift(id: string) {
    return this.request(`shifts/${id}/end`, { method: 'PUT' });
  }

  async incrementShiftPatientCount(id: string) {
    return this.request(`shifts/${id}/increment`, { method: 'PUT' });
  }

  // Logs
  async getLogs(params?: { type?: string; action?: string }) {
    const query = params ? '?' + new URLSearchParams(params as any).toString() : '';
    return this.request<any[]>(`logs${query}`);
  }

  async createLog(log: any) {
    return this.request('logs', { method: 'POST', body: log });
  }

  async getLogStats() {
    return this.request<any>('logs/stats/summary');
  }

  async clearLogs() {
    return this.request('logs/clear/all', { method: 'DELETE' });
  }

  // Settings
  async getSettings() {
    return this.request<any>('settings');
  }

  async updateSettings(settings: any) {
    return this.request('settings', { method: 'PUT', body: settings });
  }

  // Health check
  async healthCheck() {
    const baseUrl = this.baseUrl.replace('/api', '');
    const response = await fetch(`${baseUrl}/health`);
    return response.json();
  }
}

export const apiService = new ApiService();
export default apiService;