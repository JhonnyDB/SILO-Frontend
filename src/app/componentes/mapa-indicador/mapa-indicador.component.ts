import { Component, OnInit } from '@angular/core';
import * as L from 'leaflet';
import 'leaflet.gridlayer.googlemutant';
import 'leaflet-measure';
import { Color, ScaleType } from '@swimlane/ngx-charts';
import { IndicadoresService } from '../../services/indicadores.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-mapa-indicador',
  templateUrl: './mapa-indicador.component.html',
  styleUrls: ['./mapa-indicador.component.css']
})

export class MapaIndicadorComponent implements OnInit {
  aeSeleccionado: string = '';
  agSeleccionado: string = '';
  deptoSeleccionado: string = '';
  generalSeleccionado = false;
  movimientos: any[] = [];
  datos: any = {};
  generalChartSiglas: { name: string, value: number }[] = [];
  generalChartScheme: Color = {
    name: 'siglaScheme',
    selectable: true,
    group: ScaleType.Ordinal,
    domain: []
  };
  colorScheme = {
    domain: [
      '#9EB89E', 'rgb(251, 87, 87)', 'rgb(87, 133, 251)', 'rgb(181, 144, 216)', 'rgb(251, 232, 87)',
      '#FF9671', 'rgb(98, 77, 77)',  'rgb(217, 142, 222)'
    ]
  };
rolesLista: string[] = [];
usuarios: any;
filteredUsuarios: any = { resumen: {}, agrupados: {} };
  filtroDepartamento: string = '';
  filtroTexto: string = '';
  listaDepartamentos: string[] = [
    'LA PAZ', 'COCHABAMBA', 'SANTA CRUZ', 'ORURO', 'POTOSI', 'CHUQUISACA', 'TARIJA', 'BENI', 'PANDO'
  ];
  listaAG: string[] = [];
  listaAE: any[] = [];
  resumenActual: any;
  private map!: L.Map;
  private geojsonLayer!: L.GeoJSON;
  constructor(private indicadoresService: IndicadoresService) {}
  pagina: number[] = [];

  ngOnInit(): void {
    setTimeout(() => this.initMap(), 100);
    this.cargarMapa();
    this.prepararChartSiglas();
    this.cargarUsuarios();
  }

  cargarUsuarios(): void {
    this.indicadoresService.getUsuariosSincronizados().subscribe({
      next: (res: any) => {
        this.usuarios = res;
        this.usuarios.agrupados = this.usuarios.agrupados || {};
        this.rolesLista = Object.keys(this.usuarios.agrupados);
        this.filteredUsuarios = { resumen: { roles: [] }, agrupados: {} };
        this.rolesLista.forEach((rol, i) => {
          this.filteredUsuarios.agrupados[rol] = [...this.usuarios.agrupados[rol]];
          this.pagina[i] = 0;
        });
        this.actualizarResumen();
      },
      error: (err) => console.error('Error al cargar usuarios:', err)
    });
  }

  filtrarUsuarios(): void {
    const dep = (this.filtroDepartamento || '').toLowerCase();
    const txt = (this.filtroTexto || '').toLowerCase();
    const filterList = (list: any[]) =>
      list.filter(u => {
        const nombreCompleto = `${u.nombres} ${u.ap_paterno} ${u.ap_materno}`.toLowerCase();
        return (!dep || (u.departamento?.toLowerCase().includes(dep))) &&
          (!txt ||
            nombreCompleto.includes(txt) ||
            u.ci.includes(txt) ||
            (u.car_sigla || '').toLowerCase().includes(txt) ||
            (u.nombre_rol || '').toLowerCase().includes(txt) ||
            (u.celular || '').includes(txt)
          );
      });
    this.rolesLista.forEach((rol, i) => {
      this.filteredUsuarios.agrupados[rol] = filterList(this.usuarios.agrupados[rol]);
      this.pagina[i] = 0;
    });
    this.actualizarResumen();
  }

  getUsuariosPagina(rol: string, index: number): any[] {
    const lista = this.filteredUsuarios.agrupados[rol] || [];
    const start = (this.pagina[index] || 0) * 5;
    return lista.slice(start, start + 5);
  }

  anterior(index: number) {
    this.pagina[index] = Math.max(this.pagina[index] - 1, 0);
  }

  siguiente(index: number) {
    const total = (this.filteredUsuarios.agrupados[this.rolesLista[index]] || []).length;
    if ((this.pagina[index] + 1) * 5 < total) this.pagina[index]++;
  }

