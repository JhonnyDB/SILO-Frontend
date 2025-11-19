import { Component, OnInit } from '@angular/core';
import * as L from 'leaflet';
import { IndicadoresService } from '../../services/indicadores.service';
import Swal from 'sweetalert2';
import { ChangeDetectorRef } from '@angular/core';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

@Component({
  selector: 'app-geo-departamentos',
  templateUrl: './geo-departamentos.component.html',
  styleUrls: ['./geo-departamentos.component.css']
})

export class GeoDepartamentosComponent implements OnInit {

  map!: L.Map;
  geojsonLayer!: L.GeoJSON;
  labelMarkers: L.Marker[] = [];
  departamentos: string[] = [
    'BENI', 'CHUQUISACA', 'COCHABAMBA', 'LA PAZ', 'ORURO', 'PANDO', 'POTOSI', 'SANTA CRUZ', 'TARIJA', 'PRODUCCION'
  ];
  deptoSeleccionado: string = '';
  indicadores: any = null;
  tiposMateriales: string[] = [];
tiposSeleccionados: string[] = [];
  resumenItems: any[] = [];
  searchText: string = '';
  page: number = 1;
  pageSize: number = 10;
  coloresTipo: { [key: string]: string } = {
    "TEMATICA": "#F9A825",
    "OPERATIVO DE CAMPO": "#2E7D32",
    "CAPACITACION": "#1976D2",
    "INFORMATICA": "#6A1B9A",
    "DIFUSION Y COMUNICACION": "#E64A19",
    "TABLETAS": "#00897B",
    "GPS CARTOGRAFIA": "#C62828",
    "LOGISTICA": "#3028c6ff"
  };

