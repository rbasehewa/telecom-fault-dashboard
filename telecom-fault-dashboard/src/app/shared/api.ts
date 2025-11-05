// Simple Http service. Because we use HttpOnly cookies,
// Angular never reads a token; it just calls endpoints.
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Fault, Site, Technician } from './model';

const API = '/api';

@Injectable({ providedIn: 'root' })
export class Api {
  private http = inject(HttpClient);

  // Auth endpoints
  login(username: string, password: string) {
    return this.http.post(`${API}/auth/login`, { username, password }, { responseType: 'text' });
  }
  logout() {
    return this.http.post(`${API}/auth/logout`, {}, { responseType: 'text' });
  }
  me() {
    return this.http.get<{ user: string; role: string }>(`${API}/auth/me`);
  }

  // Domain endpoints
  getSites() {
    return this.http.get<Site[]>(`${API}/sites`);
  }

  getFaults() {
    return this.http.get<Fault[]>(`${API}/faults`);
  }
  getFault(id: number) {
    return this.http.get<Fault>(`${API}/faults/${id}`);
  }
  createFault(body: {
    siteId: number;
    description: string;
    severity: 'Critical' | 'Major' | 'Minor' | 'Low';
  }) {
    return this.http.post('/api/faults', body);
  }
  closeFault(id: number) {
    return this.http.post<Fault>(`${API}/faults/${id}/close`, {});
  }

  getTechs() {
    return this.http.get<Technician[]>(`${API}/technicians`);
  }
}
