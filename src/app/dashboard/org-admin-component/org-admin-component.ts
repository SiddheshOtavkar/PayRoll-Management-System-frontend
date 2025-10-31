import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import Swal from 'sweetalert2';

// Services
import { AuthService } from '../../services/auth-service';
import { TokenService } from '../../services/token-service';

// Components
import { CreateOrganizationComponent } from './components/create-organization-component/create-organization-component';
import { OrganizationInfoComponent } from './components/organization-info-component/organization-info-component';
import { EmployeeManagementComponent } from './components/employee-management-component/employee-management-component';
import { AssignSalaryComponent } from './components/assign-salary-component/assign-salary-component';
import { KycViewComponent } from './components/kyc-view-component/kyc-view-component';
import { GrievanceService } from '../../services/grievance-service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-org-admin-component',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CreateOrganizationComponent,
    OrganizationInfoComponent,
    EmployeeManagementComponent,
    AssignSalaryComponent,
    KycViewComponent,
  ],
  templateUrl: './org-admin-component.html',
  styleUrls: ['./org-admin-component.scss'],
})
export class OrgAdminComponent implements OnInit {
  sidebarOpen = false;
  activeTab = 'profile';
  organization: any = null;
  profile: any = null;
  isLoading = true;

  // ✅ NEW: Org Bank Details
  orgBank: any = null;
  isBankLoading = false;

  // ✅ GRIEVANCES
  grievances: any[] = [];
  replyText: { [key: number]: string } = {};

  constructor(
    private authService: AuthService,
    private http: HttpClient,
    private tokenService: TokenService,
    private cdr: ChangeDetectorRef,
    private grievanceService: GrievanceService
  ) {}

  // ==============================
  // 🔹 FETCH ORG GRIEVANCES
  // ==============================
  fetchOrgGrievances() {
    this.grievanceService.getOrgGrievances().subscribe({
      next: (res) => {
        this.grievances = res || [];
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('❌ Failed to fetch org grievances:', err);
        this.grievances = [];
      },
    });
  }

  // ==============================
  // 🔹 REPLY TO GRIEVANCE
  // ==============================
  replyToGrievance(id: number) {
    const reply = this.replyText[id];
    if (!reply) {
      Swal.fire('Error', 'Please enter a reply.', 'warning');
      return;
    }

    this.grievanceService.replyToGrievance(id, reply).subscribe({
      next: () => {
        Swal.fire('✅ Success', 'Reply sent successfully!', 'success');
        this.replyText[id] = '';
        setTimeout(() => this.fetchOrgGrievances(), 400);
      },
      error: () => Swal.fire('Error', 'Failed to reply.', 'error'),
    });
  }

  // ==============================
  // 🔹 INIT
  // ==============================
  ngOnInit(): void {
    this.fetchProfileFromToken();
    this.fetchFullProfile();
    this.fetchOrgDetails();
  }

  toggleSidebar() {
    this.sidebarOpen = !this.sidebarOpen;
  }

  setActiveTab(tab: string) {
    this.activeTab = tab;
    this.sidebarOpen = false;

    // ✅ Auto-load bank details when switching tab
    if (tab === 'bank') {
      this.fetchBankAccount();
    }

    // ✅ Auto-load grievances when switching to grievance tab
    if (tab === 'grievances') {
      this.fetchOrgGrievances();
    }
  }

  logout() {
    this.authService.logout();
  }

  private getHeaders(): HttpHeaders {
    return new HttpHeaders({
      Authorization: `Bearer ${this.tokenService.getToken()}`,
    });
  }

  // 🔹 Step 1: Extract minimal info from JWT
  fetchProfileFromToken() {
    const token = this.tokenService.getToken();
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        this.profile = {
          userId: payload.userId,
          username: payload.sub || payload.username,
          email: payload.email || payload.sub,
          role: payload.role,
        };
      } catch {
        this.profile = null;
      }
    }
  }

  // 🔹 Step 2: Fetch full details securely using /api/auth/my-details
  fetchFullProfile() {
    const token = this.tokenService.getToken();
    if (!token) return;

    const headers = new HttpHeaders({ Authorization: `Bearer ${token}` });
    this.http.get<any>('http://localhost:8081/api/auth/my-details', { headers }).subscribe({
      next: (res) => {
        this.profile = { ...this.profile, ...res };
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('❌ Failed to fetch Org Admin details:', err);
        Swal.fire('Error', 'Unable to load your profile details.', 'error');
      },
    });
  }

  // 🔹 Step 3: Fetch organization for this Org Admin
  fetchOrgDetails() {
    this.http
      .get<any>('http://localhost:8082/api/organizations/my-org', {
        headers: this.getHeaders(),
      })
      .subscribe({
        next: (res) => {
          this.organization = res;
          this.isLoading = false;

          // ✅ Auto-fetch grievances only if VERIFIED
          if (this.organization?.status === 'VERIFIED') {
            this.fetchOrgGrievances();
          }

          this.cdr.detectChanges();
        },
        error: (err) => {
          this.isLoading = false;
          if (err.status === 404) {
            this.organization = null;
            this.cdr.detectChanges();
            return;
          }
          console.error('Error fetching organization:', err);
          Swal.fire('Error', 'Failed to load organization details.', 'error');
          this.organization = null;
          this.cdr.detectChanges();
        },
      });
  }

  onOrganizationCreated() {
    this.fetchOrgDetails();
  }

  // ✅ NEW: Fetch organization bank account
  fetchBankAccount() {
    if (!this.organization || !this.organization.orgId) return;

    this.isBankLoading = true;
    const url = `http://localhost:8084/api/accounts/org/${this.organization.orgId}`;

    this.http.get<any>(url, { headers: this.getHeaders() }).subscribe({
      next: (res) => {
        this.orgBank = res;
        this.isBankLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.isBankLoading = false;
        console.error('❌ Failed to fetch bank account:', err);
        Swal.fire('Error', 'Unable to fetch bank account details.', 'error');
      },
    });
  }

  // ✅ NEW: Download passbook PDF
  downloadPassbook(accountNumber: string) {
    if (!accountNumber) {
      Swal.fire('Missing Account', 'No bank account linked.', 'warning');
      return;
    }

    Swal.fire({
      title: 'Generating Passbook...',
      text: 'Please wait a moment.',
      allowOutsideClick: false,
      didOpen: () => Swal.showLoading(),
    });

    const url = `http://localhost:8084/api/accounts/passbook/download/${accountNumber}`;
    this.http.get(url, { headers: this.getHeaders(), responseType: 'blob' }).subscribe({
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
      error: (err) => {
        Swal.close();
        console.error('❌ Failed to download passbook:', err);
        Swal.fire('Error', 'Failed to download passbook.', 'error');
      },
    });
  }
}
