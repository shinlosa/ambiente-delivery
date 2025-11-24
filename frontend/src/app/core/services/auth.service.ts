import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { tap, catchError, map } from 'rxjs/operators';
import { environment } from '../../../environments/environment.development';

export type UserRole = 'client' | 'admin';

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  cliente_id?: number;
  endereco?: string;
  telefone?: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.api.baseUrl}/api`;
  private readonly STORAGE_KEY = 'ambiente_auth_user';
  private userSubject = new BehaviorSubject<AuthUser | null>(this.readStoredUser());

  user$ = this.userSubject.asObservable();

  get user(): AuthUser | null {
    return this.userSubject.value;
  }

  isLoggedIn(): boolean {
    return !!this.userSubject.value;
  }

  isAdmin(): boolean {
    return this.userSubject.value?.role === 'admin';
  }

  isClient(): boolean {
    return this.userSubject.value?.role === 'client';
  }

  loginClient(email: string, senha: string): Observable<AuthUser> {
    return this.http.post<{ usuario: any; token: string }>(
      `${this.apiUrl}/auth/login`,
      { email, senha }
    ).pipe(
      map(response => {
        // Verificar se é realmente um cliente
        if (response.usuario.tipo !== 'cliente') {
          throw new Error('Este usuário não é um cliente. Use o login de admin.');
        }
        const user: AuthUser = { 
          id: response.usuario.id,
          name: response.usuario.nome,
          email: response.usuario.email,
          role: 'client' as UserRole,
          cliente_id: response.usuario.cliente_id,
          endereco: response.usuario.endereco,
          telefone: response.usuario.telefone
        };
        this.persist(user);
        localStorage.setItem('auth_token', response.token);
        return user;
      }),
      catchError(err => throwError(() => new Error(err.error?.error || err.message || 'Erro ao fazer login')))
    );
  }

  loginAdmin(username: string, password: string): Observable<AuthUser> {
    return this.http.post<{ usuario: any; token: string }>(
      `${this.apiUrl}/auth/login`,
      { email: username, senha: password }
    ).pipe(
      map(response => {
        // Verificar se é realmente um admin
        if (response.usuario.tipo !== 'admin') {
          throw new Error('Este usuário não é um administrador. Use o login de cliente.');
        }
        const user: AuthUser = { 
          id: response.usuario.id,
          name: response.usuario.nome,
          email: response.usuario.email,
          role: 'admin' as UserRole
        };
        this.persist(user);
        localStorage.setItem('auth_token', response.token);
        return user;
      }),
      catchError(err => throwError(() => new Error(err.error?.error || err.message || 'Credenciais inválidas')))
    );
  }

  registerClient(dados: {
    nome: string;
    email: string;
    telefone: string;
    endereco: string;
    senha: string;
  }): Observable<AuthUser> {
    return this.http.post<{ usuario: any; token: string }>(
      `${this.apiUrl}/auth/registro`,
      { ...dados, tipo: 'cliente' }
    ).pipe(
      map(response => {
        const user: AuthUser = { 
          id: response.usuario.id,
          name: response.usuario.nome,
          email: response.usuario.email,
          role: 'client' as UserRole,
          cliente_id: response.usuario.cliente_id,
          endereco: response.usuario.endereco,
          telefone: response.usuario.telefone
        };
        this.persist(user);
        localStorage.setItem('auth_token', response.token);
        return user;
      }),
      catchError(err => throwError(() => err))
    );
  }

  logout(): void {
    localStorage.removeItem(this.STORAGE_KEY);
    localStorage.removeItem('auth_token');
    this.userSubject.next(null);
  }

  private persist(user: AuthUser): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(user));
    this.userSubject.next(user);
  }

  private readStoredUser(): AuthUser | null {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      return raw ? (JSON.parse(raw) as AuthUser) : null;
    } catch {
      return null;
    }
  }
}
