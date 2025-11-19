import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  constructor() { }

  // Verificar si el token existe en el localStorage
  isAuthenticated(): boolean {
    return !!localStorage.getItem('token');
  }

  // Guardar el token en el localStorage
  setToken(token: string): void {
    localStorage.setItem('token', token);
  }

  // Eliminar el token para cerrar sesión
  logout(): void {
    localStorage.removeItem('token');
  }
}
