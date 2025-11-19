import { Component, OnInit } from '@angular/core';
import { KardexService } from '../../services/kardex.service';
import { HttpClient } from '@angular/common/http';
import * as XLSX from 'xlsx-js-style';
import * as FileSaver from 'file-saver';

@Component({
  selector: 'app-kardex',
  templateUrl: './kardex.component.html',
  styleUrls: ['./kardex.component.css']
})

export class KardexComponent implements OnInit {
  historialOriginal: any[] = [];
  historial: any[] = [];
  paginatedHistorial: any[] = [];
  searchText: string = '';
  fechaInicio: string = '';
  fechaFin: string = '';
  tipoAccion: string = '';
  cargando: boolean = true;
  error: string = '';
  numberToShow = 5;
  currentPage = 1;
  totalPages = 1;
  pageOptions = [5, 10, 20, 50, 100];
  constructor(private kardexService: KardexService, private http: HttpClient) {}

  ngOnInit() {
    this.cargarHistorial();
  }

  cargarHistorial() {
    this.kardexService.getHistorialMateriales().subscribe({
      next: (data) => {
        this.historialOriginal = data;
        this.filtrarEntradas();
        this.cargando = false;
      },
      error: (err) => {
        this.error = 'No se pudo cargar el historial.';
        this.cargando = false;
      }
    });
  }

  filtrarEntradas() {
    let datosFiltrados = this.historialOriginal;
    if (this.searchText?.trim()) {
      const texto = this.searchText.toLowerCase();
      datosFiltrados = datosFiltrados.filter(item =>
        Object.values(item).some(val =>
          String(val).toLowerCase().includes(texto)
        )
      );
    }
    const tieneInicio = !!this.fechaInicio;
    const tieneFin = !!this.fechaFin;
    if (tieneInicio || tieneFin) {
      const inicio = tieneInicio ? new Date(this.fechaInicio + 'T00:00:00') : null;
      const fin = tieneFin ? new Date(this.fechaFin + 'T23:59:59.999') : null;
      datosFiltrados = datosFiltrados.filter(item => {
        const fecha = new Date(item.fecha_solicitud);
        if (tieneInicio && !tieneFin) {
          return fecha >= inicio!;
        }
        if (!tieneInicio && tieneFin) {
          return fecha <= fin!;
        }
        if (tieneInicio && tieneFin) {
          return fecha >= inicio! && fecha <= fin!;
        }
        return true;
      });
    }
    if (this.tipoAccion) {
      datosFiltrados = datosFiltrados.filter(item =>
        item.tipo_de_accion === this.tipoAccion
      );
    }
    this.historial = datosFiltrados;
    this.currentPage = 1;
    this.updatePagination();
  }

  movimientosMaterial: any[] = [];
  materialSeleccionado: string | null = null;
  movimientoSeleccionadoId: string | null = null;

  cargarMovimientosPorMaterial(idMaterial: number) {
    this.kardexService.getHistorialPorId([idMaterial]).subscribe({
      next: (data) => {
        const keys = Object.keys(data);
        if (keys.length > 0) {
          this.materialSeleccionado = data[keys[0]].nombre_de_material;
          this.movimientosMaterial = data[keys[0]].movimientos || [];
        } else {
          this.materialSeleccionado = null;
          this.movimientosMaterial = [];
        }
      },
      error: (err) => {
        console.error('Error al cargar movimientos del material:', err);
        this.materialSeleccionado = null;
        this.movimientosMaterial = [];
      }
    });
  }

  movimientosPorFila: { [filaId: string]: any[] } = {};
  desglosesAbiertos: Set<string> = new Set();
  idMaterialAbierto: { [idMaterial: number]: string } = {};

  verDesglose(materialId: number, nombre: string, origen: string, destino: string) {
    const filaId = `${materialId}_${origen}_${destino}`;
    if (this.desglosesAbiertos.has(filaId)) {
      this.desglosesAbiertos.delete(filaId);
      delete this.movimientosPorFila[filaId];
      delete this.idMaterialAbierto[materialId];
      return;
    }
    if (this.idMaterialAbierto[materialId]) {
      const filaAnterior = this.idMaterialAbierto[materialId];
      this.desglosesAbiertos.delete(filaAnterior);
      delete this.movimientosPorFila[filaAnterior];
    }
    this.desglosesAbiertos.add(filaId);
    this.idMaterialAbierto[materialId] = filaId;
    this.kardexService.getHistorialPorId([materialId]).subscribe({
      next: (data) => {
        const keys = Object.keys(data);
        if (keys.length > 0) {
          this.movimientosPorFila[filaId] = data[keys[0]].movimientos || [];
        } else {
          this.movimientosPorFila[filaId] = [];
        }
      },
      error: (err) => {
        console.error('Error al cargar movimientos del material:', err);
        this.movimientosPorFila[filaId] = [];
      }
    });
  }

