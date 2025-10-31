import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TokenService } from '../../../../services/token-service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-upload-emp-kyc',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './upload-emp-kyc.html',
  styleUrl: './upload-emp-kyc.scss',
})
export class UploadEmpKyc implements OnInit {
  selectedFile: File | null = null;
  selectedDocType: string = '';
  uploadedDocs: any[] = [];
  isUploading = false;
  isLoadingDocs = false;
  employeeId: number | null = null;

  documentTypes = ['PAN', 'AADHAAR', 'PASSPORT', 'DRIVING_LICENSE'];

  constructor(
    private http: HttpClient,
    private tokenService: TokenService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.fetchEmployeeProfile();
  }

  /** 🔹 Auth headers helper */
  private getHeaders(): HttpHeaders {
    return new HttpHeaders({
      Authorization: `Bearer ${this.tokenService.getToken()}`,
    });
  }

  /** 🔹 Step 1: Get employeeId from /my-profile */
  fetchEmployeeProfile() {
    this.http
      .get<any>('http://localhost:8083/api/employees/my-profile', {
        headers: this.getHeaders(),
      })
      .subscribe({
        next: (res) => {
          this.employeeId = res.employeeId;
          this.fetchUploadedDocuments();
        },
        error: (err) => {
          console.error('❌ Failed to fetch employee profile:', err);
          Swal.fire('Error', 'Unable to fetch your profile.', 'error');
        },
      });
  }

  /** 🔹 Step 2: Fetch all previously uploaded docs */
  fetchUploadedDocuments() {
    if (!this.employeeId) return;
    this.isLoadingDocs = true;

    this.http
      .get<any[]>(`http://localhost:8083/api/employees/${this.employeeId}/documents`, {
        headers: this.getHeaders(),
      })
      .subscribe({
        next: (docs) => {
          this.uploadedDocs = docs || [];
          this.isLoadingDocs = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('❌ Error fetching uploaded documents:', err);
          this.isLoadingDocs = false;
        },
      });
  }

  /** 🔹 Step 3: Handle file select */
  onFileSelected(event: any) {
    this.selectedFile = event.target.files[0];
  }

  /** 🔹 Step 4: Upload document */
  uploadDocument() {
    if (!this.selectedFile || !this.selectedDocType) {
      Swal.fire('⚠️ Missing Info', 'Please select a document type and file.', 'warning');
      return;
    }

    const formData = new FormData();
    formData.append('file', this.selectedFile);
    formData.append('docType', this.selectedDocType);

    this.isUploading = true;

    this.http
      .post(`http://localhost:8083/api/employees/${this.employeeId}/documents`, formData, {
        headers: this.getHeaders(),
        responseType: 'text', // ✅ FIX for "Unexpected token" error
      })
      .subscribe({
        next: (res) => {
          Swal.fire('✅ Success', res || 'Document uploaded successfully!', 'success');
          this.selectedFile = null;
          this.selectedDocType = '';
          this.fetchUploadedDocuments();
          this.isUploading = false;
        },
        error: (err) => {
          console.error('❌ Upload failed:', err);
          Swal.fire('❌ Error', 'Failed to upload document.', 'error');
          this.isUploading = false;
        },
      });
  }
}