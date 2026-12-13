import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../core/auth';
import { NgClass } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, NgClass],
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  
  showPassword = false;
  isLoading = signal(false);
  showSuccess = signal(false);

  loginForm = this.fb.group({
    username: ['', [Validators.required, Validators.minLength(3)]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  onSubmit() {
    if (this.loginForm.valid) {
      this.isLoading.set(true);
      const { username, password } = this.loginForm.value;
      
      // Simulate API call delay for animation
      setTimeout(() => {
        this.authService.login(username!, password!);
        this.isLoading.set(false);
        this.showSuccess.set(true);
        
        // Hide success message after 2 seconds
        setTimeout(() => {
          this.showSuccess.set(false);
        }, 2000);
      }, 1500);
    } else {
      this.loginForm.markAllAsTouched();
    }
  }
  
}