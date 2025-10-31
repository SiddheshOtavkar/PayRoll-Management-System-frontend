import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import Swal from 'sweetalert2';
import { TokenService } from '../../../../services/token-service';

@Component({
  selector: 'app-admin-table',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-table.html',
  styleUrl: './admin-table.scss',
})
export class AdminTable implements OnInit {
  admins: any[] = [];
  loading = false;

  constructor(
    private http: HttpClient,
    private tokenService: TokenService,
    private cd: ChangeDetectorRef // 👈 ADD THIS
  ) {}

  ngOnInit(): void {
    this.loadAdmins();
  }

  private getAuthHeaders() {
    const token = this.tokenService.getToken();
    return new HttpHeaders({ Authorization: `Bearer ${token}` });
  }

  loadAdmins() {
    this.loading = true;
    this.http
      .get<any[]>('http://localhost:8081/api/auth/admins', {
        headers: this.getAuthHeaders(),
      })
      .subscribe({
        next: (data) => {
          console.log('✅ Admin data:', data);
          this.admins = data;
          this.loading = false;
          this.cd.detectChanges(); // 👈 FORCE UI UPDATE
        },
        error: (err) => {
          console.error('❌ Error loading admins:', err);
          this.loading = false;
          this.cd.detectChanges(); // 👈 Force UI even on error
          Swal.fire('Error', 'Failed to load admins. Check console.', 'error');
        },
      });
  }

  activate(id: number) {
    Swal.fire({
      title: 'Activate this admin?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Yes, activate',
    }).then((res) => {
      if (res.isConfirmed) {
        this.http
          .patch(
            `http://localhost:8081/api/superadmin/admins/${id}/activate`,
            {},
            {
              headers: this.getAuthHeaders(),
              responseType: 'text',
            }
          )
          .subscribe({
            next: () => {
              Swal.fire('Activated!', 'Admin activated successfully.', 'success');
              this.loadAdmins(); // reload & trigger detectChanges
            },
            error: (err) => {
              console.error(err);
              Swal.fire('Error', 'Activation failed.', 'error');
            },
          });
      }
    });
  }

  deactivate(id: number) {
    Swal.fire({
      title: 'Deactivate this admin?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, deactivate',
    }).then((res) => {
      if (res.isConfirmed) {
        this.http
          .patch(
            `http://localhost:8081/api/superadmin/admins/${id}/inactivate`,
            {},
            {
              headers: this.getAuthHeaders(),
              responseType: 'text',
            }
          )
          .subscribe({
            next: () => {
              Swal.fire('Deactivated!', 'Admin deactivated successfully.', 'success');
              this.loadAdmins();
            },
            error: (err) => {
              console.error(err);
              Swal.fire('Error', 'Deactivation failed.', 'error');
            },
          });
      }
    });
  }
}
