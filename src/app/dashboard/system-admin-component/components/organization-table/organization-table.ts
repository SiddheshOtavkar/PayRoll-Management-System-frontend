import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import Swal from 'sweetalert2';
import { Organization } from '../../services/organization';

@Component({
  selector: 'app-organization-table',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './organization-table.html',
  styleUrl: './organization-table.scss',
})
export class OrganizationTable implements OnInit {
  orgs: any[] = [];
  loading = false;
  filterStatus = '';

  constructor(private orgSvc: Organization, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.loadOrganizations();
  }

  loadOrganizations() {
    this.loading = true;
    this.orgSvc.getAllOrganizations().subscribe({
      next: (data) => {
        this.orgs = data;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error fetching organizations:', err);
        this.loading = false;
      },
    });
  }

  filter(status: string) {
    this.filterStatus = status;
    if (!status) {
      this.loadOrganizations();
      return;
    }
    this.loading = true;
    this.orgSvc.getByStatus(status).subscribe({
      next: (data) => {
        this.orgs = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error filtering organizations:', err);
        this.loading = false;
      },
    });
  }

  verify(id: number) {
    Swal.fire({
      title: 'Verify this organization?',
      text: 'Once verified, this organization will be marked as active.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Yes, verify it!',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#0c9a84',
      cancelButtonColor: '#d33',
    }).then((result) => {
      if (result.isConfirmed) {
        this.orgSvc.verifyOrganization(id).subscribe({
          next: () => {
            Swal.fire({
              title: 'Verified!',
              text: 'Organization has been successfully verified.',
              icon: 'success',
              confirmButtonColor: '#0c9a84',
            });
            this.loadOrganizations();
          },
          error: (err) => {
            Swal.fire({
              title: 'Error',
              text: err.error?.message || 'Failed to verify organization.',
              icon: 'error',
              confirmButtonColor: '#d33',
            });
          },
        });
      }
    });
  }

  deactivate(id: number) {
    Swal.fire({
      title: 'Deactivate organization?',
      text: 'This will mark the organization as inactive.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, deactivate it!',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#ffb703',
      cancelButtonColor: '#999',
    }).then((result) => {
      if (result.isConfirmed) {
        this.orgSvc.deactivateOrganization(id).subscribe({
          next: () => {
            Swal.fire({
              title: 'Deactivated!',
              text: 'Organization has been deactivated.',
              icon: 'success',
              confirmButtonColor: '#ffb703',
            });
            this.loadOrganizations();
          },
          error: (err) => {
            Swal.fire({
              title: 'Error',
              text: err.error?.message || 'Failed to deactivate organization.',
              icon: 'error',
              confirmButtonColor: '#d33',
            });
          },
        });
      }
    });
  }
}
