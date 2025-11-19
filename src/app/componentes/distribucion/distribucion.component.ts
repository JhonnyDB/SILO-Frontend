import { Component, OnInit } from '@angular/core';
import { DistribucionService } from '../../services/distribucion.service';
import Swal from 'sweetalert2'; // Importa SweetAlert2
import { MaterialService, Departamento } from '../../services/material.service';

@Component({
  selector: 'app-distribucion',
  templateUrl: './distribucion.component.html',
  styleUrls: ['./distribucion.component.css']
})
export class DistribucionComponent implements OnInit {
  ngOnInit(): void {
    this.loadDepartamentos();
    this.loadItems();
  }

  cajasConBolsas: any[] = [];
  cargando: boolean = true;
  constructor(
    private distribucionService: DistribucionService,
    private materialService: MaterialService,
  ) { }

  filtroCodigo: string = '';

loadItems(): void {
  this.cargando = true;
  this.distribucionService.getItemsConMateriales().subscribe({
    next: (res) => {
      console.log('Datos recibidos (cajas):', res.data);
      this.cajasConBolsas = res.data;
      this.cargando = false;
      this.actualizarResumen();
    },
    error: (err) => {
      console.error('Error al obtener datos:', err);
      this.cargando = false;
      this.actualizarResumen();
    }
  });
}

cajasConBolsasFiltradas() {
  let cajas = this.cajasConBolsas;
  if (this.departamentoSeleccionado && this.departamentoSeleccionado !== 0) {
    const depSeleccionado = this.departamentos.find(
      dep => dep.id_departamento === this.departamentoSeleccionado
    );
    if (depSeleccionado) {
      console.log('Departamento seleccionado:', depSeleccionado.nombre_departamento);
      cajas = cajas.filter(caja =>
        caja.nombre_departamento?.trim().toLowerCase() === depSeleccionado.nombre_departamento.trim().toLowerCase()
      );
    }
  }
  if (this.filtroCodigo?.trim()) {
    const codigo = this.filtroCodigo.trim().toLowerCase();
    cajas = cajas.filter(caja => {
      const cajaCoincide = caja.codigo_unico?.toLowerCase().includes(codigo);
      const bolsaCoincide = caja.bolsas?.some((bolsa: any) =>
        bolsa.codigo_unico?.toLowerCase().includes(codigo)
      );
      return cajaCoincide || bolsaCoincide;
    });
  }
  return cajas;
}

  estadosPermitidos: string[] = ['PENDIENTE', 'ARMADO'];
  cajasSeleccionadas: string[] = [];
  estadoSeleccionado: string = '';

  toggleSeleccion(codigo: string, event: any) {
    if (event.target.checked) {
      if (!this.cajasSeleccionadas.includes(codigo)) this.cajasSeleccionadas.push(codigo);
    } else {
      this.cajasSeleccionadas = this.cajasSeleccionadas.filter(c => c !== codigo);
    }
  }

  actualizarEstadoItems(estado: string) {
    if (!estado || this.cajasSeleccionadas.length === 0) {
      Swal.fire('Aviso', 'Debe seleccionar al menos un código y un estado', 'warning');
      return;
    }
    Swal.fire({
      title: '¿Está seguro?',
      text: `Se cambiará el estado de ${this.cajasSeleccionadas.length} caja(s) a "${estado}".`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, cambiar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.distribucionService.cambiarEstadoItems(estado, this.cajasSeleccionadas).subscribe({
          next: (res) => {
            Swal.fire('Éxito', res.mensaje, 'success');
            this.loadItems();
            this.cajasSeleccionadas = [];
          },
          error: (err) => {
            console.error(err);
            Swal.fire('Error', 'Ocurrió un error al actualizar los estados', 'error');
          }
        });
      }
    });
  }

  seleccionarTodas(event: Event) {
    const input = event.target as HTMLInputElement;
    const checked = input.checked;
    if (checked) {
      this.cajasSeleccionadas = this.cajasConBolsasFiltradas().map(c => c.codigo_unico);
    } else {
      this.cajasSeleccionadas = [];
    }
  }


transformarEstado(estado: string): string {
  return estado === 'BUENO' ? 'NUEVO' : estado;
}

abrirPDF(codigo: string) {
  const url = `https://wsilo.ine.gob.bo/api/pdf/caratulas?ag_unico=${codigo}`;
  window.open(url, '_blank');
}

