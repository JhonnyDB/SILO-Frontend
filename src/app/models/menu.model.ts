// src/app/models/menu.model.ts
export interface Menu {
  id_menu: number;
  descripcion_del_menu: string;
  icono: string;
  ruta: string;
  id_menu_padre?: number | null;
  submenus?: Menu[];
  expanded?: boolean;
}
