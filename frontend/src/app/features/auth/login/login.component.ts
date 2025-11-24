import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {
  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    senha: ['', [Validators.required]]
  });
  loading = false;
  errorMessage = '';

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {}

  submit() {
    if (this.form.invalid) return;
    this.loading = true;
    this.errorMessage = '';
    const email = this.form.value.email!;
    const senha = this.form.value.senha!;
    this.auth.loginClient(email, senha).subscribe({
      next: () => {
        const redirect = new URLSearchParams(location.search).get('redirect') || '/cardapio';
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