  constructor(private indicadoresService: IndicadoresService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.map = L.map('map').setView([-16.5, -68.15], 5);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap'
    }).addTo(this.map);
    this.cargarGeom();
    this.cargarTiposMateriales();
    this.obtenerIndicador();
    this.calcularTotales();
  }

  cargarTiposMateriales() {
    this.indicadoresService.getRetornoMaterial().subscribe({
      next: (data: any) => {
        this.tiposMateriales = data.tipos_considerados;
      },
      error: (err) => console.error('Error cargando tipos:', err)
    });
  }

  onDepartamentoChange(): void {
    this.cargarGeom();
    const tiposParam = this.tiposSeleccionados.join(',') || undefined;
    this.obtenerIndicador(tiposParam, this.deptoSeleccionado || undefined);
  }

  seleccionarTipo(tipo: string) {
    const index = this.tiposSeleccionados.indexOf(tipo);
    if (index > -1) {
      this.tiposSeleccionados.splice(index, 1);
    } else {
      this.tiposSeleccionados.push(tipo);
    }
    const tiposParam = this.tiposSeleccionados.join(',');
    this.obtenerIndicador(tiposParam, this.deptoSeleccionado || undefined);
  }

  toggleSeleccionarTodos() {
    if (this.tiposSeleccionados.length === this.tiposMateriales.length) {
      this.tiposSeleccionados = [];
    } else {
      this.tiposSeleccionados = [...this.tiposMateriales];
    }
    const tiposParam = this.tiposSeleccionados.join(',');
    this.obtenerIndicador(tiposParam, this.deptoSeleccionado || undefined);
  }

  materialesTabla: any[] = [];

  getPastelRGB(hexColor: string): string {
    const c = hexColor.replace('#','');
    const r = parseInt(c.substring(0,2),16);
    const g = parseInt(c.substring(2,4),16);
    const b = parseInt(c.substring(4,6),16);
    return `${r}, ${g}, ${b}`;
  }

  totales = {
    enviados: 0,
    recepcionados: 0,
    retorno: 0,
    llenos: 0,
    vacios: 0,
    reingresos: 0,
    faltantes_despacho: 0
  };

  calcularTotales() {
    this.totales.enviados = this.materialesTabla.reduce((a, m) => a + m.enviados, 0);
    this.totales.recepcionados = this.materialesTabla.reduce((a, m) => a + m.recepcionados, 0);
    this.totales.retorno = this.materialesTabla.reduce((a, m) => a + m.retorno, 0);
    this.totales.llenos = this.materialesTabla.reduce((a, m) => a + m.llenos, 0);
    this.totales.vacios = this.materialesTabla.reduce((a, m) => a + m.vacios, 0);
    this.totales.reingresos = this.materialesTabla.reduce((a, m) => a + m.reingresos, 0);
    this.totales.faltantes_despacho = this.materialesTabla.reduce((a, m) => a + m.faltantes_despacho, 0);
  }

  get filteredSinPaginacion(): any[] {
    if (!this.materialesTabla) return [];
    return this.materialesTabla
      .filter(m => m.retorno !== 0 && m.retorno !== '0')
      .filter(m =>
        Object.values(m).some(val => {
          if (val === null || val === undefined) return false;
          return val.toString().toLowerCase().includes(this.searchText.toLowerCase());
        })
      );
  }

  get filteredTabla(): any[] {
    if (!this.materialesTabla) return [];
    const filtered = this.materialesTabla.filter(m =>
      Object.values(m).some(val => {
        if (val === null || val === undefined) return false;
        return val.toString().toLowerCase().includes(this.searchText.toLowerCase());
      })
    );
    if (this.page > Math.ceil(filtered.length / this.pageSize)) {
      this.page = 1;
    }
    const start = (this.page - 1) * this.pageSize;
    const end = start + this.pageSize;
    return filtered.slice(start, end);
  }

  get totalPages(): number {
    if (!this.materialesTabla) return 1;
    const filtered = this.materialesTabla.filter(m =>
      Object.values(m).some(val => {
        if (val === null || val === undefined) return false;
        return val.toString().toLowerCase().includes(this.searchText.toLowerCase());
      })
    );
    return Math.max(Math.ceil(filtered.length / this.pageSize), 1);
  }

  get totalFiltered(): number {
    if (!this.materialesTabla) return 0;
    return this.materialesTabla.filter(m =>
      Object.values(m).some(val => {
        if (val === null || val === undefined) return false;
        return val.toString().toLowerCase().includes(this.searchText.toLowerCase());
      })
    ).length;
  }

  get totalesFiltrados() {
    const filtered = this.materialesTabla.filter(m =>
      Object.values(m).some(val => {
        if (val === null || val === undefined) return false;
        return val.toString().toLowerCase().includes(this.searchText.toLowerCase());
      })
    );
    return {
      enviados: filtered.reduce((a, m) => a + m.enviados, 0),
      recepcionados: filtered.reduce((a, m) => a + m.recepcionados, 0),
      retorno: filtered.reduce((a, m) => a + m.retorno, 0),
      llenos: filtered.reduce((a, m) => a + m.llenos, 0),
      vacios: filtered.reduce((a, m) => a + m.vacios, 0),
      reingresos: filtered.reduce((a, m) => a + m.reingresos, 0),
      faltantes_despacho: filtered.reduce((a, m) => a + m.faltantes_despacho, 0)
    };
  }

  obtenerIndicador(tipo?: string, depto?: string) {
    this.indicadoresService.getRetornoMaterial(depto, tipo).subscribe({
      next: (data: any) => {
        this.indicadores = data;
        if (data.desglose_departamentos) {
          this.materialesTabla = !depto
            ? data.desglose_departamentos.filter((m: any) => m.departamento === 'GENERAL')
            : data.desglose_departamentos.flatMap((d: any) => d.materiales ?? []);
        } else {
          this.materialesTabla = [];
        }
        const resumen = data.resumen;
        this.resumenItems = [
          { label: 'Total Material Enviado', value: resumen.total_enviados, displayValue: 0, color: '#d2af48ff', isPercent: false, icon: 'fa fa-paper-plane' },
          { label: 'Materiales Recepcionados', value: resumen.total_recepcionados, displayValue: 0, color: '#6FA8DC', isPercent: false, icon: 'fa fa-archive' },
          { label: 'Reingreso de material', value: resumen.total_reingresos, displayValue: 0, color: '#b33939ff', isPercent: false, icon: 'fa fa-undo' },
          { label: 'Faltantes de Reingreso', value: resumen.total_faltantes, displayValue: 0, color: '#bb8041ff', isPercent: false, icon: 'fa fa-exclamation-triangle' },
          { label: '% Material Entregado', value: resumen.porcentaje_general, displayValue: 0, color: '#2e7d32', isPercent: true, icon: 'fa fa-check-circle' },
          { label: '% Material Reingreso', value: resumen.porcentaje_reingreso_general, displayValue: 0, color: '#6a1b9a', isPercent: true, icon: 'fa fa-redo' },
        ];
        this.resumenItems.forEach(item => {
          const step = item.value / 60;
          let current = 0;
          const interval = setInterval(() => {
            current += step;
            if (current >= item.value) {
              item.displayValue = item.value;
              clearInterval(interval);
            } else {
              item.displayValue = Math.round(current);
            }
          }, 30);
        });
        this.cdr.detectChanges();
        this.calcularTotales();
      },
      error: (err) => console.error('Error obteniendo indicador:', err)
    });
  }

  cargarGeom(): void {
    const depto = this.deptoSeleccionado || undefined;
    const coloresDepto: { [key: string]: string } = { 'LA PAZ': '#FFB347', 'COCHABAMBA': '#7FB3D5', 'SANTA CRUZ': '#76D7C4', 'ORURO': '#F1948A', 'POTOSI': '#F7DC6F', 'TARIJA': '#AF7AC5', 'BENI': '#85C1E9', 'CHUQUISACA': '#F5B7B1', 'PANDO': '#A3E4D7'
    };
    this.indicadoresService.getGeomDepartamento(depto).subscribe({
      next: (data: any) => {
        if (this.geojsonLayer) this.geojsonLayer.remove();
        this.labelMarkers.forEach(m => this.map.removeLayer(m));
        this.labelMarkers = [];
        this.geojsonLayer = L.geoJSON(data, {
          style: (feature) => {
            const nombreDepto = feature?.properties?.depto ?? feature?.properties?.NOMBRE ?? 'Sin nombre';
            return {
              color: '#ffffff',
              weight: 2,
              fillColor: coloresDepto[nombreDepto] || '#58b368',
              fillOpacity: 0.8
            };
          },
          onEachFeature: (feature, layer) => {
            const nombreDepto = feature?.properties?.depto ?? feature?.properties?.NOMBRE ?? 'Sin nombre';
            let center: L.LatLng;
            try {
              const bounds = (layer as any).getBounds();
              center = bounds.getCenter();
            } catch (e) {
              const geom = feature?.geometry;
              center = this.getApproxCenterFromGeometry(geom);
            }
            const html = `
              <div style=" display:inline-block; background: rgba(255,255,255,0.95); color: #000; font-weight: bold; font-size: 16px; padding: 3px 8px; border-radius: 6px; border: 1px solid rgba(0,0,0,0.12); box-shadow: 0 1px 4px rgba(0,0,0,0.25); white-space: nowrap;">
                ${nombreDepto}
              </div>`;
            const icon = L.divIcon({ className: '', html: html, iconSize: undefined });
            const label = L.marker(center, { icon: icon, interactive: false }).addTo(this.map);
            this.labelMarkers.push(label);
          }
        }).addTo(this.map);
        if (this.geojsonLayer && (this.geojsonLayer.getBounds as any) && this.geojsonLayer.getBounds().isValid()) {
          this.map.fitBounds(this.geojsonLayer.getBounds());
        } else {
          this.map.setView([-16.5, -68.15], 5);
        }
      },
      error: (err) => console.error('Error cargando geometría:', err)
    });
  }

  private getApproxCenterFromGeometry(geom: any): L.LatLng {
    try {
      if (!geom) return L.latLng(-16.5, -68.15);
      const type = geom.type;
      let coords: any[] = [];
      if (type === 'Point') {
        coords = geom.coordinates;
        return L.latLng(coords[1], coords[0]);
      }
      if (type === 'MultiPoint' || type === 'LineString') {
        coords = geom.coordinates[0];
        return L.latLng(coords[1], coords[0]);
      }
      if (type === 'Polygon') {
        const ring = geom.coordinates[0];
        const lonSum = ring.reduce((s: number, c: any[]) => s + c[0], 0);
        const latSum = ring.reduce((s: number, c: any[]) => s + c[1], 0);
        const n = ring.length;
        return L.latLng(latSum / n, lonSum / n);
      }
      if (type === 'MultiPolygon') {
        const ring = geom.coordinates[0][0];
        const lonSum = ring.reduce((s: number, c: any[]) => s + c[0], 0);
        const latSum = ring.reduce((s: number, c: any[]) => s + c[1], 0);
        const n = ring.length;
        return L.latLng(latSum / n, lonSum / n);
      }
      return L.latLng(-16.5, -68.15);
    } catch (e) {
      return L.latLng(-16.5, -68.15);
    }
  }

  exportarExcel() {
    const datos = this.filteredSinPaginacion.map((m: any) => ({
      Departamento: m.departamento,
      Material: m.nombre_material,
      Enviados: m.enviados,
      Recepcionados: m.recepcionados,
      Retorno: m.retorno,
      Llenos: m.llenos,
      Vacíos: m.vacios,
      Reingresos: m.reingresos,
      Faltantes: m.faltantes_despacho
    }));
    datos.push({
      Departamento: "TOTALES",
      Material: "",
      Enviados: this.totalesFiltrados.enviados,
      Recepcionados: this.totalesFiltrados.recepcionados,
      Retorno: this.totalesFiltrados.retorno,
      Llenos: this.totalesFiltrados.llenos,
      Vacíos: this.totalesFiltrados.vacios,
      Reingresos: this.totalesFiltrados.reingresos,
      Faltantes: this.totalesFiltrados.faltantes_despacho
    });
    const worksheet = XLSX.utils.json_to_sheet(datos);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Materiales");
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
    saveAs(blob, 'listado_materiales.xlsx');
  }

}
