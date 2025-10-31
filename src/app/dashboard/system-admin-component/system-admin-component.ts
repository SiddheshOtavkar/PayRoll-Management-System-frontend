import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth-service';
import { TokenService } from '../../services/token-service';
import { HttpClient } from '@angular/common/http';

// Feature Components
import { ProfileCard } from './components/profile-card/profile-card';
import { OrganizationTable } from './components/organization-table/organization-table';
import { UserTable } from './components/user-table/user-table';
import { AdminTable } from './components/admin-table/admin-table';

@Component({
  selector: 'app-system-admin-component',
  standalone: true,
  imports: [CommonModule, ProfileCard, OrganizationTable, AdminTable, UserTable],
  templateUrl: './system-admin-component.html',
  styleUrl: './system-admin-component.scss',
})
export class SystemAdminComponent implements OnInit {

  // IMP---------------
  // We Removed System Admin from Backend so it is also not working in frontend we kept the system-admin file for future purpose


  activeTab = 'summary'; // ✅ Dashboard opens first after refresh
  sidebarOpen = false;
  profile: any = null;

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
          this.cd.detectChanges(); // ensures UI updates immediately
        },
        error: (err) => console.error('❌ Failed to fetch profile:', err),
      });
    }
  }

  /** ✅ Handles sidebar navigation click */
  setActiveTab(tab: string) {
    this.activeTab = tab;
    this.sidebarOpen = false;
  }

  /** ✅ Toggles sidebar for mobile view */
  toggleSidebar() {
    this.sidebarOpen = !this.sidebarOpen;
  }

  /** ✅ Logout and clear auth */
  logout() {
    this.authService.logout();
  }
}
