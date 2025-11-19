import { Component } from '@angular/core';
import { MarcoMultipleService } from '../../services/marco-multiple.service';

@Component({
  selector: 'app-marco-multiple-original',
  templateUrl: './marco-multiple-original.component.html',
  styleUrls: ['./marco-multiple-original.component.css']
})
export class MarcoMultipleOriginalComponent {
idContenedor: string = 'AG'; // tipo de marco: CO, AE, JAG, AG
  detalle: any[] = [];
  filteredDetalle: any[] = [];
  paginatedDetalle: any[] = [];
  columnasMateriales: string[] = [];

  currentPage = 1;
  itemsPerPage = 5;
  totalPages = 1;
  pageOptions = [5, 10, 20, 50, 100, 150, 200];
  searchText: string = '';

  constructor(private marcoService: MarcoMultipleService) {}

  ngOnInit() {
    this.obtenerDetalle(); // carga inicial
  }

  obtenerDetalle() {
    this.marcoService.getDetalleMarco(this.idContenedor).subscribe({
      next: (data) => {
        this.detalle = data.data;
        if (this.detalle.length > 0) {
          this.columnasMateriales = Object.keys(this.detalle[0]).filter(
            k => !['nombre_departamento','nombre_municipio','codigo_unico'].includes(k)
          );
        }
        this.filterDetalle();
      },
      error: (err) => console.error(err)
    });
  }

  totalesMateriales: { [key: string]: number } = {};

  calcularTotales() {
    this.totalesMateriales = {};
    this.columnasMateriales.forEach(col => {
      this.totalesMateriales[col] = this.filteredDetalle.reduce((acc, item) => {
        const valor = Number(item[col]);
        return acc + (isNaN(valor) ? 0 : valor);
      }, 0);
    });
  }

seleccionarContenedor(tipo: string) {
  this.idContenedor = tipo; // ahora envía el tipo de marco
  this.obtenerDetalle();
}

filterDetalle() {
  let datosFiltrados = this.detalle;
  if (this.searchText?.trim()) {
    const texto = this.searchText.toLowerCase();
    datosFiltrados = datosFiltrados.filter(item =>
      Object.values(item).some(val =>
        String(val).toLowerCase().includes(texto)
      )
    );
  }
  this.filteredDetalle = datosFiltrados;
  this.currentPage = 1;
  this.updatePagination();
  this.calcularTotales(); // ✅ Totales actualizados
}

updatePagination() {
  this.totalPages = Math.ceil(this.filteredDetalle.length / this.itemsPerPage) || 1;
  const start = (this.currentPage - 1) * this.itemsPerPage;
  const end = start + this.itemsPerPage;
  this.paginatedDetalle = this.filteredDetalle.slice(start, end);
  this.calcularTotales(); // ✅ Totales también al paginar
}
  changeItemsPerPage() {
    this.currentPage = 1;
    this.updatePagination();
  }

  goToFirstPage() { this.currentPage = 1; this.updatePagination(); }
  goToPreviousPage() { if(this.currentPage > 1) { this.currentPage--; this.updatePagination(); } }
  goToNextPage() { if(this.currentPage < this.totalPages) { this.currentPage++; this.updatePagination(); } }
  goToLastPage() { this.currentPage = this.totalPages; this.updatePagination(); }
}
