import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import Swal from 'sweetalert2';
import { TokenService } from '../../../../services/token-service';

@Component({
  selector: 'app-bank-org-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './bank-org-list.html',
  styleUrl: './bank-org-list.scss',
})
export class BankOrgList implements OnInit {
  organizations: any[] = [];
  isLoading = false;

  constructor(
    private http: HttpClient,
    private tokenService: TokenService,
    private cdr: ChangeDetectorRef // ✅ Inject ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.fetchOrganizations();
  }

  fetchOrganizations() {
    this.isLoading = true;
    this.cdr.detectChanges(); // ✅ trigger initial UI update

    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.tokenService.getToken()}`,
    });

    // ✅ Fetch all organizations
    this.http.get<any[]>('http://localhost:8082/api/organizations', { headers }).subscribe({
      next: (data) => {
        this.organizations = data;
        this.isLoading = false;
        this.cdr.detectChanges(); // ✅ ensure Angular re-renders the UI

        if (data.length === 0) {
          Swal.fire('No Records', 'No organizations found.', 'info');
        }
      },
      error: (err) => {
        console.error('❌ Failed to load organizations:', err);
        this.isLoading = false;
        this.cdr.detectChanges(); // ✅ update the UI after error
        Swal.fire('Error', 'Failed to load organizations.', 'error');
      },
    });
  }
}
