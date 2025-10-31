import { Component, Input, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import Swal from 'sweetalert2';
import { TokenService } from '../../../../services/token-service';

@Component({
  selector: 'app-assign-salary',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './assign-salary-component.html',
  styleUrls: ['./assign-salary-component.scss'],
})
export class AssignSalaryComponent implements OnInit {
  @Input() orgId: number | null = null;

  nonSalariedEmployees: any[] = [];
  isLoading = true;
  designations = ['Account Executive', 'Software Engineer', 'Analyst', 'Developer', 'Manager'];

  constructor(
    private http: HttpClient,
    private tokenService: TokenService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    if (this.orgId) {
      this.fetchNonSalariedEmployees();
    } else {
      console.warn('⚠️ No orgId received yet');
    }
  }

  private getHeaders(): HttpHeaders {
    return new HttpHeaders({
      Authorization: `Bearer ${this.tokenService.getToken()}`,
    });
  }

  /** 🔹 Step 1: Fetch Approved Employees (Auth-Service) */
  private fetchNonSalariedEmployees() {
    const headers = this.getHeaders();

    this.http
      .get<any[]>(`http://localhost:8081/api/auth/users/approved?orgId=${this.orgId}`, { headers })
      .subscribe({
        next: (approvedUsers) => {
          this.http
            .get<any[]>(`http://localhost:8083/api/employees/by-org/${this.orgId}`, { headers })
            .subscribe({
              next: (salariedEmps) => {
                const salariedEmails = salariedEmps.map((e) => e.email);
                this.nonSalariedEmployees = approvedUsers.filter(
                  (u) => u.role === 'ROLE_ORG_EMPLOYEE' && !salariedEmails.includes(u.email)
                );
                this.isLoading = false;
                this.cdr.detectChanges();
              },
              error: (err) => {
                console.error('❌ Error fetching salaried employees:', err);
                this.isLoading = false;
              },
            });
        },
        error: (err) => {
          console.error('❌ Error fetching approved users:', err);
          this.isLoading = false;
        },
      });
  }

  /** 🔹 Step 2: Assign Salary to Employee */
  assignSalary(emp: any, designation: string) {
    if (!designation) {
      Swal.fire('⚠️ Warning', 'Please select a designation before assigning.', 'warning');
      return;
    }

    const headers = this.getHeaders();
    const body = {
      orgId: this.orgId,
      email: emp.email,
      designation: designation,
    };

    this.http.post('http://localhost:8083/api/employees/assign-salary', body, { headers }).subscribe({
      next: () => {
        Swal.fire('✅ Success', `Salary assigned to ${emp.username}`, 'success');
        this.nonSalariedEmployees = this.nonSalariedEmployees.filter(
          (e) => e.email !== emp.email
        );
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('❌ Error assigning salary:', err);
        Swal.fire('❌ Error', 'Failed to assign salary.', 'error');
      },
    });
  }
}
