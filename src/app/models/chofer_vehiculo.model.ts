// src/app/models/chofer_vehiculo.model.ts
export interface ChoferVehiculo {
  nombre_chofer: string;
  apellido_paterno: string;
  apellido_materno: string;
  celular_chofer: string;
  numero_placa: string;
  numero_chasis: string;
  marca_vehiculo: string;
  modelo_vehiculo: string;
  color_vehiculo: string;
  tipo_vehiculo: string;
  estado_mantenimiento?: string;
  fecha_ultimo_mantenimiento?: string; // en formato YYYY-MM-DD
  fecha_proximo_mantenimiento?: string; // en formato YYYY-MM-DD
}

export interface Chofer_Vehiculo {
  nombre_completo: string;
  numero_placa: string;
  numero_chasis: string;
  marca_vehiculo: string;
  color_vehiculo: string;
  departamento_actual: string;
  departamento_destino: string;
  fecha_ultimo_mantenimiento: string; // en formato YYYY-MM-DD
  fecha_proximo_mantenimiento: string; // en formato YYYY-MM-DD
}
