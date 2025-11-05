// Very simple login: calls /api/auth/login. The API sets an HttpOnly cookie.
// On success, navigate to /faults; no tokens are read or stored in JS.
import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Api } from '../../shared/api';

@Component({
  selector: 'app-login',
  imports: [CommonModule],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class LoginComponent {
  private api = inject(Api);
  private router = inject(Router);

  username = signal('demo');  // demo defaults
  password = signal('pass');
  loading  = signal(false);
  error    = signal<string | null>(null);

  async submit(e: Event) {
    e.preventDefault();
    this.loading.set(true);
    this.error.set(null);
    try {
      await this.api.login(this.username(), this.password()).toPromise();
      this.router.navigateByUrl('/faults');
    } catch {
      this.error.set('Invalid credentials');
    } finally {
      this.loading.set(false);
    }
  }
}