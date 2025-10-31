import { CommonModule } from '@angular/common';
import { Component, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../services/auth-service';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './forgot-password.html',
  styleUrl: './forgot-password.scss',
})
export class ForgotPassword {
  email = '';
  newPassword = '';
  confirmPassword = '';

  emailError = '';
  newPasswordError = '';
  confirmPasswordError = '';
  successMsg = '';
  errorMsg = '';
  isLoading = false;

  showNewPassword = false;
  showConfirmPassword = false;

  constructor(
    private router: Router,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {
    // ✅ Ensure OTP was verified before access
    const verified = localStorage.getItem('otpVerified');
    if (verified !== 'true') {
      this.router.navigate(['/otp-verify']);
    }
  }

  // 👁️ Toggle visibility
  toggleNewPasswordVisibility() {
    this.showNewPassword = !this.showNewPassword;
  }

  toggleConfirmPasswordVisibility() {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  goBackToLogin() {
    // Clear OTP flag when user cancels password reset
    localStorage.removeItem('otpVerified');
    this.router.navigate(['/login']);
  }

  // 🔐 Reset Password
  resetPassword() {
    // Reset messages
    this.emailError = '';
    this.newPasswordError = '';
    this.confirmPasswordError = '';
    this.successMsg = '';
    this.errorMsg = '';

    // Validation
    if (!this.email.trim()) this.emailError = 'Please enter your email';
    if (!this.newPassword.trim()) this.newPasswordError = 'Please enter new password';
    if (!this.confirmPassword.trim()) this.confirmPasswordError = 'Please confirm your password';
    if (this.newPassword !== this.confirmPassword) this.errorMsg = 'Passwords do not match';

    // Stop if validation fails
    if (this.emailError || this.newPasswordError || this.confirmPasswordError || this.errorMsg)
      return;

    this.isLoading = true;

    // ✅ Call backend API
    this.authService.resetPassword(this.email, this.newPassword).subscribe({
      next: (res: string) => {
        this.successMsg = res || 'Password reset successfully!';
        this.isLoading = false;

        // clear OTP verification
        localStorage.removeItem('otpVerified');

        this.cdr.detectChanges(); // ⚡ ensure UI refreshes
        setTimeout(() => this.router.navigate(['/login']), 1500);
      },
      error: (err: HttpErrorResponse) => {
        console.error('Forgot password error:', err);
        this.errorMsg = err.error?.message || 'Failed to reset password';
        this.isLoading = false;
        this.cdr.detectChanges(); // ⚡ force UI update (Angular 20 fix)
      },
    });
  }
}
