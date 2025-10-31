import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { TokenService } from '../../../services/token-service';

@Injectable({
  providedIn: 'root',
})
export class Organization {
  private baseUrl = 'http://localhost:8082/api/organizations';

  constructor(private http: HttpClient, private tokenService: TokenService) {}

  private getAuthHeaders(): HttpHeaders {
    const token = this.tokenService.getToken();
    return new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });
  }

  /** Get all organizations */
  getAllOrganizations(): Observable<any[]> {
    return this.http.get<any[]>(this.baseUrl, { headers: this.getAuthHeaders() });
  }

  /** Get organization by ID */
  getOrganizationById(id: number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/${id}`, { headers: this.getAuthHeaders() });
  }

  /** Filter organizations by status */
  getByStatus(status: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/status/${status}`, { headers: this.getAuthHeaders() });
  }

  /** Verify organization */
  verifyOrganization(id: number): Observable<string> {
    return this.http.patch(`${this.baseUrl}/${id}/verify`, {}, { 
      responseType: 'text', 
      headers: this.getAuthHeaders() 
    });
  }

  /** Deactivate organization */
  deactivateOrganization(id: number): Observable<string> {
    return this.http.patch(`${this.baseUrl}/${id}/deactivate`, {}, { 
      responseType: 'text', 
      headers: this.getAuthHeaders() 
    });
  }
}
