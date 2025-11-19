// src/app/models/cliente.model.ts
export interface Usuario {
  id_usuario?: number; // Opcional porque puede generarse automáticamente
  id_rol: number;
  id_area: number;
  id_cargo: number;
  nombres: string;
  ap_materno: string;
  ap_paterno: string;
  ci: string;
  complemento: string;
  ext: string;
  fecha_nacimiento: Date;
  lugar_nacimiento: string;
  departamento: string;
  id_departamento?: number; // <-- Agregado aquí
  nacionalidad: string;
  domicilio: string;
  telefono: string;
  celular: string;
  correo_personal: string;
  correo_institucional: string;
  nombre_de_usuario?: string; // Agrega si lo usas
  nombre_completo: string;
  bold?: boolean; // Propiedad opcional
}
