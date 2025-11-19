  import { Component, OnInit } from '@angular/core';
  import { DespachoService } from '../../services/despachos.service';
  import { GeocodingService } from '../../services/geocoding.service';

  export interface CaratulaAg {
    codigo_unico_ag: string;
    total_historial: number;
    historial: HistorialAccionAg[];
    estado_actual: EstadoActualCaratulaAg;
    showHistorial?: boolean;
    historialConvertido?: boolean;
  }

  export interface EstadoActualCaratulaAg {
    utca: string;
    usuario: string;
    cargo_silo: string;
    municipio: string;
    departamento: string;
    codigo_departamental: string;
    estado_caratula: string;
    fecha_envio: string | null;
    hora_envio: string | null;
    fecha_recepcion: string | null;
    hora_recepcion: string | null;
    observacion: string | null;
    }

  export interface HistorialAccionAg {
    utca: string;
    usuario: string;
    cargo_silo: string;
    municipio: string;
    departamento: string;
    codigo_departamental: string;
    estado_caratula: string;
    fecha_envio: string | null;
    hora_envio: string | null;
    fecha_recepcion: string | null;
    hora_recepcion: string | null;
    observacion: string | null;
    codigo_unico_ag?: string | null;
    tipo_de_accion?: string | null;
    ubicacion?: string | null;
    direccion_convertida?: string;
  }

  export interface CaratulaAe {
    codigo_unico_ae: string;
    total_historial: number;
    historial: HistorialAccionAe[];
    estado_actual: EstadoActualCaratulaAe;
    showHistorial?: boolean;
    historialConvertido?: boolean;
  }

  export interface EstadoActualCaratulaAe {
    utca: string;
    usuario: string;
    cargo_silo: string;
    municipio: string;
    departamento: string;
    codigo_departamental: string;
    estado_caratula: string;
    fecha_envio: string | null;
    hora_envio: string | null;
    fecha_recepcion: string | null;
    hora_recepcion: string | null;
    observacion: string | null;
  }

  export interface HistorialAccionAe {
    utca: string;
    usuario: string;
    cargo_silo: string;
    municipio: string;
    departamento: string;
    codigo_departamental: string;
    estado_caratula: string;
    fecha_envio: string | null;
    hora_envio: string | null;
    fecha_recepcion: string | null;
    hora_recepcion: string | null;
    observacion: string | null;
    codigo_unico_ae?: string | null;
    tipo_de_accion?: string | null;
    ubicacion?: string | null;
    direccion_convertida?: string;
  }

  export interface CaratulaCo {
    codigo_unico_co: string;
    total_historial: number;
    historial: HistorialAccionCo[];
    estado_actual: EstadoActualCaratulaCo;
    showHistorial?: boolean;
    historialConvertido?: boolean;
  }

  export interface EstadoActualCaratulaCo {
    utca: string;
    usuario: string;
    cargo_silo: string;
    municipio: string;
    departamento: string;
    codigo_departamental: string;
    estado_caratula: string;
    fecha_envio: string | null;
    hora_envio: string | null;
    fecha_recepcion: string | null;
    hora_recepcion: string | null;
    observacion: string | null;
  }

  export interface HistorialAccionCo {
    utca: string;
    usuario: string;
    cargo_silo: string;
    municipio: string;
    departamento: string;
    codigo_departamental: string;
    estado_caratula: string;
    fecha_envio: string | null;
    hora_envio: string | null;
    fecha_recepcion: string | null;
    hora_recepcion: string | null;
    observacion: string | null;
    codigo_unico_co?: string | null;
    tipo_de_accion?: string | null;
    ubicacion?: string | null;
    direccion_convertida?: string;
  }

  export interface CaratulaEx {
    codigo_unico_extra: string;
    total_historial: number;
    historial: HistorialAccionEx[];
    estado_actual: EstadoActualCaratulaEx;
    showHistorial?: boolean;
    historialConvertido?: boolean;
  }

  export interface EstadoActualCaratulaEx {
    utca: string;
    usuario: string;
    cargo_silo: string;
    municipio: string;
    departamento: string;
    codigo_departamental: string;
    estado_caratula: string;
    fecha_envio: string | null;
    hora_envio: string | null;
    fecha_recepcion: string | null;
    hora_recepcion: string | null;
    observacion: string | null;
  }

  export interface HistorialAccionEx {
    utca: string;
    usuario: string;
    cargo_silo: string;
    municipio: string;
    departamento: string;
    codigo_departamental: string;
    estado_caratula: string;
    fecha_envio: string | null;
    hora_envio: string | null;
    fecha_recepcion: string | null;
    hora_recepcion: string | null;
    observacion: string | null;
    codigo_unico_extra?: string | null;
    tipo_de_accion?: string | null;
    ubicacion?: string | null;
    direccion_convertida?: string;
  }

  export interface CaratulaJag {
    codigo_unico_jag: string;
    total_historial: number;
    historial: HistorialAccionJag[];
    estado_actual: EstadoActualCaratulaJag;
    showHistorial?: boolean;
    historialConvertido?: boolean;
  }

  export interface EstadoActualCaratulaJag {
    utca: string;
    usuario: string;
    cargo_silo: string;
    municipio: string;
    departamento: string;
    codigo_departamental: string;
    estado_caratula: string;
    fecha_envio: string | null;
    hora_envio: string | null;
    fecha_recepcion: string | null;
    hora_recepcion: string | null;
    observacion: string | null;
  }

  export interface HistorialAccionJag {
    utca: string;
    usuario: string;
    cargo_silo: string;
    municipio: string;
    departamento: string;
    codigo_departamental: string;
    estado_caratula: string;
    fecha_envio: string | null;
    hora_envio: string | null;
    fecha_recepcion: string | null;
    hora_recepcion: string | null;
    observacion: string | null;
    codigo_unico_jag?: string | null;
    tipo_de_accion?: string | null;
    ubicacion?: string | null;
    direccion_convertida?: string;
  }

  @Component({
    selector: 'app-control-seguimiento',
    templateUrl: './control-seguimiento.component.html',
    styleUrls: ['./control-seguimiento.component.css']
  })

  export class ControlSeguimientoComponent  implements OnInit {

  recepcion_envio_ag: CaratulaAg[] = [];
  filteredCajas_ag: CaratulaAg[] = [];
  paginatedEnvio_Recepcion_ag: CaratulaAg[] = [];

  recepcion_envio_ae: CaratulaAe[] = [];
  filteredCajas_ae: CaratulaAe[] = [];
  paginatedEnvio_Recepcion_ae: CaratulaAe[] = [];

  recepcion_envio_co: CaratulaCo[] = [];
  filteredCajas_co: CaratulaCo[] = [];
  paginatedEnvio_Recepcion_co: CaratulaCo[] = [];

  recepcion_envio_ex: CaratulaEx[] = [];
  filteredCajas_ex: CaratulaEx[] = [];
  paginatedEnvio_Recepcion_ex: CaratulaEx[] = [];

  recepcion_envio_jag: CaratulaJag[] = [];
  filteredCajas_jag: CaratulaJag[] = [];
  paginatedEnvio_Recepcion_jag: CaratulaJag[] = [];

  searchText: string = '';
  fechaInicio: string = '';
  fechaFin: string = '';
  pageOptions = [5, 10, 50, 100];
  numberToShow: number = 5;
  currentPage: number = 1;
  totalPages: number = 0;

    constructor(
      private DespachoService: DespachoService,
      private geoService: GeocodingService
    ) {}

    modoVista: 'AG' | 'AE' | 'CO' | 'EX' | 'JAG' | null = null;

    verAGs(): void {
      this.modoVista = 'AG';
      this.cargarCajas();
    }

    verCO(): void {
      this.modoVista = 'CO';
      this.cargarCentroOperativo();
    }

    verEX(): void {
      this.modoVista = 'EX';
      this.cargarCajaExtra();
    }

    verJAG(): void {
      this.modoVista = 'JAG';
      this.cargarJefeAG();
    }

    verAEs(): void {
      this.modoVista = 'AE';
      this.cargarBolsas();
    }

    ngOnInit(): void {
    }

  cargarCajas(): void {
    this.DespachoService.getHistorialCaratulasAG().subscribe(
      async (data) => {
        console.log('Datos de la respuesta ags:', data);
        if (data.ags && data.ags.length > 0) {
          this.recepcion_envio_ag = data.ags;
          this.filteredCajas_ag = [...this.recepcion_envio_ag];
          for (const ag of this.recepcion_envio_ag) {
            if (ag.historial) {
            }
          }
          this.updatePagination();
        } else {
          console.error('No se encontraron cajas para el control');
        }
      },
      (error) => {
        console.error('Error al cargar cajas:', error);
      }
    );
  }

  cargarBolsas(): void {
    this.DespachoService.getHistorialCaratulasAE().subscribe(
      async (data) => {
        console.log('Datos de la respuesta aes:', data);
        if (data.aes && data.aes.length > 0) {
          this.recepcion_envio_ae = data.aes;
          this.filteredCajas_ae = [...this.recepcion_envio_ae];
          for (const ae of this.recepcion_envio_ae) {
            if (ae.historial) {
            }
          }
          this.updatePagination();
        } else {
          console.error('No se encontraron bolsas para el control');
        }
      },
      (error) => {
        console.error('Error al cargar bolsas:', error);
      }
    );
  }

  cargarCentroOperativo(): void {
    this.DespachoService.getHistorialCentro().subscribe(
      async (data) => {
        console.log('Datos de la respuesta co:', data);
        if (data.cos && data.cos.length > 0) {
          this.recepcion_envio_co = data.cos;
          this.filteredCajas_co = [...this.recepcion_envio_co];
          for (const co of this.recepcion_envio_co) {
            if (co.historial) {
            }
          }
          this.updatePagination();
        } else {
          console.error('No se encontraron centro operativos para el control');
        }
      },
      (error) => {
        console.error('Error al cargar centro operativos:', error);
      }
    );
  }

    cargarCajaExtra(): void {
    this.DespachoService.getHistorialExtra().subscribe(
      async (data) => {
        console.log('Datos de la respuesta estra:', data);
        if (data.exs && data.exs.length > 0) {
          this.recepcion_envio_ex = data.exs;
          this.filteredCajas_ex = [...this.recepcion_envio_ex];
          for (const ex of this.recepcion_envio_ex) {
            if (ex.historial) {
            }
          }
          this.updatePagination();
        } else {
          console.error('No se encontraron cajas extras para el control');
        }
      },
      (error) => {
        console.error('Error al cargar cajas extras:', error);
      }
    );
  }

    cargarJefeAG(): void {
    this.DespachoService.getHistorialJefeAG().subscribe(
      async (data) => {
        console.log('Datos de la respuesta jag:', data);
        if (data.jags && data.jags.length > 0) {
          this.recepcion_envio_jag = data.jags;
          this.filteredCajas_jag = [...this.recepcion_envio_jag];
          for (const jag of this.recepcion_envio_jag) {
            if (jag.historial) {
            }
          }
          this.updatePagination();
        } else {
          console.error('No se encontraron bolsas jefe ag para el control');
        }
      },
      (error) => {
        console.error('Error al bolsas jefe ag:', error);
      }
    );
  }

    Filtrar_Recepcion_Envio(): void {
      const lowerSearchText = this.searchText.toLowerCase();
      this.filteredCajas_ag = this.recepcion_envio_ag.filter((caja) => {
        const estado = caja.estado_actual;
        const matchesText =
          estado.departamento?.toLowerCase().includes(lowerSearchText) ||
          estado.codigo_departamental?.toLowerCase().includes(lowerSearchText) ||
          estado.municipio?.toLowerCase().includes(lowerSearchText) ||
          estado.utca?.toLowerCase().includes(lowerSearchText) ||
          estado.usuario?.toLowerCase().includes(lowerSearchText) ||
          estado.cargo_silo?.toLowerCase().includes(lowerSearchText) ||
          estado.estado_caratula?.toLowerCase().includes(lowerSearchText) ||
          estado.observacion?.toLowerCase().includes(lowerSearchText) ||
          estado.fecha_recepcion?.toLowerCase().includes(lowerSearchText) ||
          estado.hora_recepcion?.toLowerCase().includes(lowerSearchText) ||
          caja.codigo_unico_ag?.toLowerCase().includes(lowerSearchText);
        const fechaRecepcion = estado.fecha_recepcion ? new Date(estado.fecha_recepcion) : null;
        const matchesDate =
          (!this.fechaInicio || (fechaRecepcion && fechaRecepcion >= new Date(this.fechaInicio))) &&
          (!this.fechaFin || (fechaRecepcion && fechaRecepcion <= new Date(this.fechaFin)));
        return matchesText && matchesDate;
      });

      this.filteredCajas_ae = this.recepcion_envio_ae.filter((bolsa) => {
        const estado = bolsa.estado_actual;
        const matchesText =
          estado.departamento?.toLowerCase().includes(lowerSearchText) ||
          estado.codigo_departamental?.toLowerCase().includes(lowerSearchText) ||
          estado.municipio?.toLowerCase().includes(lowerSearchText) ||
          estado.utca?.toLowerCase().includes(lowerSearchText) ||
          estado.usuario?.toLowerCase().includes(lowerSearchText) ||
          estado.cargo_silo?.toLowerCase().includes(lowerSearchText) ||
          estado.estado_caratula?.toLowerCase().includes(lowerSearchText) ||
          estado.observacion?.toLowerCase().includes(lowerSearchText) ||
          estado.fecha_recepcion?.toLowerCase().includes(lowerSearchText) ||
          estado.hora_recepcion?.toLowerCase().includes(lowerSearchText) ||
          bolsa.codigo_unico_ae?.toLowerCase().includes(lowerSearchText);
        const fechaRecepcion = estado.fecha_recepcion ? new Date(estado.fecha_recepcion) : null;
        const matchesDate =
          (!this.fechaInicio || (fechaRecepcion && fechaRecepcion >= new Date(this.fechaInicio))) &&
          (!this.fechaFin || (fechaRecepcion && fechaRecepcion <= new Date(this.fechaFin)));
        return matchesText && matchesDate;
      });

      this.filteredCajas_co = this.recepcion_envio_co.filter((centro_operativo) => {
        const estado = centro_operativo.estado_actual;
        const matchesText =
          estado.departamento?.toLowerCase().includes(lowerSearchText) ||
          estado.codigo_departamental?.toLowerCase().includes(lowerSearchText) ||
          estado.municipio?.toLowerCase().includes(lowerSearchText) ||
          estado.utca?.toLowerCase().includes(lowerSearchText) ||
          estado.usuario?.toLowerCase().includes(lowerSearchText) ||
          estado.cargo_silo?.toLowerCase().includes(lowerSearchText) ||
          estado.estado_caratula?.toLowerCase().includes(lowerSearchText) ||
          estado.observacion?.toLowerCase().includes(lowerSearchText) ||
          estado.fecha_recepcion?.toLowerCase().includes(lowerSearchText) ||
          estado.hora_recepcion?.toLowerCase().includes(lowerSearchText) ||
          centro_operativo.codigo_unico_co?.toLowerCase().includes(lowerSearchText);
        const fechaRecepcion = estado.fecha_recepcion ? new Date(estado.fecha_recepcion) : null;
        const matchesDate =
          (!this.fechaInicio || (fechaRecepcion && fechaRecepcion >= new Date(this.fechaInicio))) &&
          (!this.fechaFin || (fechaRecepcion && fechaRecepcion <= new Date(this.fechaFin)));
        return matchesText && matchesDate;
      });

      this.filteredCajas_ex = this.recepcion_envio_ex.filter((extra) => {
        const estado = extra.estado_actual;
        const matchesText =
          estado.departamento?.toLowerCase().includes(lowerSearchText) ||
          estado.codigo_departamental?.toLowerCase().includes(lowerSearchText) ||
          estado.municipio?.toLowerCase().includes(lowerSearchText) ||
          estado.utca?.toLowerCase().includes(lowerSearchText) ||
          estado.usuario?.toLowerCase().includes(lowerSearchText) ||
          estado.cargo_silo?.toLowerCase().includes(lowerSearchText) ||
          estado.estado_caratula?.toLowerCase().includes(lowerSearchText) ||
          estado.observacion?.toLowerCase().includes(lowerSearchText) ||
          estado.fecha_recepcion?.toLowerCase().includes(lowerSearchText) ||
          estado.hora_recepcion?.toLowerCase().includes(lowerSearchText) ||
          extra.codigo_unico_extra?.toLowerCase().includes(lowerSearchText);
        const fechaRecepcion = estado.fecha_recepcion ? new Date(estado.fecha_recepcion) : null;
        const matchesDate =
          (!this.fechaInicio || (fechaRecepcion && fechaRecepcion >= new Date(this.fechaInicio))) &&
          (!this.fechaFin || (fechaRecepcion && fechaRecepcion <= new Date(this.fechaFin)));
        return matchesText && matchesDate;
      });

      this.filteredCajas_jag = this.recepcion_envio_jag.filter((jefe_ag) => {
        const estado = jefe_ag.estado_actual;
        const matchesText =
          estado.departamento?.toLowerCase().includes(lowerSearchText) ||
          estado.codigo_departamental?.toLowerCase().includes(lowerSearchText) ||
          estado.municipio?.toLowerCase().includes(lowerSearchText) ||
          estado.utca?.toLowerCase().includes(lowerSearchText) ||
          estado.usuario?.toLowerCase().includes(lowerSearchText) ||
          estado.cargo_silo?.toLowerCase().includes(lowerSearchText) ||
          estado.estado_caratula?.toLowerCase().includes(lowerSearchText) ||
          estado.observacion?.toLowerCase().includes(lowerSearchText) ||
          estado.fecha_recepcion?.toLowerCase().includes(lowerSearchText) ||
          estado.hora_recepcion?.toLowerCase().includes(lowerSearchText) ||
          jefe_ag.codigo_unico_jag?.toLowerCase().includes(lowerSearchText);
        const fechaRecepcion = estado.fecha_recepcion ? new Date(estado.fecha_recepcion) : null;
        const matchesDate =
          (!this.fechaInicio || (fechaRecepcion && fechaRecepcion >= new Date(this.fechaInicio))) &&
          (!this.fechaFin || (fechaRecepcion && fechaRecepcion <= new Date(this.fechaFin)));
        return matchesText && matchesDate;
      });

      this.updatePagination();
    }


    updatePagination(): void {
      this.totalPages = Math.ceil(this.filteredCajas_ag.length / this.numberToShow);
      this.currentPage = Math.min(this.currentPage, this.totalPages || 1);
      const startAg = (this.currentPage - 1) * this.numberToShow;
      this.paginatedEnvio_Recepcion_ag = this.filteredCajas_ag.slice(startAg, startAg + this.numberToShow);

      this.totalPages = Math.ceil(this.filteredCajas_ae.length / this.numberToShow);
      this.currentPage = Math.min(this.currentPage, this.totalPages || 1);
      const startAe = (this.currentPage - 1) * this.numberToShow;
      this.paginatedEnvio_Recepcion_ae = this.filteredCajas_ae.slice(startAe, startAe + this.numberToShow);

      this.totalPages = Math.ceil(this.filteredCajas_co.length / this.numberToShow);
      this.currentPage = Math.min(this.currentPage, this.totalPages || 1);
      const startCo = (this.currentPage - 1) * this.numberToShow;
      this.paginatedEnvio_Recepcion_co = this.filteredCajas_co.slice(startCo, startCo + this.numberToShow);

      this.totalPages = Math.ceil(this.filteredCajas_ex.length / this.numberToShow);
      this.currentPage = Math.min(this.currentPage, this.totalPages || 1);
      const startEx = (this.currentPage - 1) * this.numberToShow;
      this.paginatedEnvio_Recepcion_ex = this.filteredCajas_ex.slice(startEx, startEx + this.numberToShow);

      this.totalPages = Math.ceil(this.filteredCajas_jag.length / this.numberToShow);
      this.currentPage = Math.min(this.currentPage, this.totalPages || 1);
      const startJag = (this.currentPage - 1) * this.numberToShow;
      this.paginatedEnvio_Recepcion_jag = this.filteredCajas_jag.slice(startJag, startJag + this.numberToShow);
    }

  limpiarFechas(): void {
    this.fechaInicio = '';
    this.fechaFin = '';
    this.searchText = '';
    this.cargarCajas();
    this.Filtrar_Recepcion_Envio();
  }

  goToFirstPage(): void {
    this.currentPage = 1;
    this.updatePagination();
  }

  goToPreviousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.updatePagination();
    }
  }

  goToNextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.updatePagination();
    }
  }

  goToLastPage(): void {
    this.currentPage = this.totalPages;
    this.updatePagination();
  }

  toggleHistorial(caratula: CaratulaAg | CaratulaAe | CaratulaCo | CaratulaEx | CaratulaJag): void {
    caratula.showHistorial = !caratula.showHistorial;
    if (caratula.showHistorial && caratula.historial && !caratula.historialConvertido) {
      this.convertirUbicacionesUnitario(caratula.historial)
        .then(() => {
          caratula.historialConvertido = true;
        })
        .catch(err => console.error('Error al convertir ubicaciones:', err));
    }
  }

async convertirUbicacionesUnitario(historial: any[]) {
  for (const h of historial) {
    if (h.ubicacion && h.ubicacion.includes(',')) {
      const ubicacionLimpia = h.ubicacion.replace('gps:', '').trim();
      const [lat, lon] = ubicacionLimpia.split(',');
      try {
        const respuesta = await this.geoService
          .obtenerDireccionDesdeCoordenadas(lat.trim(), lon.trim())
          .toPromise();
        h.direccion_convertida = respuesta?.display_name || 'Dirección no encontrada';
      } catch (error) {
        console.error('Error al obtener dirección para', h.ubicacion, error);
        h.direccion_convertida = 'Error al obtener dirección';
      }
    } else {
      h.direccion_convertida = 'Sin coordenadas';
    }
  }
}

  abrirEnMapa(ubicacion: string): void {
    const limpia = ubicacion.replace(/^gps:\s*/i, '').trim();
    const [lat, lon] = limpia.split(',').map(coord => coord.trim());
    if (lat && lon) {
      const url = `https://www.google.com/maps?q=${lat},${lon}`;
      window.open(url, '_blank');
    } else {
      console.warn('Coordenadas inválidas:', ubicacion);
    }
  }

}
