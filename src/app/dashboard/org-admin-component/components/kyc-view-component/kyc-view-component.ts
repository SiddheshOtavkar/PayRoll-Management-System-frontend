import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import Swal from 'sweetalert2';
import { TokenService } from '../../../../services/token-service';

@Component({
  selector: 'app-kyc-view',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './kyc-view-component.html',
  styleUrls: ['./kyc-view-component.scss'],
})
export class KycViewComponent implements OnInit {
  employees: any[] = [];
  orgId: number | null = null;
  isLoading = true;
  expandedEmployeeId: number | null = null;

  constructor(
    private http: HttpClient,
    private tokenService: TokenService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.fetchMyOrganization();
  }

  private getHeaders(): HttpHeaders {
    return new HttpHeaders({
      Authorization: `Bearer ${this.tokenService.getToken()}`,
    });
  }

  /** Step 1️⃣ — Fetch Admin's Org ID via /my-org */
  fetchMyOrganization() {
    this.http.get<any>('http://localhost:8082/api/organizations/my-org', {
      headers: this.getHeaders(),
    }).subscribe({
      next: (org) => {
        this.orgId = org.orgId;
        this.fetchEmployees();
      },
      error: (err) => {
        console.error('❌ Failed to fetch organization:', err);
        Swal.fire('Error', 'Unable to fetch organization details.', 'error');
        this.isLoading = false;
      }
    });
  }

  /** Step 2️⃣ — Fetch employees in this org */
  fetchEmployees() {
    if (!this.orgId) return;
    this.http.get<any[]>(`http://localhost:8083/api/employees/by-org/${this.orgId}`, {
      headers: this.getHeaders(),
    }).subscribe({
      next: (emps) => {
        this.employees = emps.map(e => ({ ...e, documents: [], docsLoaded: false }));
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('❌ Failed to fetch employees:', err);
        Swal.fire('Error', 'Unable to load employees.', 'error');
        this.isLoading = false;
      },
    });
  }

  /** Step 3️⃣ — Fetch KYC documents for one employee */
  toggleDocs(emp: any) {
    if (this.expandedEmployeeId === emp.employeeId) {
      this.expandedEmployeeId = null;
      return;
    }

    if (!emp.docsLoaded) {
      this.http.get<any[]>(`http://localhost:8083/api/employees/${emp.employeeId}/documents`, {
        headers: this.getHeaders(),
      }).subscribe({
        next: (docs) => {
          emp.documents = docs;
          emp.docsLoaded = true;
          this.expandedEmployeeId = emp.employeeId;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('❌ Failed to fetch documents:', err);
          Swal.fire('Error', 'Unable to fetch employee documents.', 'error');
        },
      });
    } else {
      this.expandedEmployeeId = emp.employeeId;
    }
  }
}
