import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { TokenService } from './token-service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class GrievanceService {
  private baseUrl = 'http://localhost:8083/api/grievances';

  constructor(private http: HttpClient, private tokenService: TokenService) {}

  private getHeaders(): HttpHeaders {
    return new HttpHeaders({
      Authorization: `Bearer ${this.tokenService.getToken()}`
    });
  }

  // ✅ Employee: Fetch their grievances
  getEmployeeGrievances(employeeId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/employee/${employeeId}`, {
      headers: this.getHeaders()
    });
  }

  // ✅ Employee: Raise grievance (⚙️ FIXED version)
  raiseGrievance(employeeId: number, data: any): Observable<any> {
    // 🧠 Use responseType 'text' but cast result type properly to avoid TS errors
    return this.http.post(
      `${this.baseUrl}/employee/${employeeId}/raise`,
      data,
      {
        headers: this.getHeaders(),
        responseType: 'text'  // ✅ tell Angular backend sends plain text
      }
    ) as unknown as Observable<any>; // ✅ fix type mismatch
  }

  // ✅ Org Admin: Fetch org grievances
  getOrgGrievances(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/org`, {
      headers: this.getHeaders()
    });
  }

  // ✅ Org Admin: Reply to a grievance
  replyToGrievance(grievanceId: number, reply: string): Observable<any> {
    const body = new URLSearchParams();
    body.set('reply', reply);
    const headers = this.getHeaders().set('Content-Type', 'application/x-www-form-urlencoded');
    return this.http.post(`${this.baseUrl}/${grievanceId}/reply`, body.toString(), { headers, responseType: 'text' }) as unknown as Observable<any>;
  }
}
