// src/app/dashboard/dashboard.component.ts
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MenuService } from '../services/menu.service';
import { AuthService } from '../services/auth.service';
import { Menu } from '../../app/models/menu.model';
import Swal from 'sweetalert2'; // Importa SweetAlert2

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})

export class DashboardComponent implements OnInit {
  menus: Menu[] = [];
    menuOpen: boolean = false; // <--- controla el menú hamburguesa

  constructor(
    private router: Router,
    private menuService: MenuService,
    private authService: AuthService,
  ) {}

  ngOnInit(): void {
    const token = localStorage.getItem('token');
    if (!token) {
      alert('No estás autenticado. Por favor, inicia sesión.');
      this.router.navigate(['/']);
    } else {
      const roleId = this.authService.getRoleId();
      if (roleId) {
        this.menuService.getMenusByRole(roleId).subscribe(
          (menus) => {
            this.menus = this.organizarMenus(menus);
          },
          (error) => {
            console.error('Error al cargar los menús:', error);
          }
        );
      }
    }
  }

organizarMenus(menus: Menu[]): Menu[] {
  const menuPadres = menus.filter(menu => menu.id_menu_padre === null);
  menuPadres.forEach(menu => {
    menu.submenus = menus.filter(submenu => submenu.id_menu_padre === menu.id_menu);
    menu['expanded'] = false;
  });
  return menuPadres;
}


confirmarDescargaApk() {
  Swal.fire({
    title: '¿Descargar Aplicación?',
    text: 'Se descargará la app móvil para instalar en tu celular.',
    icon: 'info',
    showCancelButton: true,
    cancelButtonColor: '#d33',
    confirmButtonText: 'Sí, descargar',
    cancelButtonText: 'Cancelar'
  }).then((result) => {
    if (result.isConfirmed) {
      const apkDriveUrl = 'https://drive.google.com/uc?export=download&id=1_LsyKcsZ8VqFc-SXdyHva9umj0qzbA3k';
      console.log('📦 Abriendo descarga en nueva pestaña:', apkDriveUrl);
      window.open(apkDriveUrl, '_blank');
    }
  });
}
}
