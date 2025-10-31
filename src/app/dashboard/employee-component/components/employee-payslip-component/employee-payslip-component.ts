import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { EmployeeService } from '../../services/employee-service';
import Swal from 'sweetalert2';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-employee-payslip-component',
   standalone: true,
  imports: [CommonModule],
  templateUrl: './employee-payslip-component.html',
  styleUrl: './employee-payslip-component.scss'
})
export class EmployeePayslipComponent implements OnInit {
  payslips: any[] = [];
  isLoading = true;

  constructor(private employeeService: EmployeeService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.loadMyPayslips();
  }

  /** ✅ Fetch logged-in employee's salary slips */
  loadMyPayslips() {
    this.employeeService.getMySalarySlips().subscribe({
      next: (res) => {
        this.payslips = res;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('❌ Failed to load payslips:', err);
        this.isLoading = false;
        Swal.fire('Error', 'Unable to fetch payslips', 'error');
      },
    });
  }

  /** ✅ Open slip PDF in new tab */
  viewSlip(url: string) {
    const fullUrl = url.startsWith('http') ? url : `http://localhost:8085${url}`;
    window.open(fullUrl, '_blank');
  }
}
