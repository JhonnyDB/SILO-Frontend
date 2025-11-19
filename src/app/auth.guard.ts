import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from './services/auth.service'; // Servicio de autenticación

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {

  constructor(private authService: AuthService, private router: Router) {}

  canActivate(): boolean {
    if (this.authService.isLoggedIn()) {
      return true;  // Si la sesión no ha expirado, puede acceder
    } else {
      this.router.navigate(['/login']);  // Si la sesión ha expirado, redirige a login
      return false;
    }
  }
}
