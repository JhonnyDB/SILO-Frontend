export interface User {
  nombre_completo: string;
  correo_personal: string;
  nombre_cargo: string;
  nombre_area: string;
  correo_institucional?: string;
  id_rol?: number;
  id_area?: number;
  id_cargo?: number;
  ci?: string;
  complemento?: string;
  ext?: string;
  fecha_nacimiento?: string;
  lugar_nacimiento?: string;
  departamento?: string;
  id_departamento?: number;
  nacionalidad?: string;
  domicilio?: string;
  telefono?: string;
  celular?: string;
  nombre_de_usuario?: string;
  id_estado?: number;
  fecha_de_creacion?: string;
  fecha_de_modificacion?: string;
}

export interface Provider {
  razon_social_area: string;
  nro_de_documento: string;
  nombre_completo: string;
  correo: string;
}

export interface Mater {
  nombre_de_material: string;
  codigo_de_material: string;
  tipo_de_material: string;
}
