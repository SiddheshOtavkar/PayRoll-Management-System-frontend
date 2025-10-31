import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class BankService {
  private baseUrl = 'http://localhost:8084/api/accounts';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('auth_token');
    return new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });
  }

  /** ✅ Make vendor payment */
  makeVendorPayment(vendorPaymentDto: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/vendor-payment`, vendorPaymentDto, {
      headers: this.getHeaders(),
    });
  }
}
