import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './admin-login.component.html',
  styleUrls: ['./admin-login.component.scss']
})
export class AdminLoginComponent {
  form = this.fb.group({
    username: ['', [Validators.required]],
    password: ['', [Validators.required]]
  });
  loading = false;
  errorMessage = '';

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {}

  submit() {
    if (this.form.invalid) return;
    this.loading = true;
    this.errorMessage = '';
    const { username, password } = this.form.value as { username: string; password: string };
    this.auth.loginAdmin(username, password).subscribe({
      next: () => {
        const redirect = new URLSearchParams(location.search).get('redirect') || '/admin';
        this.router.navigate([redirect]);
      },
      error: (err) => {
        this.errorMessage = err.message || 'Erro ao fazer login';
        this.loading = false;
      },
      complete: () => {
        this.loading = false;
      }
    });
  }
}
