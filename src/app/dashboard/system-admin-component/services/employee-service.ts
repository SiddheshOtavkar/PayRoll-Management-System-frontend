import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class EmployeeService {
  private base = 'http://localhost:8083/api/employees'; 

  constructor(private http: HttpClient) {}

  getAll(orgId?: number): Observable<any[]> {
    if (orgId != null) {
      return this.http.get<any[]>(`${this.base}?orgId=${orgId}`);
    }
    return this.http.get<any[]>(`${this.base}`);
  }

  getById(id: number) {
    return this.http.get<any>(`${this.base}/${id}`);
  }

  deactivate(id: number) {
    return this.http.patch(`${this.base}/${id}/deactivate`, null, { responseType: 'text' });
  }

  activate(id: number) {
    return this.http.patch(`${this.base}/${id}/activate`, null, { responseType: 'text' });
  }
}
