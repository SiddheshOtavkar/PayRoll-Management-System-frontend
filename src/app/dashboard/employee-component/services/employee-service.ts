import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class EmployeeService {
  private baseUrl = 'http://localhost:8083/api/employees';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('auth_token');
    return new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });
  }

  /** ✅ Get current employee profile (new API) */
  getMyProfile(): Observable<any> {
    return this.http.get(`${this.baseUrl}/my-profile`, {
      headers: this.getHeaders(),
    });
  }

  /** (Optional for future use) */
  getEmployeeById(employeeId: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/${employeeId}`, {
      headers: this.getHeaders(),
    });
  }

  /** ✅ Download employee’s bank passbook */
  downloadPassbook(accountNumber: string): Observable<Blob> {
    const token = localStorage.getItem('auth_token');
    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });
    return this.http.get(`http://localhost:8084/api/accounts/passbook/download/${accountNumber}`, {
      headers,
      responseType: 'blob', // important for PDF
    });
  }

  /** ✅ Get logged-in employee’s salary slips */
  getMySalarySlips(): Observable<any> {
    const token = localStorage.getItem('auth_token');
    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });
    return this.http.get('http://localhost:8085/api/payroll/my-salary-slips', { headers });
  }
}