abrirDetalleObservacion(observacion: any, nombreMaterial: string): void {
  const usuario = observacion.usuario_observador || {};
  Swal.fire({
    title: '',
    html: `
      <div style="
        font-weight: bold;
        color: #507D4F;
        font-size: 30px;
        text-align: center;
        margin-bottom: 25px;
        user-select: none;
        text-transform: uppercase;
        padding: 25px 0;
        border-radius: 12px;
        box-shadow: 0 4px 10px rgba(80, 125, 79, 0.7);
        background-color: #507D4F;
        color: white;
      ">
        ${nombreMaterial.toUpperCase()}
      </div>
      <div style="display: flex; gap: 30px; font-size: 15px; font-weight: bold; color: #333;">
              <!-- Datos Usuario (1/3 ancho) -->
        <div style="flex: 1; background-color: #F9FBF7; padding: 25px; border-radius: 12px; box-shadow: 0 2px 8px rgba(80,125,79,0.15);">
          <div style="
            background-color: #507D4F;
            color: #fff;
            padding: 14px 18px;
            border-radius: 8px;
            font-size: 18px;
            text-align: center;
            margin-bottom: 25px;
            font-weight: 900;
            letter-spacing: 1px;
          ">
            DATOS DEL USUARIO
          </div>
          <p style="margin: 8px 0; font-weight: bold;">
            ${(usuario.nombres || '-').toUpperCase()} ${(usuario.ap_paterno || '-').toUpperCase()} ${(usuario.ap_materno || '-').toUpperCase()}
          </p>
          <p style="margin: 8px 0; font-weight: bold;">
            ${(usuario.cargo_silo || '-').toUpperCase()}
          </p>
          <p style="margin: 8px 0; font-weight: bold;">CELULAR: ${usuario.celular || '-'}</p>
          <p style="margin: 8px 0; font-weight: bold;">CI: ${usuario.ci || '-'}</p>
          <p style="margin: 8px 0; font-weight: bold;">CORREO INSTITUCIONAL: ${usuario.correo_institucional || '-'}</p>
        </div>
        <!-- Detalles Observación (2/3 ancho) -->
        <div style="flex: 2; background-color: #F3F7F1; padding: 25px; border-radius: 12px; box-shadow: 0 2px 8px rgba(80,125,79,0.2);">
          <div style="
            background-color: #507D4F;
            color: #fff;
            padding: 14px 18px;
            border-radius: 8px;
            font-size: 18px;
            text-align: center;
            margin-bottom: 25px;
            font-weight: 900;
            letter-spacing: 1px;
          ">
            DETALLES DE LA OBSERVACIÓN
          </div>
          <div style="margin-bottom: 18px; display: flex; align-items: center; gap: 12px;">
            <div style="
              background-color: #FFA94D;
              padding: 8px 12px;
              border-radius: 6px;
              font-weight: bold;
              white-space: nowrap;
              flex-shrink: 0;
            ">
              DESCRIPCIÓN
            </div>
            <div style="font-weight: 600;">
              ${observacion.descripcion || '-'}
            </div>
          </div>
          <div style="margin-bottom: 18px; display: flex; align-items: center; gap: 12px;">
            <div style="
              background-color: #FFA94D;
              padding: 8px 12px;
              border-radius: 6px;
              font-weight: bold;
              white-space: nowrap;
              flex-shrink: 0;
            ">
              FECHA DE OBSERVACIÓN
            </div>
            <div style="font-weight: 600;">
              ${new Date(observacion.fecha).toLocaleString() || '-'}
            </div>
          </div>
          <div style="display: flex; align-items: center; gap: 12px;">
            <div style="
              background-color: #FFA94D;
              padding: 8px 12px;
              border-radius: 6px;
              font-weight: bold;
              white-space: nowrap;
              flex-shrink: 0;
            ">
              CANTIDAD OBSERVADA
            </div>
            <div style="font-weight: 600;">
              ${observacion.cantidad_observada || '-'}
            </div>
          </div>
        </div>
      </div>
    `,
    confirmButtonText: 'CERRAR',
    width: '1000px',
    background: '#fff',
    showCloseButton: true,
    customClass: {
      popup: 'swal-popup-custom'
    }
  });
}

  abrirCaratulas() {
    window.open('https://wsilo.ine.gob.bo/api/pdf/caratulas/', '_blank');
  }

  abrirActa() {
    let url = 'https://wsilo.ine.gob.bo/api/pdf/acta';
    if (this.departamentoSeleccionado && this.departamentoSeleccionado !== 0) {
      url += `?departamento=${this.departamentoSeleccionado}`;
    }
    window.open(url, '_blank');
  }

  abrirListado() {
    let url = 'https://wsilo.ine.gob.bo/api/pdf/listadoMaterial';
    if (this.departamentoSeleccionado && this.departamentoSeleccionado !== 0) {
      url += `?departamento=${this.departamentoSeleccionado}`;
    }
    window.open(url, '_blank');
  }

  abrirListadoExcel() {
    let url = 'https://wsilo.ine.gob.bo/api/pdf/limpiezaMaterial';
    if (this.departamentoSeleccionado && this.departamentoSeleccionado !== 0) {
      url += `?departamento=${this.departamentoSeleccionado}`;
    }
    window.open(url, '_blank');
  }


  departamentos: Departamento[] = [];
  departamentoSeleccionado: number = 0;
  resumenDepartamentos: any[] = [];
  resumenFiltrado: any[] = [];

  loadDepartamentos(): void {
    this.materialService.getDepartamentos().subscribe(
      (data) => {
        this.departamentos = data;
        this.departamentoSeleccionado = 0;
        this.actualizarResumen();
      },
      (error) => console.error('Error al cargar departamentos:', error)
    );
  }

  actualizarResumen(): void {
    const depId = +this.departamentoSeleccionado; // convierte a número
    this.distribucionService.getResumenPorDepartamento(depId).subscribe((res: any) => {
      if (!depId) {
        this.resumenFiltrado = [];
        if (res && res.totales) {
          this.resumenFiltrado.push({
            cajas: res.totales.cajas,
            bolsas: res.totales.bolsas,
            cajasExtra: res.totales.cajas_extra,
            cajasCO: res.totales.cajas_co,
            cajasJAG: res.totales.cajas_jag
          });
        }
      } else {
        const deps: any[] = res.departamentos ?? [];
        this.resumenFiltrado = deps.map((dep: any) => ({
          cajas: +dep.cajas,
          bolsas: +dep.bolsas,
          cajasExtra: +dep.cajas_extra,
          cajasCO: +dep.cajas_co,
          cajasJAG: +dep.cajas_jag
        }));
      }
    }, (err: any) => {
      console.error('Error cargando resumen:', err);
      this.resumenFiltrado = [];
    });
  }


}
