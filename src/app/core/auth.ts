import { Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class AuthService {
  isAuthenticated = signal<boolean>(false);
  currentUser = signal<string>('');

  constructor(private router: Router) {}

  login(username: string, password: string) {
    console.log('Login attempt:', username, password); // Debug log
    
    if (username === 'admin' && password === 'admin123') {
      this.isAuthenticated.set(true);
      this.currentUser.set(username);
      
      // Use absolute path with leading slash
      this.router.navigate(['/employee']).then(success => {
        console.log('Navigation success:', success);
      }).catch(err => {
        console.error('Navigation error:', err);
      });
    } else {
      alert('Invalid Credentials! Use admin/admin123');
    }
  }

  logout() {
    this.isAuthenticated.set(false);
    this.currentUser.set('');
    this.router.navigate(['/login']);
  }
}