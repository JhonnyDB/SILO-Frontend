import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MenuService } from '../services/menu.service';
import { AuthService } from '../services/auth.service';
import { Menu } from '../../app/models/menu.model';

@Component({
  selector: 'app-navegacion',
  templateUrl: './navegacion.component.html',
  styleUrls: ['./navegacion.component.css']
})
export class NavegacionComponent implements OnInit {
  menus: Menu[] = [];

  constructor(
    private router: Router,
    private menuService: MenuService,
    private authService: AuthService
  ) {}

  isMenuOpen = false;

toggleMenu(): void {
  this.isMenuOpen = !this.isMenuOpen;
}

openedSubmenuIndex: number | null = null;

toggleSubmenu(index: number): void {
  this.openedSubmenuIndex = this.openedSubmenuIndex === index ? null : index;
}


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
            console.log('Menús recibidos:', menus); // Ver la estructura de los menús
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
    // Filtra los menús padres (aquellos sin id_menu_padre)
    const menuPadres = menus.filter(menu => menu.id_menu_padre === null);

    // Asigna submenús a sus respectivos padres
    menuPadres.forEach(menu => {
      menu.submenus = menus.filter(submenu => submenu.id_menu_padre === menu.id_menu);
    });

    return menuPadres;
  }
}