  private actualizarResumen(): void {
    this.filteredUsuarios.resumen.roles = this.rolesLista.map(rol => {
      const cantidad = this.filteredUsuarios.agrupados[rol]?.length || 0;
      const porcentaje = Number(((cantidad * 100) / (this.usuarios.resumen.total || 1)).toFixed(2));
      return { nombre: rol, cantidad, porcentaje };
    });
  }

  onDeptoChange() {
      this.datos = {};
      if (!this.deptoSeleccionado) {
          this.listaAG = [];
          this.listaAE = [];
          this.agSeleccionado = '';
          this.aeSeleccionado = '';
          this.limpiarMapa();
          this.indicadoresService.getGeomPorAE(undefined).subscribe((resp: any) => {
              this.datos = resp;
              this.resumenActual = resp.general;
              this.cargarMapa();
          });
          return;
      }
      this.agSeleccionado = '';
      this.aeSeleccionado = '';
      this.limpiarMapa();
      this.indicadoresService.getGeomPorAE(undefined, this.deptoSeleccionado).subscribe((resp: any) => {
          this.listaAG = resp.departamento?.ag_unicos || [];
          this.listaAE = [];
          this.resumenActual = resp.departamento?.resumen_roles || null;
          this.cargarMapa();
      });
  }

  onAgChange() {
    this.datos = {};
    this.aeSeleccionado = '';
    this.listaAE = [];
    this.limpiarMapa();
    if (!this.agSeleccionado) return;
    this.indicadoresService
      .getGeomPorAE(undefined, this.deptoSeleccionado, this.agSeleccionado)
      .subscribe((resp: any) => {
        this.listaAE = resp.ag?.properties?.ae_unicos?.map((ae: string) => ({ ae_unico: ae })) || [];
        if (resp.ag) this.datos.ag = resp.ag;
        this.cargarMapa();
      });
  }

  onAeChange() {
      this.datos = {};
      if (this.aeSeleccionado) {
          this.cargarMapa();
      } else {
          this.limpiarMapa();
      }
  }

  onAgButtonClick(ag: string) {
    this.agSeleccionado = ag;
    this.aeSeleccionado = '';
    this.listaAE = [];
    this.limpiarMapa();
    this.indicadoresService.getGeomPorAE(undefined, this.deptoSeleccionado, this.agSeleccionado)
      .subscribe((resp: any) => {
        this.listaAE = resp.ag?.ae_unicos?.map((ae: string) => ({ ae_unico: ae })) || [];
      });
  }

  onAeButtonClick(ae: string) {
    this.aeSeleccionado = ae;
    this.cargarMapa();
  }

  limpiarMapa(): void {
      if (this.geojsonLayer) {
          this.geojsonLayer.remove();
          this.geojsonLayer = undefined!;
      }
  }

  prepararChartSiglas() {
    if (!this.resumenActual) return;
    const siglas = ['EMPD','EMPM','EMPB','JFAA','JFAB'];
    this.generalChartSiglas = siglas.map(sigla => ({
      name: sigla,
      value: this.resumenActual.desglose[sigla] || 0
    }));
    this.colorScheme = { domain: ['#5AA454', '#A10A28', '#C7B42C', '#AAAAAA', '#1F77B4'] };
  }

