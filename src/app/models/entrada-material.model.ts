export interface EntradaMaterial {
  id_usuario: string | number; // Nombre completo o ID del usuario que ingresa el material
  id_usuario_receptor: string | number; // Nombre completo o ID del usuario receptor del material
  id_tipo_de_material: number[]; // Ahora es un array de números
  id_material: string | number; // Nombre o ID del material
  cantidad_de_materiales: number; // Cantidad de materiales a ingresar
  clasificacion: string; // Clasificación del material
  destino: string; // Destino del material (Ej. "Bodega Central")
  [key: string]: any; // Permite acceso dinámico
}
