export interface Material {
  id_material?: string | number ; // El ? indica que este campo es opcional
  id_tipo_de_material: string | number | number[]; // Ahora puede ser un string, un number o un array de numbers
  id_departamento: number;
  id_municipio: number;
  codigo_de_material: string;
  nombre_de_material: string;
  detalle_de_material: string;
  stock: number;
  selected?: boolean;
  color?: string;  // Agrega esta línea para incluir la propiedad color
  cantidad?: number;  // Se agrega cantidad como opcional
  cantidad_departamento_del_usuario?: number;
  cantidad_produccion?: number;
  cantidad_total_departamentos?: number;
  cantidad_almacen?: number;

}

export interface StockEstado {
  stock_bueno: number;
  stock_regular: number;
  stock_malo: number;
}

export interface Materiales {
  id_material: number;
  id_tipo_de_material: number;
  id_departamento: number;
  codigo_de_material: string;
  nombre_de_material: string;
  detalle_de_material: string;
  stock: number;
  bueno: number;
  regular: number;
  malo: number;
  fungible: boolean | null;
  id_estado: number;
  fecha_de_creacion: string;
  fecha_de_modificacion: string;
  id_creacion: number | null;
  id_modificacion: number | null;
  retorno: string;
  tipo_area: string | null;
  cantidad_ag: number | null;
  cantidad_ae: number | null;
  cantidad_almacen: number;
  cantidad_produccion: number;
}