  initMap(): void {
    this.map = L.map('mapContainer', { center: [-16.5, -68.15], zoom: 12, zoomControl: true });
    const osmLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OpenStreetMap contributors' }).addTo(this.map);
    const esriLayer = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { attribution: 'Tiles &copy; Esri', maxZoom: 18 });
    const googleSatLayer = (L as any).gridLayer.googleMutant({ type: 'satellite', maxZoom: 20 });
    L.control.layers({
      'OpenStreetMap': osmLayer,
      'Satélite (ESRI)': esriLayer,
      'Satélite (Google)': googleSatLayer
    }).addTo(this.map);
    L.control.scale({ imperial: false }).addTo(this.map);
    new (L as any).Control.measure({
      showBearings: true,
      showDistance: true,
      showArea: true
    }).addTo(this.map);
  }

  movimientosPorTipo: any = {
    caja_ag: [],
    bolsa_ae: [],
    centro_operativo: [],
    bolsa_jag: [],
    caja_extra: []
  };

  usuarioActual: any = null;

  cargarMapa(ci?: string): void {
    if (this.geojsonLayer) this.geojsonLayer.remove();
    const includeGeneral = !this.deptoSeleccionado && !this.agSeleccionado;
    console.log('→ Llamando a getGeomPorAE con:', {
      ae: this.aeSeleccionado,
      depto: this.deptoSeleccionado,
      ag: this.agSeleccionado,
      includeGeneral,
      ci
    });
    this.indicadoresService
      .getGeomPorAE(
        this.aeSeleccionado,
        this.deptoSeleccionado,
        this.agSeleccionado,
        includeGeneral,
        ci
      )
      .subscribe({
        next: (res: any) => {
          console.log('→ Respuesta del servicio:', res);
          this.datos = res;
          if (res.general) {
            this.resumenActual = res.general;
          } else if (res.departamento) {
            this.resumenActual = res.departamento.resumen_roles;
          }
          this.prepararChartSiglas();
          const deptosCenter: any = {
            'LA PAZ': [-16.5, -68.15],
            'COCHABAMBA': [-17.38, -66.15],
            'SANTA CRUZ': [-17.78, -63.18],
            'ORURO': [-17.97, -67.12],
            'POTOSI': [-19.58, -65.75],
            'CHUQUISACA': [-19.03, -65.26],
            'TARIJA': [-21.54, -64.73],
            'BENI': [-13.33, -65.45],
            'PANDO': [-11.24, -68.77]
          };
          if (this.deptoSeleccionado && deptosCenter[this.deptoSeleccionado]) {
            console.log('→ Centrado en departamento:', this.deptoSeleccionado);
            this.map.setView(deptosCenter[this.deptoSeleccionado], 7);
          }
          if (res.ae) {
            console.log('→ Dibujando capa geojson con', res.ae);
            this.geojsonLayer = L.geoJSON(res.ae, {
              style: { color: '#800000', weight: 5, fillColor: '#800000', fillOpacity: 0.3 }
            }).addTo(this.map);
            this.map.fitBounds(this.geojsonLayer.getBounds(), { padding: [20, 20] });
          } else {
            console.warn('→ No llegó geometría (res.ae vacío)');
          }
          if (res.usuario_movimientos) {
            const movs = res.usuario_movimientos.movimientos || {};
            const usuario = res.usuario_movimientos.usuario || null;
            this.usuarioActual = usuario;
            this.movimientosPorTipo = {
              caja_ag: (movs.caja_ag || []).map((m: any) => ({ ...m, usuario })),
              bolsa_ae: (movs.bolsa_ae || []).map((m: any) => ({ ...m, usuario })),
              centro_operativo: (movs.centro_operativo || []).map((m: any) => ({ ...m, usuario })),
              bolsa_jag: (movs.bolsa_jag || []).map((m: any) => ({ ...m, usuario })),
              caja_extra: (movs.caja_extra || []).map((m: any) => ({ ...m, usuario }))
            };
            const totalMovs = Object.values(this.movimientosPorTipo).reduce(
              (acc: number, arr: any) => acc + (arr as any[]).length,
              0
            );
            console.log(`→ Movimientos cargados: ${totalMovs}`);
          } else {
            console.warn('→ No llegaron movimientos en la respuesta');
            this.usuarioActual = null;
            this.movimientosPorTipo = {
              caja_ag: [],
              bolsa_ae: [],
              centro_operativo: [],
              bolsa_jag: [],
              caja_extra: []
            };
          }
        },
        error: (err) => {
          console.error('❌ Error cargando AE/Departamento/AG:', err);
          alert('No se pudo cargar la información geográfica.');
        }
      });
  }

  getTotalMovimientos(): number {
    if (!this.movimientosPorTipo) return 0;
    return Object.keys(this.movimientosPorTipo).reduce((total, key) => {
      const arr = (this.movimientosPorTipo as any)[key];
      return total + (Array.isArray(arr) ? arr.length : 0);
    }, 0);
  }

  getMovimientosPorTipo(): { key: string; value: any[] }[] {
    return Object.entries(this.movimientosPorTipo).map(([key, value]) => ({
      key,
      value: Array.isArray(value) ? value : []
    }));
  }

  getNombreTipo(key: string): string {
    switch(key) {
      case 'caja_ag': return 'CAJA AG';
      case 'bolsa_ae': return 'BOLSA AE';
      case 'centro_operativo': return 'CENTRO OPERATIVO';
      case 'bolsa_jag': return 'BOLSA JEFE AG';
      case 'caja_extra': return 'CAJA EXTRA';
      default: return key.toUpperCase();
    }
  }

