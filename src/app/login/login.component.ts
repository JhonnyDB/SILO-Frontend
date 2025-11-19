import { Component, AfterViewInit } from '@angular/core';
import { AuthService } from '../services/auth.service'; // Servicio de autenticación
import { Router } from '@angular/router';
import Swal from 'sweetalert2'; // Importar SweetAlert2

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {

  correo_institucional: string = '';
  password: string = '';
  showPassword: boolean = false;


  constructor(private authService: AuthService, private router: Router) {}

  // Maneja el inicio de sesión
  onLogin() {
    if (!this.correo_institucional || !this.password) {
      Swal.fire({
        icon: 'warning',
        title: 'Campos vacíos',
        text: 'Por favor, ingresa tus credenciales.',
      });
      return;
    }

    this.authService.login(this.correo_institucional, this.password).subscribe(
      (response) => {
        if (response && response.token) {
          Swal.fire({
            icon: 'success',
            title: 'Inicio de sesión exitoso',
            showConfirmButton: false,
            timer: 1500
          });
          localStorage.setItem('token', response.token); // Guardar token
          this.router.navigate(['/dashboard']); // Redirigir al dashboard
        } else {
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'No se recibió un token.',
          });
        }
      },
      (error) => {
        console.error('Error en el login:', error);
        Swal.fire({
          icon: 'error',
          title: 'Error al iniciar sesión',
          text: error?.error?.message || 'Error desconocido',
        });
      }
    );
  }
  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }
}
