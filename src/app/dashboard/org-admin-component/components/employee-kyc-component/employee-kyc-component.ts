import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import Swal from 'sweetalert2';
import { TokenService } from '../../../../services/token-service';

@Component({
  selector: 'app-employee-kyc',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './employee-kyc-component.html',
  styleUrls: ['./employee-kyc-component.scss']
})
export class EmployeeKycComponent implements OnInit {
  employeeId: number | null = null;
  selectedFile: File | null = null;
  isLoading = false;
  docs: any[] = [];

  constructor(private http: HttpClient, private token: TokenService, private cdr: ChangeDetectorRef) {}

  private headers() {
    return new HttpHeaders({ Authorization: `Bearer ${this.token.getToken()}` });
  }

  ngOnInit(): void {}

  onFileChange(ev: any) { this.selectedFile = ev.target.files?.[0] ?? null; }

  upload() {
    if (!this.employeeId) { Swal.fire('Error', 'Employee ID required', 'warning'); return; }
    if (!this.selectedFile) { Swal.fire('Error', 'Please pick a file', 'warning'); return; }

    const fd = new FormData();
    fd.append('file', this.selectedFile);
    fd.append('docType', 'KYC');
    this.isLoading = true;

    this.http.post(`http://localhost:8082/api/employees/${this.employeeId}/documents`, fd, { headers: this.headers(), responseType: 'text' })
      .subscribe({
        next: () => { Swal.fire('Uploaded', 'Document uploaded', 'success'); this.selectedFile = null; this.fetchDocs(); this.isLoading = false; },
        error: (err) => { Swal.fire('Error', err?.error?.message || 'Upload failed', 'error'); this.isLoading = false; }
      });
  }

  fetchDocs() {
    if (!this.employeeId) { this.docs = []; return; }
    this.isLoading = true;
    this.http.get<any[]>(`http://localhost:8082/api/employees/${this.employeeId}/documents`, { headers: this.headers() })
      .subscribe({
        next: (res) => { this.docs = res; this.isLoading = false; this.cdr.detectChanges(); },
        error: (err) => { console.error(err); this.isLoading = false; Swal.fire('Error', 'Failed to fetch docs', 'error'); }
      });
  }

  view(url: string) { window.open(url, '_blank'); }

  download(url: string, name: string) {
    // force download via anchor
    const a = document.createElement('a');
    a.href = url;
    a.download = name || 'document';
    document.body.appendChild(a);
    a.click();
    a.remove();
  }
}