editarUsuario(u: any) {
  const roles = [
    { id: 3, nombre: 'EMPADRONADOR' },
    { id: 2, nombre: 'LOGISTICO DEPARTAMENTAL' },
    { id: 5, nombre: 'UTCA' },
    { id: 4, nombre: 'LOGISTICO NACIONAL' },
    { id: 6, nombre: 'JEFE DE AREA AGROPECUARIA' },
    { id: 7, nombre: 'ADMINISTRADOR' },
    { id: 8, nombre: 'CALIDAD' },
    { id: 1, nombre: 'SIN ROL DEFINIDO' },
    { id: 9, nombre: 'CHOFER' }
  ];
  const departamentos = this.listaDepartamentos || [];
  Swal.fire({
    title: `<span style="border-radius:4px; padding:4px 8px; display:inline-block; font-size:25px;">
              INFORMACION DEL USUARIO A EDITAR
            </span>`,
    html: `
      <div style="display:flex; flex-direction:column; gap:20px; font-size:15px; font-weight:bold;">
        <div style="padding:12px; border-radius:6px; background:#ffffff; border:1px solid #c8e6c9; text-align:center;">
          ${(u.nombres || 'N/A') + ' ' + (u.ap_paterno || 'N/A') + ' ' + (u.ap_materno || 'N/A')}
        </div>
        <div style="display:flex; gap:20px; width:100%;">
          <div style="width:50%; display:flex; flex-direction:column; gap:8px; border:1px solid #c8e6c9; padding:12px; border-radius:6px; background:#ffffff;">
            <div style="font-weight:bold; font-size:15px; margin-bottom:6px; background:#dcedc8; padding:6px 10px; border-radius:4px;">
              DATOS PERSONALES
            </div>
            <label>CARNET DE IDENTIDAD</label>
            <input id="ci_usuario" class="swal2-input" value="${u.ci || ''}" style="font-weight:bold; font-size:15px;">
            <label>NRO. DE CELULAR</label>
            <input id="celular_usuario" class="swal2-input" value="${u.celular || ''}" style="font-weight:bold; font-size:15px;">
          </div>
          <div style="width:50%; display:flex; flex-direction:column; gap:8px; border:1px solid #c8e6c9; padding:12px; border-radius:6px; background:#ffffff;">
            <div style="font-weight:bold; font-size:15px; margin-bottom:6px; background:#dcedc8; padding:6px 10px; border-radius:4px;">
              CONTACTO Y ROL
            </div>
            <label>DEPARTAMENTO</label>
            <select id="departamento_usuario" class="swal2-select" style="font-weight:bold; font-size:15px;">
              ${departamentos.map(d => `<option style="font-weight:bold; font-size:15px;" value="${d}" ${u.departamento === d ? 'selected' : ''}>${d}</option>`).join('')}
            </select>
            <label>ROL DEL USUARIO</label>
            <select id="rol_usuario" class="swal2-select" style="font-weight:bold; font-size:15px;">
              ${roles.map(r => `<option style="font-weight:bold; font-size:15px;" value="${r.id}" ${r.nombre === u.nombre_rol?.toUpperCase() ? 'selected' : ''}>${r.nombre}</option>`).join('')}
            </select>
          </div>
        </div>
      </div>
    `,
    focusConfirm: false,
    showCancelButton: true,
    confirmButtonText: 'Guardar',
    cancelButtonText: 'Cancelar',
    width: '45%',
    preConfirm: () => {
      const nuevo = {
        ci: (document.getElementById('ci_usuario') as HTMLInputElement).value,
        celular: (document.getElementById('celular_usuario') as HTMLInputElement).value,
        departamento: (document.getElementById('departamento_usuario') as HTMLSelectElement).value,
        id_rol: Number((document.getElementById('rol_usuario') as HTMLSelectElement).value)
      };
      const cambios: string[] = [];
      const camposCambiados: any = { id_usuario: u.id_usuario };
      const roles = [
        { id: 3, nombre: 'EMPADRONADOR' },
        { id: 2, nombre: 'LOGISTICO DEPARTAMENTAL' },
        { id: 5, nombre: 'UTCA' },
        { id: 4, nombre: 'LOGISTICO NACIONAL' },
        { id: 6, nombre: 'JEFE DE AREA AGROPECUARIA' },
        { id: 7, nombre: 'ADMINISTRADOR' },
        { id: 8, nombre: 'CALIDAD' },
        { id: 1, nombre: 'SIN ROL DEFINIDO' },
        { id: 9, nombre: 'CHOFER' }
      ];
      if (nuevo.ci !== (u.ci || '')) { camposCambiados.ci = nuevo.ci; cambios.push(`<tr><td>CI</td><td>${u.ci || 'N/A'}</td><td><b>${nuevo.ci}</b></td></tr>`); }
      if (nuevo.celular !== (u.celular || '')) { camposCambiados.celular = nuevo.celular; cambios.push(`<tr><td>CELULAR</td><td>${u.celular || 'N/A'}</td><td><b>${nuevo.celular}</b></td></tr>`); }
      if (nuevo.departamento !== (u.departamento || '')) { camposCambiados.departamento = nuevo.departamento; cambios.push(`<tr><td>DEPARTAMENTO</td><td>${u.departamento || 'N/A'}</td><td><b>${nuevo.departamento}</b></td></tr>`); }
      if (nuevo.id_rol !== roles.find(r => r.nombre === u.nombre_rol?.toUpperCase())?.id) {
        camposCambiados.id_rol = nuevo.id_rol;
        const nuevoRol = roles.find(r => r.id === nuevo.id_rol)?.nombre;
        cambios.push(`<tr><td>ROL</td><td>${u.nombre_rol || 'N/A'}</td><td><b>${nuevoRol}</b></td></tr>`);
      }
      if (cambios.length === 0) {
        Swal.fire({
          icon: 'info',
          title: 'Sin cambios',
          text: 'Usted no cambió ningún dato del usuario.',
          confirmButtonText: 'Entendido'
        });
        return false;
      } else {
      const tablaHtml = `
        <table style="width:100%; font-weight:bold; font-size:15px; margin-bottom:10px; border-spacing:0 8px;">
          <thead>
            <tr style="background:#D9EAD3; text-align:center;">
              <th style="padding:6px 8px;">Campo</th>
              <th style="padding:6px 8px;">Anterior</th>
              <th style="padding:6px 8px;">Nuevo</th>
            </tr>
          </thead>
          <tbody>
            ${cambios.map(c => `<tr style="background:#f9f9f9; border-radius:4px;"><td style="padding:6px 8px;">${c.split('</td><td>')[0].replace('<tr><td>', '')}</td><td style="padding:6px 8px;">${c.split('</td><td>')[1]}</td><td style="padding:6px 8px;">${c.split('</td><td>')[2].replace('</td></tr>', '')}</td></tr>`).join('')}
          </tbody>
        </table>
      `;
        return Swal.fire({
          title: 'Confirmar cambios',
          html: tablaHtml,
          icon: 'warning',
          showCancelButton: true,
          confirmButtonText: 'Confirmar',
          cancelButtonText: 'Cancelar'
        }).then(res => res.isConfirmed ? camposCambiados : false);
      }
    }
    }).then(result => {
    if (result.isConfirmed && result.value) {
      this.indicadoresService.actualizarUsuario(result.value).subscribe({
        next: (res) => {
          const nombreCompleto = `${u.nombres || 'N/A'} ${u.ap_paterno || 'N/A'} ${u.ap_materno || 'N/A'}`;
          Swal.fire({
            icon: 'success',
            title: 'Actualizado',
            html: `Usuario actualizado correctamente:<br>Nombre completo: <b>${nombreCompleto}</b>`,
            confirmButtonText: 'OK'
          }).then(() => {
            this.cargarUsuarios();
          });
        },
        error: (err) => {
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: err.error?.error || 'No se pudo actualizar el usuario',
            confirmButtonText: 'OK'
          });
        }
      });
    }
  });
}

