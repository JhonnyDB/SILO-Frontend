export interface Asignacion {
  id_tipo_de_material: number;
  id_material: number;
  cantidad_asignada: number;
}

export interface CrearAsignacionRequest {
  id_usuario: number;
  asignaciones: Asignacion[];
  id_responsable_asignacion: number;  // Nuevo campo para el responsable de la asignación
}

export interface getAsignacion {
  id_tipo_de_material: number;
  id_usuario: number;
  usuario: string;
  ci: string;
  jefe_agropecuario: string;
  departamento: string;
  municipio: string;
  cargo: string;
  cargo_silo: string;
  estado_asignacion: string;
  total_indumentaria: number;
  total_capacitacion: number;
  total_tablet: number;
  total_difusion: number;
  total_gps: number;

  materiales: string;
  fecha_de_modificacion: string;
  documento_subido?: string;
  archivo_url?: string;
}
