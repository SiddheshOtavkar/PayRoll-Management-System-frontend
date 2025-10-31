import { CommonModule } from '@angular/common';
import { Component, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth-service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  username = '';
  password = '';
  captchaInput = '';
  captchaCode = '';
  showPassword = false;

  usernameError = '';
  passwordError = '';
  captchaError = '';
  invalidCreds = '';
  isLoading = false;

  constructor(
    private router: Router,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {
    this.generateCaptcha();
  }

  // ✅ Generate a random captcha string
  generateCaptcha() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    this.captchaCode = Array.from({ length: 5 }, () =>
      chars.charAt(Math.floor(Math.random() * chars.length))
    ).join('');
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  login() {
    this.usernameError = '';
    this.passwordError = '';
    this.captchaError = '';
    this.invalidCreds = '';

    if (!this.username.trim()) this.usernameError = 'Please enter username';
    if (!this.password.trim()) this.passwordError = 'Please enter password';
    if (this.captchaInput.trim().toLowerCase() !== this.captchaCode.toLowerCase())
      this.captchaError = 'Invalid captcha, please try again.';

    if (this.usernameError || this.passwordError || this.captchaError) {
      this.cdr.detectChanges();
      return;
    }

    this.isLoading = true;
    this.cdr.detectChanges();

    this.authService.login({ username: this.username, password: this.password }).subscribe({
      next: () => {
        console.log('✅ Login successful');
        this.isLoading = false;
        this.invalidCreds = '';
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.isLoading = false;
        console.error('❌ Login failed:', err);

        // 🧠 Parse backend error (your backend sends JSON as string with status 500)
        let parsedError: any = {};
        try {
          parsedError =
            typeof err.error === 'string' ? JSON.parse(err.error) : err.error;
        } catch {
          parsedError = err.error;
        }

        const backendMsg = parsedError?.message?.toLowerCase() || '';

        // ✅ Show SweetAlert2 popup for "not approved" users
        if (
          (err.status === 403 || err.status === 500) &&
          backendMsg.includes('not approved')
        ) {
          Swal.fire({
            icon: 'info',
            title: 'Account Not Approved',
            text: 'You are not approved yet by admin. Please try again after some time.',
            confirmButtonColor: '#3085d6',
          });
        }
        // 🧩 Handle other errors normally
        else if (err.status === 404) {
          this.invalidCreds = 'User not found.';
        } else if (err.status === 0) {
          this.invalidCreds = 'Server not reachable.';
        } else {
          this.invalidCreds = 'Invalid username or password.';
        }

        // ♻️ Regenerate captcha after failure
        this.generateCaptcha();
        this.captchaInput = '';
        this.cdr.detectChanges();
      },
    });
  }
}
