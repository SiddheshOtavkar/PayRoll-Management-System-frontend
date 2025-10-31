import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../services/auth-service';
import { TokenService } from '../../services/token-service';
import { BankOrgList } from './components/bank-org-list/bank-org-list';
import { OrgVerificationComponent } from './components/org-verification-component/org-verification-component';
import { ViewOrgKycComponent } from './components/view-org-kyc-component/view-org-kyc-component';
import { ViewAllAdminsComponent } from './components/view-all-admins-component/view-all-admins-component';
import { BankPayrollDisbursal } from './components/bank-payroll-disbursal/bank-payroll-disbursal';
import { VendorPaymentComponent } from './components/vendor-payment-component/vendor-payment-component';

@Component({
  selector: 'app-bank-admin-component',
  standalone: true,
  imports: [
    CommonModule,
    BankOrgList,
    OrgVerificationComponent,
    ViewOrgKycComponent,
    ViewAllAdminsComponent,
    BankPayrollDisbursal,
    VendorPaymentComponent
  ],
  templateUrl: './bank-admin-component.html',
  styleUrl: './bank-admin-component.scss',
})
export class BankAdminComponent implements OnInit {
  activeTab = 'profile'; // ✅ Default tab
  sidebarOpen = false; // ✅ For mobile toggle
  profile: any = null; // ✅ Store Bank Admin details

  constructor(
    private authService: AuthService,
    private tokenService: TokenService,
    private http: HttpClient,
    private cd: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadProfile();
  }

  /** ✅ Fetch logged-in user's profile */
  loadProfile() {
    const username = this.tokenService.getUsername();
    if (username) {
      this.http.get(`http://localhost:8081/api/users/username/${username}`).subscribe({
        next: (data) => {
          this.profile = data;
          this.cd.detectChanges();
        },
        error: (err) => console.error('❌ Failed to fetch profile:', err),
      });
    }
  }

  /** ✅ Switch tab */
  setActiveTab(tab: string) {
    this.activeTab = tab;
    this.sidebarOpen = false;
  }

  /** ✅ Toggle sidebar (mobile view) */
  toggleSidebar() {
    this.sidebarOpen = !this.sidebarOpen;
  }

  /** ✅ Logout */
  logout() {
    this.authService.logout();
  }
}
