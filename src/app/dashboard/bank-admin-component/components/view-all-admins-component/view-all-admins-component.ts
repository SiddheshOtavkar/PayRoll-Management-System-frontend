import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import Swal from 'sweetalert2';
import { TokenService } from '../../../../services/token-service';

@Component({
  selector: 'app-view-all-admins',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './view-all-admins-component.html',
  styleUrl: './view-all-admins-component.scss',
})
export class ViewAllAdminsComponent implements OnInit {
  admins: any[] = [];
  filteredAdmins: any[] = [];
  activeFilter: string = 'ALL';
  isLoading = false;

  constructor(
    private http: HttpClient,
    private tokenService: TokenService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadAdmins();
  }

  private getHeaders() {
    return new HttpHeaders({
      Authorization: `Bearer ${this.tokenService.getToken()}`,
    });
  }

  /** 🔄 Fetch all admins */
  loadAdmins() {
    this.isLoading = true;
    this.http
      .get<any[]>('http://localhost:8081/api/auth/admins', {
        headers: this.getHeaders(),
      })
      .subscribe({
        next: (res) => {
          this.admins = res;
          this.filteredAdmins = res;
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error(err);
          this.isLoading = false;
          Swal.fire('Error', 'Failed to load admin list', 'error');
        },
      });
  }

  /** 🔍 Filter admins by role */
  filterByRole(role: string) {
    this.activeFilter = role;
    if (role === 'ALL') this.filteredAdmins = this.admins;
    else this.filteredAdmins = this.admins.filter((a) => a.role === role);
  }

  /** ✅ Approve Admin */
  approveAdmin(admin: any) {
    Swal.fire({
      title: `Approve ${admin.username}?`,
      text: 'Once approved, this admin can log in and manage data.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Approve ✅',
      confirmButtonColor: '#28a745',
    }).then((result) => {
      if (result.isConfirmed) {
        this.http
          .put(
            `http://localhost:8081/api/auth/approve/${admin.userId}`,
            {},
            { headers: this.getHeaders(), responseType: 'text' }
          )
          .subscribe({
            next: (msg) => {
              Swal.fire('Success', msg, 'success');
              this.loadAdmins();
            },
            error: (err) => {
              console.error(err);
              Swal.fire('Error', err.error?.message || 'Approval failed', 'error');
            },
          });
      }
    });
  }

  /** 🚫 Deactivate Admin */
  deactivateAdmin(admin: any) {
    Swal.fire({
      title: `Deactivate ${admin.username}?`,
      text: 'They will lose access until reactivated.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Deactivate 🚫',
      confirmButtonColor: '#d9534f',
    }).then((result) => {
      if (result.isConfirmed) {
        this.http
          .patch(
            `http://localhost:8081/api/auth/admins/${admin.userId}/inactivate`,
            {},
            { headers: this.getHeaders(), responseType: 'text' }
          )
          .subscribe({
            next: (msg) => {
              Swal.fire('Deactivated', msg, 'success');
              this.loadAdmins();
            },
            error: (err) => {
              console.error(err);
              Swal.fire('Error', err.error?.message || 'Deactivation failed', 'error');
            },
          });
      }
    });
  }

  /** 🔄 Activate Admin */
  activateAdmin(admin: any) {
    Swal.fire({
      title: `Activate ${admin.username}?`,
      text: 'They will regain access to the system.',
      icon: 'info',
      showCancelButton: true,
      confirmButtonText: 'Activate ✅',
      confirmButtonColor: '#007bff',
    }).then((result) => {
      if (result.isConfirmed) {
        this.http
          .patch(
            `http://localhost:8081/api/auth/admins/${admin.userId}/activate`,
            {},
            { headers: this.getHeaders(), responseType: 'text' }
          )
          .subscribe({
            next: (msg) => {
              Swal.fire('Activated', msg, 'success');
              this.loadAdmins();
            },
            error: (err) => {
              console.error(err);
              Swal.fire('Error', err.error?.message || 'Activation failed', 'error');
            },
          });
      }
    });
  }
}
