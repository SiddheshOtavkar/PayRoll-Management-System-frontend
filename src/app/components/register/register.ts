import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth-service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrls: ['./register.scss'],
})
export class Register {
  user: {
    username: string;
    password: string;
    email: string;
    firstName: string;
    lastName: string;
    phone: string;
    role: string;
    organizationId?: number; // ✅ keep it as number (optional)
  } = {
    username: '',
    password: '',
    email: '',
    firstName: '',
    lastName: '',
    phone: '',
    role: '',
  };

  showPassword = false;
  firstNameError = '';
  lastNameError = '';
  emailError = '';
  usernameError = '';
  passwordError = '';
  phoneError = '';
  roleError = '';
  organizationError = '';
  successMsg = '';
  errorMsg = '';
  isLoading = false;

  constructor(private router: Router, private authService: AuthService) {}

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  onRoleChange() {
    // Clear org ID when switching away from Employee
    if (this.user.role !== 'ROLE_ORG_EMPLOYEE') {
      delete this.user.organizationId;
      this.organizationError = '';
    }
  }

  register() {
    // Reset messages
    this.firstNameError = this.lastNameError = this.emailError = '';
    this.usernameError = this.passwordError = this.roleError = '';
    this.phoneError = this.organizationError = '';
    this.successMsg = this.errorMsg = '';

    // ✅ Validation
    if (!this.user.firstName.trim()) this.firstNameError = 'First name is required';
    if (!this.user.lastName.trim()) this.lastNameError = 'Last name is required';
    if (!this.user.email.trim()) this.emailError = 'Email is required';
    if (!this.user.phone.trim()) this.phoneError = 'Mobile number is required';
    else if (!/^[0-9]{10}$/.test(this.user.phone))
      this.phoneError = 'Enter a valid 10-digit mobile number';
    if (!this.user.username.trim()) this.usernameError = 'Username is required';
    if (!this.user.password.trim()) this.passwordError = 'Password is required';
    if (!this.user.role.trim()) this.roleError = 'Role is required';

    // ✅ Org ID check — only for employees
    const orgIdInput = (document.querySelector('input[name="organizationId"]') as HTMLInputElement)?.value;
    if (this.user.role === 'ROLE_ORG_EMPLOYEE') {
      if (!orgIdInput || orgIdInput.trim() === '') {
        this.organizationError = 'Organization ID is required for employees';
      } else {
        this.user.organizationId = Number(orgIdInput); // ✅ ensure numeric
      }
    }

    if (
      this.firstNameError ||
      this.lastNameError ||
      this.emailError ||
      this.usernameError ||
      this.passwordError ||
      this.roleError ||
      this.phoneError ||
      this.organizationError
    ) {
      this.errorMsg = 'Please fill all mandatory fields.';
      return;
    }

    console.log('📦 Registration payload:', this.user);

    this.isLoading = true;

    // ✅ Call backend API
    this.authService.register(this.user).subscribe({
      next: () => {
        this.isLoading = false;
        this.successMsg = 'Registration successful! Awaiting approval.';
        setTimeout(() => this.router.navigate(['/login']), 1500);
      },
      error: (err) => {
        this.isLoading = false;
        console.error(err);
        if (err.status === 409)
          this.errorMsg = 'Username or email already exists.';
        else this.errorMsg = 'Registration failed. Please try again.';
      },
    });
  }
}
