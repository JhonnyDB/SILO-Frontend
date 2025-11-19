// src/app/services/auth.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, Subject } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';

export interface AuthResponse {
  token: string;
  user: {
    id_usuario: number;
    nombres: string;
    ap_materno: string;
    ap_paterno: string;
    correo_institucional: string;
    roleId: number;
    roleName: string;
    departamento: string;
  };
}

@Injectable({
  providedIn: 'root'
})

export class AuthService {
  private apiUrl = 'https://wsilo.ine.gob.bo/api/auth';

  constructor(private http: HttpClient, private router: Router) {}

  login(correo_institucional: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, { correo_institucional, password }).pipe(
      tap((response) => {
        if (response && response.token) {
          localStorage.setItem('token', response.token);
          localStorage.setItem('user', JSON.stringify(response.user));
          const expirationTime = Date.now() + 7200000;
          localStorage.setItem('tokenExpiration', expirationTime.toString());
          this.startSessionTimer(expirationTime);
        }
      })
    );
  }

  updatePassword(currentPassword: string, newPassword: string, confirmPassword: string): Observable<{ message: string }> {
    const token = localStorage.getItem('token');
    if (!token) {
      throw new Error('No hay token de autenticación disponible');
    }
    return this.http.put<{ message: string }>(
      `${this.apiUrl}/update`,
      { currentPassword, newPassword, confirmPassword },
      { headers: { Authorization: token } }
    );
  }

  private startSessionTimer(expirationTime: number) {
    const timeLeft = expirationTime - Date.now();
    setTimeout(() => {
      const userName = this.getUserName();
      Swal.fire({
        title: 'Sesión Caducada',
        text: `Hola, ${userName}. Tu sesión ha caducado.`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Extender Sesión',
        cancelButtonText: 'Salir',
      }).then((result) => {
        if (result.isConfirmed) {
          const newExpirationTime = Date.now() + 7200000;
          localStorage.setItem('tokenExpiration', newExpirationTime.toString());
          this.startSessionTimer(newExpirationTime);
        } else {
          this.logout();
        }
      });
    }, timeLeft);
  }

  isSessionExpired(): boolean {
    const expirationTime = localStorage.getItem('tokenExpiration');
    return expirationTime ? Date.now() > +expirationTime : true;
  }

  getRoleId(): number | null {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    return user?.roleId || null;
  }

  getUserId(): number | null {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    return user?.id_usuario || null;
  }

  getUserName(): string | null {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    return `${user?.nombres || ''} ${user?.ap_materno || ''} ${user?.ap_paterno || ''}`.trim();
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('tokenExpiration');
    this.router.navigate(['/login']);
  }

  isLoggedIn(): boolean {
    return !!localStorage.getItem('token');
  }
}
