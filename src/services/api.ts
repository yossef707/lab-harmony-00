/**
 * Lab Harmony API Service
 * Handles communication with the PHP backend for SQL Server integration
 */

const API_BASE_URL = 'http://localhost:8000/backend/api.php';

interface ApiOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: any;
  headers?: Record<string, string>;
}

class ApiService {
  private baseUrl: string;
  private isConnected: boolean = false;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  setBaseUrl(url: string) {
    this.baseUrl = url;
  }

  getConnected() {
    return this.isConnected;
  }

  setConnected(status: boolean) {
    this.isConnected = status;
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
      return data;
    } catch (error) {
      this.isConnected = false;
      throw error;
    }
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

  // Visits
  async getVisits() {
    return this.request<any[]>('visits');
  }

  async getVisit(id: string) {
    return this.request<any>(`visits/${id}`);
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

  // Tests
  async getTests() {
    return this.request<any[]>('tests');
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

  // Inventory
  async getInventory() {
    return this.request<any[]>('inventory');
  }

  async createItem(item: any) {
    return this.request('inventory', { method: 'POST', body: item });
  }

  async updateItem(id: string, item: any) {
    return this.request(`inventory/${id}`, { method: 'PUT', body: item });
  }

  async deleteItem(id: string) {
    return this.request(`inventory/${id}`, { method: 'DELETE' });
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

  // Settings
  async getSettings() {
    return this.request<any>('settings');
  }

  async updateSettings(settings: any) {
    return this.request('settings', { method: 'PUT', body: settings });
  }

  // Logs
  async getLogs() {
    return this.request<any[]>('logs');
  }

  async createLog(log: any) {
    return this.request('logs', { method: 'POST', body: log });
  }

  // SQL Server Detection
  async detectServers() {
    return this.request<any>('detect-servers');
  }

  async detectDatabases(server: string, username: string, password: string) {
    return this.request<any>('detect-databases', {
      method: 'POST',
      body: { server, username, password }
    });
  }

  // Sync all data
  async syncAllData(data: {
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
    return this.request<any>('sync', { method: 'POST', body: data });
  }

  // Test connection
  async testConnection(): Promise<boolean> {
    try {
      await this.request('settings');
      return true;
    } catch {
      return false;
    }
  }
}

export const apiService = new ApiService();
export default apiService;