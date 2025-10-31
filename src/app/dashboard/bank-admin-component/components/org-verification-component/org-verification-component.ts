import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import Swal from 'sweetalert2';
import { TokenService } from '../../../../services/token-service';

@Component({
  selector: 'app-org-verification',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './org-verification-component.html',
  styleUrl: './org-verification-component.scss',
})
export class OrgVerificationComponent implements OnInit {
  activeTab: 'pending' | 'verified' = 'pending';
  pendingOrgs: any[] = [];
  verifiedOrgs: any[] = [];
  isLoading = false;

  constructor(
    private http: HttpClient,
    private tokenService: TokenService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadPending();
  }

  setTab(tab: 'pending' | 'verified') {
    this.activeTab = tab;
    tab === 'pending' ? this.loadPending() : this.loadVerified();
  }

  private getHeaders() {
    return new HttpHeaders({
      Authorization: `Bearer ${this.tokenService.getToken()}`,
    });
  }

  loadPending() {
    this.isLoading = true;
    this.cdr.detectChanges();

    this.http
      .get<any[]>('http://localhost:8082/api/organizations/status/PENDING', {
        headers: this.getHeaders(),
      })
      .subscribe({
        next: (res) => {
          this.pendingOrgs = res;
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error(err);
          this.isLoading = false;
          Swal.fire('Error', 'Failed to load pending organizations', 'error');
          this.cdr.detectChanges();
        },
      });
  }

  loadVerified() {
    this.isLoading = true;
    this.cdr.detectChanges();

    this.http
      .get<any[]>('http://localhost:8082/api/organizations/status/VERIFIED', {
        headers: this.getHeaders(),
      })
      .subscribe({
        next: (res) => {
          this.verifiedOrgs = res;
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error(err);
          this.isLoading = false;
          Swal.fire('Error', 'Failed to load verified organizations', 'error');
          this.cdr.detectChanges();
        },
      });
  }

  verifyOrganization(orgId: number) {
    Swal.fire({
      title: 'Verify Organization?',
      input: 'text',
      inputPlaceholder: 'Add verification remarks',
      showCancelButton: true,
      confirmButtonText: 'Verify ✅',
      confirmButtonColor: '#28a745',
    }).then((res) => {
      if (res.isConfirmed) {
        const remarks = res.value || 'Verified successfully';
        this.http
          .put(
            `http://localhost:8082/api/organizations/verify/${orgId}?remarks=${remarks}`,
            {},
            { headers: this.getHeaders(), responseType: 'text' }
          )
          .subscribe({
            next: (msg) => {
              Swal.fire('Success', msg, 'success');
              this.loadPending();
              this.cdr.detectChanges();
            },
            error: (err) => {
              Swal.fire(
                'Error',
                err.error?.message || 'Failed to verify',
                'error'
              );
              this.cdr.detectChanges();
            },
          });
      }
    });
  }

  deactivateOrganization(orgId: number) {
    Swal.fire({
      title: 'Deactivate Organization?',
      text: 'This will mark the organization as inactive.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Deactivate 🚫',
      confirmButtonColor: '#dc3545',
    }).then((result) => {
      if (result.isConfirmed) {
        this.http
          .patch(
            `http://localhost:8082/api/organizations/${orgId}/deactivate`,
            {},
            { headers: this.getHeaders(), responseType: 'text' }
          )
          .subscribe({
            next: (msg) => {
              Swal.fire('Deactivated', msg, 'success');
              this.loadVerified();
              this.cdr.detectChanges();
            },
            error: (err) => {
              Swal.fire(
                'Error',
                err.error?.message || 'Failed to deactivate',
                'error'
              );
              this.cdr.detectChanges();
            },
          });
      }
    });
  }
}
