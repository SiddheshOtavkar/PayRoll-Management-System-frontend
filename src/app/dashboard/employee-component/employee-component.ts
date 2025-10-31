import { Component, OnInit, ChangeDetectorRef, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import Swal from 'sweetalert2';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AuthService } from '../../services/auth-service';
import { EmployeeService } from './services/employee-service';
import { TokenService } from '../../services/token-service';
import { UploadEmpKyc } from './components/upload-emp-kyc/upload-emp-kyc';
import { EmployeePayslipComponent } from './components/employee-payslip-component/employee-payslip-component';
import { GrievanceService } from '../../services/grievance-service';

@Component({
  selector: 'app-employee-component',
  standalone: true,
  imports: [CommonModule, FormsModule, UploadEmpKyc, EmployeePayslipComponent],
  templateUrl: './employee-component.html',
  styleUrls: ['./employee-component.scss'],
  encapsulation: ViewEncapsulation.Emulated,
})
export class EmployeeComponent implements OnInit {
  sidebarOpen = false;
  activeTab = 'profile';
  isLoading = true;

  employee: any = null;
  bank: any = null;
  salary: any = null;
  grievances: any[] = [];
  newGrievance = { subject: '', description: '' };

  constructor(
    private authService: AuthService,
    private router: Router,
    private http: HttpClient,
    private employeeService: EmployeeService,
    private tokenService: TokenService,
    private grievanceService: GrievanceService,
    private cdr: ChangeDetectorRef
  ) {}

  fetchEmployeeGrievances() {
    if (!this.employee?.employeeId) return;
    this.grievanceService.getEmployeeGrievances(this.employee.employeeId).subscribe({
      next: (res) => {
        this.grievances = res;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('❌ Failed to fetch grievances:', err);
      },
    });
  }

  raiseGrievance() {
  if (!this.newGrievance.subject || !this.newGrievance.description) {
    Swal.fire('Error', 'Please fill both Subject and Description', 'warning');
    return;
  }

  this.grievanceService.raiseGrievance(this.employee.employeeId, this.newGrievance).subscribe({
    next: () => {
      Swal.fire('✅ Success', 'Grievance raised successfully!', 'success');
      this.newGrievance = { subject: '', description: '' };

      // ✅ Add slight delay before reloading grievances (so backend updates fully)
      setTimeout(() => {
        this.fetchEmployeeGrievances();
      }, 500);
    },
    error: (err) => {
      console.error('❌ Error:', err);
      Swal.fire('Error', 'Unable to raise grievance.', 'error');
    },
  });
}


  ngOnInit(): void {
    this.fetchEmployeeProfile();
  }

  toggleSidebar() {
    this.sidebarOpen = !this.sidebarOpen;
  }

  setActiveTab(tab: string) {
    this.activeTab = tab;
    this.sidebarOpen = false;
    localStorage.setItem('employee_active_tab', tab);

    // ✅ Auto-fetch bank balance when switching to bank tab
    if (tab === 'bank') {
      this.fetchEmployeeBankAccount();
    }

    // ✅ Auto-fetch grievances when switching to grievances tab
    if (tab === 'grievances') {
      this.fetchEmployeeGrievances();
    }
  }

  logout() {
    this.authService.logout();
    localStorage.removeItem('employee_active_tab');
  }

  // ================= FETCH PROFILE USING NEW API =================
  fetchEmployeeProfile() {
    this.employeeService.getMyProfile().subscribe({
      next: (res) => {
        this.employee = res;
        this.salary = {
          basic: res.basicSalary,
          hra: res.hra,
          da: res.da,
          pf: res.pf,
          total: res.totalSalary,
        };
        this.bank = {
          accountNumber: res.accountNumber || 'N/A',
          ifsc: res.ifsc || 'N/A',
        };
        this.fetchEmployeeGrievances();
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.isLoading = false;
        if (err.status === 401 || err.status === 403) {
          Swal.fire('Session Expired', 'Please log in again.', 'warning');
          this.authService.logout();
        } else {
          Swal.fire('Error', 'Unable to load employee profile.', 'error');
        }
      },
    });
  }

  // ✅ NEW METHOD: Fetch Employee Bank Account & Balance
  fetchEmployeeBankAccount() {
    if (!this.employee?.employeeId) return;

    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.tokenService.getToken()}`,
    });

    this.http
      .get<any>(`http://localhost:8084/api/accounts/employee/${this.employee.employeeId}`, {
        headers,
      })
      .subscribe({
        next: (res) => {
          this.bank = {
            ...this.bank,
            accountNumber: res.accountNumber,
            holderName: res.holderName,
            balance: res.balance,
            status: res.status,
          };
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('❌ Failed to fetch bank details:', err);
          Swal.fire('Error', 'Unable to fetch balance details.', 'error');
        },
      });
  }

  // ✅ Existing passbook download method remains same
  downloadPassbook(accountNumber: string) {
    if (!accountNumber || accountNumber === 'N/A') {
      Swal.fire('Account Missing', 'No bank account linked yet.', 'warning');
      return;
    }

    Swal.fire({
      title: 'Generating Passbook...',
      text: 'Please wait a moment.',
      allowOutsideClick: false,
      didOpen: () => Swal.showLoading(),
    });

    this.employeeService.downloadPassbook(accountNumber).subscribe({
      next: (blob) => {
        Swal.close();
        const fileURL = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = fileURL;
        a.download = `passbook-${accountNumber}.pdf`;
        a.click();
        window.URL.revokeObjectURL(fileURL);
        Swal.fire('✅ Success', 'Passbook downloaded successfully.', 'success');
      },
      error: () => {
        Swal.close();
        Swal.fire('Error', 'Failed to download passbook.', 'error');
      },
    });
  }
}
