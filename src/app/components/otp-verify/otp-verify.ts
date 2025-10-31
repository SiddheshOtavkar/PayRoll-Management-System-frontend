import { CommonModule } from '@angular/common';
import { Component, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import emailjs from '@emailjs/browser';

@Component({
  selector: 'app-otp-verify',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './otp-verify.html',
  styleUrl: './otp-verify.scss',
})
export class OtpVerify {
  email = '';
  otpSent = false;
  isLoading = false;
  message = '';
  enteredOtp = '';
  generatedOtp = '';
  isError = false;

  constructor(private router: Router, private cdr: ChangeDetectorRef) {}

  sendOtp() {
    if (!this.email.trim()) {
      this.message = 'Please enter your email.';
      this.isError = true;
      return;
    }

    this.isLoading = true;
    this.cdr.detectChanges(); // 🔄 force immediate UI update

    this.generatedOtp = Math.floor(1000 + Math.random() * 9000).toString();
    const expiryTime = new Date(Date.now() + 15 * 60000).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

    const templateParams = {
      email: this.email,
      passcode: this.generatedOtp,
      time: expiryTime,
    };

    emailjs
      .send('service_k55x25q', 'template_szcg0rr', templateParams, 'hfhZmns0DDLnMcelx')
      .then(() => {
        this.isLoading = false;
        this.otpSent = true;
        this.message = `✅ OTP sent successfully to ${this.email}`;
        this.isError = false;
        this.cdr.detectChanges(); // ✅ forces UI refresh now
      })
      .catch((error) => {
        console.error('EmailJS Error:', error);
        this.isLoading = false;
        this.message = '❌ Failed to send OTP. Please try again.';
        this.isError = true;
        this.cdr.detectChanges(); // ✅ update screen for error too
      });
  }

  verifyOtp() {
    if (!this.enteredOtp.trim()) {
      this.message = 'Please enter the OTP.';
      this.isError = true;
      this.cdr.detectChanges();
      return;
    }

    if (this.enteredOtp === this.generatedOtp) {
      this.message = '✅ OTP verified successfully!';
      this.isError = false;
      localStorage.setItem('otpVerified', 'true');

      this.cdr.detectChanges();

      setTimeout(() => {
        this.router.navigate(['/forgot-password']);
      }, 1500);
    } else {
      this.message = '❌ Invalid OTP. Please try again.';
      this.isError = true;
      this.cdr.detectChanges();
    }
  }
}