onSincronizarUsuarios() {
  Swal.fire({
    title: '¿Está seguro?',
    text: 'Este proceso puede tardar varios minutos (2-5 min) en completarse.',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Sí, continuar',
    cancelButtonText: 'Cancelar'
  }).then((result) => {
    if (result.isConfirmed) {
      Swal.fire({
        title: 'Confirmación final',
        text: '¿Desea iniciar la sincronización de usuarios ahora? No debe cerrar la Pestaña',
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Sí, sincronizar',
        cancelButtonText: 'Cancelar'
      }).then((result2) => {
        if (result2.isConfirmed) {
          Swal.fire({
            title: 'Sincronizando usuarios...',
            didOpen: () => {
              Swal.showLoading();
            },
            allowOutsideClick: false
          });
          this.indicadoresService.sincronizarUsuarios().subscribe({
            next: (res: any) => {
              Swal.fire({
                icon: 'success',
                title: 'Usuarios sincronizados',
                html: `Se sincronizaron <b>${res.cantidad}</b> usuarios correctamente.`,
                confirmButtonText: 'OK'
              });
              this.cargarUsuarios(); 
            },
            error: (err) => {
              Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'No se pudo sincronizar usuarios',
                confirmButtonText: 'OK'
              });
            }
          });
        }
      });
    }
  });
}

}
