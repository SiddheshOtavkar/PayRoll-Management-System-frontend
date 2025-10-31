import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class UserService {
  private baseUrl = 'http://localhost:8081/api/auth';

  constructor(private http: HttpClient) {}

  getAllUsers(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/users`);
  }

  approveUser(userId: number): Observable<any> {
    return this.http.put(`${this.baseUrl}/approve/${userId}`, {}, { responseType: 'text' });
  }

  // activateUser(id: number): Observable<string> {
  //   return this.http.patch(`${this.baseUrl}/users/${id}/activate`, {}, { responseType: 'text' });
  // }

  // deactivateUser(userId: number): Observable<any> {
  //   return this.http.put(`${this.baseUrl}/deactivate/${userId}`, {}, { responseType: 'text' });
  // }
}
