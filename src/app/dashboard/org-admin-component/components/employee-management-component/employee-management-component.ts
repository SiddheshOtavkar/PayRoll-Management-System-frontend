import {
  Component,
  OnInit,
  ChangeDetectorRef,
  Input,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import Swal from 'sweetalert2';
import { TokenService } from '../../../../services/token-service';

@Component({
  selector: 'app-employee-management',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './employee-management-component.html',
  styleUrls: ['./employee-management-component.scss'],
})
export class EmployeeManagementComponent implements OnInit, OnChanges {
  @Input() orgId: number | null = null;

  pendingEmployees: any[] = [];
  approvedEmployees: any[] = [];
  activeSubTab: 'pending' | 'approved' = 'pending';
  isLoading = false;

  constructor(
    private http: HttpClient,
    private tokenService: TokenService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    if (this.orgId) {
      this.loadAllEmployees();
    } else {
      console.warn('⚠️ No orgId received in ngOnInit — waiting for parent input');
    }
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['orgId']?.currentValue) {
      console.log('✅ orgId received in child:', this.orgId);
      this.loadAllEmployees();
    }
  }

  /** 🔹 Auth header helper */
  private getHeaders(): HttpHeaders {
    return new HttpHeaders({
      Authorization: `Bearer ${this.tokenService.getToken()}`,
    });
  }

  /** 🔹 Load all employees (pending + approved) */
  private loadAllEmployees() {
    if (!this.orgId) return;
    this.isLoading = true;
    this.loadPendingEmployees();
    this.loadApprovedEmployees();
  }

  /** 🔹 Fetch Pending Employees (from Auth-Service) */
  private loadPendingEmployees() {
    const headers = this.getHeaders();
    this.http
      .get<any[]>(`http://localhost:8081/api/auth/users/unapproved?orgId=${this.orgId}`, { headers })
      .subscribe({
        next: (res) => {
          console.log('✅ Pending employees:', res);
          this.pendingEmployees = res || [];
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('❌ Error loading pending employees:', err);
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  /** 🔹 Fetch Approved Employees (from Employee-Service) */
  private loadApprovedEmployees() {
    const headers = this.getHeaders();
    this.http
      .get<any[]>(`http://localhost:8083/api/employees/by-org/${this.orgId}`, { headers })
      .subscribe({
        next: (res) => {
          console.log('✅ Approved employees (Employee-Service):', res);
          this.approvedEmployees = (res || []).map((emp) => ({
            employeeId: emp.employeeId,
            username: emp.email ? emp.email.split('@')[0] : 'N/A',
            email: emp.email || 'N/A',
            status: emp.status || 'ACTIVE',
          }));
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('❌ Error loading approved employees:', err);
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  /** 🔹 Approve Employee (calls Auth-Service approve endpoint) */
  approveEmployee(userId: number) {
    if (!this.orgId) {
      Swal.fire('Error', 'Organization ID missing. Cannot approve.', 'error');
      return;
    }

    Swal.fire({
      title: 'Approve Employee?',
      text: 'Do you want to approve this employee?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Approve',
      cancelButtonText: 'Cancel',
    }).then((result) => {
      if (result.isConfirmed) {
        this.http
          .put(`http://localhost:8081/api/auth/approve/${userId}`, {}, {
            headers: this.getHeaders(),
            responseType: 'text' as 'json', // ✅ FIXED — prevents “fake 200 error”
          })
          .subscribe({
            next: (res) => {
              console.log('✅ Approval response:', res);
              Swal.fire('✅ Approved!', 'Employee approved successfully.', 'success');
              this.loadAllEmployees();
            },
            error: (err) => {
              console.error('❌ Approval failed:', err);
              Swal.fire('❌ Error', 'Failed to approve employee.', 'error');
            },
          });
      }
    });
  }
}
