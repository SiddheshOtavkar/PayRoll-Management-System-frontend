import { ChangeDetectorRef, Component } from '@angular/core';
import { BankService } from '../../../system-admin-component/services/bank-service';
import Swal from 'sweetalert2';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-vendor-payment-component',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './vendor-payment-component.html',
  styleUrl: './vendor-payment-component.scss',
})
export class VendorPaymentComponent {
  vendorPayment = {
    orgAccount: '',
    vendorAccount: '',
    vendorIFSC: '',
    amount: null,
    remarks: '',
  };

  isSubmitting = false;

  constructor(private bankService: BankService, private cdr: ChangeDetectorRef) {}

  /** ✅ Submit Vendor Payment Request */
  onSubmit() {
    if (
      !this.vendorPayment.orgAccount ||
      !this.vendorPayment.vendorAccount ||
      !this.vendorPayment.vendorIFSC ||
      !this.vendorPayment.amount
    ) {
      Swal.fire('Missing Fields', 'Please fill all required fields.', 'warning');
      return;
    }

    this.isSubmitting = true;

    this.bankService.makeVendorPayment(this.vendorPayment).subscribe({
      next: (res) => {
        this.isSubmitting = false;
        this.cdr.detectChanges(); // 👈 ensure UI updates

        Swal.fire({
          title: '✅ Payment Successful',
          html: `
            <b>From:</b> ${res.fromAccount}<br>
            <b>To:</b> ${res.toAccount}<br>
            <b>Amount:</b> ₹${res.amount}<br>
            <b>Status:</b> ${res.status}<br>
            <b>Remarks:</b> ${res.remarks}
          `,
          icon: 'success',
          confirmButtonColor: '#004d99',
        });

        // Reset form AFTER modal closes
        Swal.getConfirmButton()?.addEventListener('click', () => {
          this.vendorPayment = { orgAccount: '', vendorAccount: '', vendorIFSC: '', amount: null, remarks: '' };
          this.cdr.detectChanges();
        });
      },
      error: (err) => {
        this.isSubmitting = false;
        this.cdr.detectChanges(); // 👈 refresh UI
        Swal.fire('❌ Payment Failed', err.error?.message || 'Something went wrong', 'error');
      },
    });
  }
}