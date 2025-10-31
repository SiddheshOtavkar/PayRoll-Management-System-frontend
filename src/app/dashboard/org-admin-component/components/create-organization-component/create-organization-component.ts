import { Component, OnInit, Output, EventEmitter, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import Swal from 'sweetalert2';
import { TokenService } from '../../../../services/token-service';
import { AuthService } from '../../../../services/auth-service';

@Component({
  selector: 'app-create-organization',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './create-organization-component.html',
  styleUrls: ['./create-organization-component.scss']
})
export class CreateOrganizationComponent implements OnInit {
  @Output() organizationCreated = new EventEmitter<void>();

  organization = {
    orgName: '',
    contactEmail: '',
    contactNumber: '',
    address: '',
    bankId: null,
    createdByUserId: 0,
    orgAdminId: 0,
    kycDocumentIds: [] as string[],
  };

  banks = [
    { id: 1, name: 'State Bank of India (SBI)' },
    { id: 2, name: 'HDFC Bank' },
    { id: 3, name: 'ICICI Bank' },
  ];

  selectedFiles: File[] = [];
  uploadedDocs: string[] = [];
  createdOrgId: number | null = null;
  isSubmitting = false;
  isUploading = false;

  // ✅ new flags
  isOrgCreated = false;
  isUploadComplete = false;

  constructor(
    private http: HttpClient,
    private tokenService: TokenService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    const user = this.tokenService.getUser();
    if (user) {
      this.organization.createdByUserId = user.userId;
      this.organization.orgAdminId = user.userId;
    }
  }

  private getHeaders() {
    return new HttpHeaders({
      Authorization: `Bearer ${this.tokenService.getToken()}`,
    });
  }

  onFilesSelected(event: any) {
    this.selectedFiles = Array.from(event.target.files);
  }

  async submitOrganization() {
    if (!this.organization.orgName || !this.organization.contactEmail || !this.organization.bankId) {
      Swal.fire('Missing Info', 'Please fill all required fields.', 'warning');
      return;
    }

    this.isSubmitting = true;
    try {
      const res: any = await this.http
        .post('http://localhost:8082/api/organizations', this.organization, {
          headers: this.getHeaders(),
        })
        .toPromise();

      this.createdOrgId = res.orgId || res.id;
      this.isOrgCreated = true; // ✅ hide form, show upload section
      this.cdr.detectChanges();

      Swal.fire({
        icon: 'success',
        title: 'Organization Created!',
        text: `Organization ID: ${this.createdOrgId}. Now upload KYC documents.`,
        confirmButtonColor: '#16a085',
      });

    } catch (err: any) {
      Swal.fire('Error', err.error?.message || 'Failed to create organization', 'error');
    } finally {
      this.isSubmitting = false;
    }
  }

  async uploadDocsForCreatedOrg() {
    if (!this.createdOrgId) {
      Swal.fire('Error', 'Please create the organization first.', 'warning');
      return;
    }

    if (this.selectedFiles.length === 0) {
      Swal.fire('No Files', 'Please select files to upload.', 'warning');
      return;
    }

    this.isUploading = true;
    try {
      const docIds = await this.uploadDocuments(this.createdOrgId);
      this.organization.kycDocumentIds = docIds;

      await this.http
        .put(`http://localhost:8082/api/organizations/${this.createdOrgId}`, this.organization, {
          headers: this.getHeaders(),
        })
        .toPromise();

      Swal.fire({
        icon: 'success',
        title: 'Documents Uploaded!',
        text: 'Your KYC documents are successfully submitted. Please wait for Bank Admin approval.',
        confirmButtonColor: '#16a085',
      });

      this.isUploadComplete = true; // ✅ switch to success state

    } catch (err) {
      console.error(err);
      Swal.fire('Error', 'Document upload failed.', 'error');
    } finally {
      setTimeout(() => {
        this.isUploading = false;
        this.cdr.detectChanges();
      }, 0);
    }
  }

  async uploadDocuments(orgId: number): Promise<string[]> {
    const docIds: string[] = [];
    const role = this.tokenService.getUser()?.role?.replace('ROLE_', '') || 'UNKNOWN';

    for (const file of this.selectedFiles) {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('uploadedBy', role);
      formData.append('referenceId', orgId.toString());

      try {
        const res: any = await this.http
          .post('http://localhost:8087/api/documents/upload', formData)
          .toPromise();
        if (res && res.id) {
          docIds.push(res.id.toString());
          this.uploadedDocs.push(res.fileName);
        }
      } catch (err) {
        console.error('❌ Document upload failed:', err);
      }
    }
    return docIds;
  }

  logout() {
    this.authService.logout();
  }
}
