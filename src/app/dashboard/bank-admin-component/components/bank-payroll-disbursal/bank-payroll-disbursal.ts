import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { TokenService } from '../../../../services/token-service';
import Swal from 'sweetalert2';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-bank-payroll-disbursal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './bank-payroll-disbursal.html',
  styleUrls: ['./bank-payroll-disbursal.scss'],
})
export class BankPayrollDisbursal implements OnInit {
  orgs: any[] = [];
  selectedOrg: any = null;
  payrollHistory: any[] = [];
  monthControl = new FormControl('');
  loading = false;

  // ✅ Backend URLs
  backendBaseUrl = 'http://localhost:8085'; // Payroll service
  orgServiceUrl = 'http://localhost:8082/api/organizations/bank/1';

  constructor(
    private http: HttpClient,
    private tokenService: TokenService,
    private cd: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.fetchOrgs();
  }

  /** ✅ Fetch all verified organizations under this bank */
  fetchOrgs() {
    this.loading = true;
    const headers = this.getAuthHeaders();

    this.http.get(this.orgServiceUrl, { headers }).subscribe({
      next: (res: any) => {
        console.log('✅ API Response:', res);

        // ✅ Filter only active + verified organizations
        this.orgs = Array.isArray(res)
          ? res.filter(
              (org: any) =>
                org.status?.toUpperCase() === 'VERIFIED' && org.active
            )
          : [];

        console.log('🎯 Filtered Orgs:', this.orgs);
        this.loading = false;
        this.cd.detectChanges();
      },
      error: (err) => {
        console.error('❌ API Error:', err);
        Swal.fire('Error', 'Failed to load organizations', 'error');
        this.loading = false;
        this.cd.detectChanges();
      },
    });
  }

  /** ✅ Trigger salary disbursal */
  disburseSalary() {
    if (!this.selectedOrg) {
      Swal.fire('Select Organization', 'Please select an organization first.', 'warning');
      return;
    }

    if (!this.monthControl.value) {
      Swal.fire('Select Month', 'Please choose a month before proceeding.', 'warning');
      return;
    }

    const body = {
      orgId: this.selectedOrg.orgId,
      month: this.monthControl.value,
    };

    const headers = this.getAuthHeaders();
    this.loading = true;

    this.http.post(`${this.backendBaseUrl}/api/payroll/disburse`, body, { headers }).subscribe({
      next: () => {
        Swal.fire(
          'Success ✅',
          `Salary disbursal completed for ${this.selectedOrg.orgName}`,
          'success'
        );
        this.loadPayrollHistory(this.selectedOrg.orgId);
        this.loading = false;
        this.cd.detectChanges();
      },
      error: (err) => {
        console.error('❌ Payroll Error:', err);
        Swal.fire('Error', 'Disbursal failed. Check logs or try again.', 'error');
        this.loading = false;
        this.cd.detectChanges();
      },
    });
  }

  /** ✅ Fetch payroll history for selected org */
  loadPayrollHistory(orgId: number) {
    const headers = this.getAuthHeaders();
    this.http
      .get(`${this.backendBaseUrl}/api/payroll/org/${orgId}`, { headers })
      .subscribe({
        next: (res: any) => {
          this.payrollHistory = res || [];
          console.log('📜 Payroll History:', this.payrollHistory);
          this.cd.detectChanges();
        },
        error: (err) => console.error('❌ Payroll History Error:', err),
      });
  }

  /** ✅ Get Authorization headers */
  private getAuthHeaders(): HttpHeaders {
    const token = this.tokenService.getToken();
    return new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });
  }
}
