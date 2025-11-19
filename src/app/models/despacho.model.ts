export interface DespachoMaterial {
  id_departamento: string | number;              // ID del departamento
  id_municipio: string | number;                 // ID del municipio
  id_usuario: string | number;                   // ID del usuario responsable
  fecha_envio: string;                            // Fecha de envío (formato YYYY-MM-DD)
  nro_cajas: number;                              // Número total de cajas en el despacho
  detalles_por_caja: DetalleMaterial[];           // Lista de materiales por cada caja
}

export interface DetalleMaterial {
  nombre_caja: string;                            // Nombre de la caja
  id_tipo_de_material: string | number;           // ID del tipo de material
  id_material: string | number;                   // ID del material
  cantidad_de_materiales_enviados_total: number;  // Cantidad total de materiales enviados
  estado_de_los_materiales: string;               // Estado de los materiales
  nombre_material?: string;                       // Nombre del material (opcional)
  area_agropecuaria?: string | number;
  ae?: string | number;
  ag?: string | number;
}

export interface DespachoMaterial2 {
  id_despacho: string | number;
  id_departamento: string | number;
  id_municipio: string | number;
  id_usuario: string | number;
  fecha_envio: string;
  nro_cajas: number;
  Codigo_Formulario: string;
  download_qr_url: string;
  materiales: MaterialDetalle2[];
}

export interface MaterialDetalle2 {
  tipo_material: string;
  material: string;
  nombre_caja: string;
  estado_material: string;
  total_enviado: string;
}

export interface DespachoReceptor {
  id_usuario_receptor: number;
  estado_despacho: 'ENVIO' | 'RECEPCION';
  cajas_qr: {
    id_despacho: number;
    cajas: string[];
  }[];
}

export interface DespachoReceptorBolsas {
  id_usuario_receptor: number;
  estado_despacho: 'ENVIO' | 'RECEPCION';
  bolsas_qr: {
    id_despacho: number;
    bolsas: string[];
  }[];
}


export interface CaratulaAG {
  id_usuario: number;
  estado_caratula: 'ENVIO' | 'RECEPCION';
  ags_qr: { ags: string[] }[];  // Como lo tienes, agrupado en un objeto con la propiedad `ags`
}

export interface CaratulaAE {
  id_usuario: number;
  estado_caratula: 'ENVIO' | 'RECEPCION';
  aes_qr: { aes: string[] }[];  // Igual para AES
}

export interface DespachoUpdateCajas {
  id_usuario: number;
  cajas: {
    id_despacho: number;
    nombre_caja: string;  // Aquí el nombre de la caja es una cadena de texto, no un array
  }[];

}

export interface ObservacionCaja {
  id_despacho: number;
  id_caja: number;
  id_usuario: number;
  titulo_observacion: string;
  descripcion_observacion: string;
}
