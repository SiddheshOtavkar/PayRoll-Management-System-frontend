import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import Swal from 'sweetalert2';
import { TokenService } from '../../../../services/token-service';

@Component({
  selector: 'app-view-org-kyc',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './view-org-kyc-component.html',
  styleUrl: './view-org-kyc-component.scss',
})
export class ViewOrgKycComponent implements OnInit {
  organizations: any[] = [];
  selectedOrgDocs: any[] = [];
  isLoading = false;
  expandedOrgId: number | null = null;

  constructor(
    private http: HttpClient,
    private tokenService: TokenService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadOrganizations();
  }

  private getHeaders() {
    return new HttpHeaders({
      Authorization: `Bearer ${this.tokenService.getToken()}`,
    });
  }

  /** 🏢 Fetch all organizations that have KYC docs */
  loadOrganizations() {
    this.isLoading = true;
    this.http
      .get<any[]>('http://localhost:8082/api/organizations', {
        headers: this.getHeaders(),
      })
      .subscribe({
        next: (res) => {
          this.organizations = res.filter((o) => o.kycDocumentIds && o.kycDocumentIds.length > 0);
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: () => {
          this.isLoading = false;
          Swal.fire('Error', 'Failed to load organizations', 'error');
        },
      });
  }

  /** 📂 Expand docs for selected organization */
  toggleOrgDocs(orgId: number) {
    if (this.expandedOrgId === orgId) {
      this.expandedOrgId = null;
      this.selectedOrgDocs = [];
      return;
    }

    this.expandedOrgId = orgId;
    this.selectedOrgDocs = [];
    this.isLoading = true;

    this.http
      .get<any[]>(`http://localhost:8087/api/documents/${orgId}`, {
        headers: this.getHeaders(),
      })
      .subscribe({
        next: (docs) => {
          this.selectedOrgDocs = docs;
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.isLoading = false;
          Swal.fire('Error', 'Failed to load KYC documents', 'error');
        },
      });
  }

  /** 🔗 Open file in a new tab */
  openDocument(url: string) {
    window.open(url, '_blank');
  }

  /** ⬇️ Download file (forces attachment download from Cloudinary) */
  downloadDocument(url: string, fileName: string) {
    // If Cloudinary URL, add fl_attachment
    let downloadUrl = url;
    if (url.includes('cloudinary.com') && !url.includes('fl_attachment')) {
      downloadUrl = url.replace('/upload/', '/upload/fl_attachment/');
    }

    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = fileName;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}