  getSaldoFinal(filaId: string): number | null {
    const movimientos = this.movimientosPorFila[filaId];
    if (movimientos && movimientos.length) {
      return movimientos[movimientos.length - 1].saldo;
    }
    return null;
  }


  limpiarFechas() {
    this.searchText = '';
    this.tipoAccion = '';
    this.fechaInicio = '';
    this.fechaFin = '';
    this.filtrarEntradas();
  }

  updatePagination() {
    const start = (this.currentPage - 1) * this.numberToShow;
    const end = start + this.numberToShow;
    this.totalPages = Math.ceil(this.historial.length / this.numberToShow);
    this.paginatedHistorial = this.historial.slice(start, end);
  }

  goToFirstPage() {
    this.currentPage = 1;
    this.updatePagination();
  }

  goToPreviousPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.updatePagination();
    }
  }

  goToNextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.updatePagination();
    }
  }

  goToLastPage() {
    this.currentPage = this.totalPages;
    this.updatePagination();
  }

  exportarExcel() {
    const header = [
      'NRO.', 'MATERIAL', 'TIPO', 'ACCIÓN', 'CANTIDAD',
      'FECHA', 'HORA', 'MOTIVO', 'ORIGEN', 'DESTINO'
    ];
    const worksheetData = this.historial.map((item: any, index: number) => ({
      'NRO.': index + 1,
      'MATERIAL': item.nombre_de_material || '',
      'TIPO': item.tipo_de_material || '',
      'ACCIÓN': item.tipo_de_accion || '',
      'CANTIDAD': item.cantidad_de_materiales || '',
      'FECHA': item.fecha_solicitud ? new Date(item.fecha_solicitud).toLocaleDateString() : '',
      'HORA': item.fecha_solicitud ? new Date(item.fecha_solicitud).toLocaleTimeString() : '',
      'MOTIVO': item.motivo || '',
      'ORIGEN': item.departamento_origen || '',
      'DESTINO': item.departamento_destino || ''
    }));
    const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(worksheetData);
    XLSX.utils.sheet_add_aoa(ws, [header], { origin: 'A1' });
    header.forEach((_, colIndex) => {
      const cellRef = XLSX.utils.encode_cell({ r: 0, c: colIndex });
      if (ws[cellRef]) {
        ws[cellRef].s = {
          fill: { fgColor: { rgb: '5C8261' } },
          font: { bold: true, color: { rgb: 'FFFFFF' }, sz: 10 },
          alignment: { horizontal: 'center', vertical: 'center', wrapText: true },
          border: {
            top:    { style: 'thin', color: { rgb: '000000' } },
            bottom: { style: 'thin', color: { rgb: '000000' } },
            left:   { style: 'thin', color: { rgb: '000000' } },
            right:  { style: 'thin', color: { rgb: '000000' } }
          }
        };
      }
    });
    for (let row = 1; row <= this.historial.length; row++) {
      for (let col = 0; col < header.length; col++) {
        const cellRef = XLSX.utils.encode_cell({ r: row, c: col });
        if (ws[cellRef]) {
          ws[cellRef].s = {
            font: { bold: true, sz: 10 },
            alignment: { horizontal: 'left', vertical: 'center', wrapText: true },
            border: {
              top:    { style: 'thin', color: { rgb: '000000' } },
              bottom: { style: 'thin', color: { rgb: '000000' } },
              left:   { style: 'thin', color: { rgb: '000000' } },
              right:  { style: 'thin', color: { rgb: '000000' } }
            }
          };
        }
      }
    }
    const colWidths = header.map((title, colIndex) => {
      let maxLength = title.length;
      worksheetData.forEach(row => {
        const val = (row as any)[title] || '';
        const length = val.toString().length;
        if (length > maxLength) maxLength = length;
      });
      const width = Math.min(Math.max(maxLength + 5, 10), 40);
      return { wch: width };
    });
    ws['!cols'] = colWidths;
    const wb: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Historial');
    const excelBuffer: any = XLSX.write(wb, { bookType: 'xlsx', type: 'array', cellStyles: true });
    const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
    FileSaver.saveAs(blob, 'Kardex.xlsx');
  }

}

