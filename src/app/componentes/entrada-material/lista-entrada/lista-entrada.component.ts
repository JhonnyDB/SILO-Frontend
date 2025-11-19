import { Component, OnInit} from '@angular/core';
import { ClienteService } from '../../../services/clientes.service';
import { Usuario } from '../../../models/cliente.model';
import { Departamento, Municipio, MaterialService } from '../../../services/material.service';
import { EntradaMaterialService } from '../../../services/entrada-material.service';
import { EntradaMaterial } from '../../../models/entrada-material.model';

@Component({
  selector: 'app-lista-entrada',
  templateUrl: './lista-entrada.component.html',
  styleUrls: ['./lista-entrada.component.css']
})

export class ListaEntradaComponent implements OnInit {

  entradas: EntradaMaterial[] = []; // Lista completa de datos
  filteredEntradas: EntradaMaterial[] = []; // Lista filtrada
  paginatedEntradas: EntradaMaterial[] = []; // Lista para mostrar paginada
  searchText: string = '';
  fechaInicio: string = '';
  fechaFin: string = '';
  pageOptions = [5, 10, 50, 100];
  numberToShow: number = 5;
  currentPage: number = 1;
  totalPages: number = 0;

  constructor(private entradaservice: EntradaMaterialService) {}

  ngOnInit(): void {
    this.cargarEntradas();
  }

  cargarEntradas(): void {
    this.entradaservice.getAllEntries().subscribe(
      (data) => {
        this.entradas = data;
        this.filteredEntradas = [...this.entradas];
        this.updatePagination();
      },
      (error) => {
        console.error('Error al cargar entradas:', error);
      }
    );
  }

  filtrarEntradas(): void {
    const lowerSearchText = this.searchText.toLowerCase();
    this.filteredEntradas = this.entradas.filter((entrada) => {
      const matchesText =
        entrada['codigo_formulario']?.toLowerCase().includes(lowerSearchText) ||
        entrada['form_log']?.toLowerCase().includes(lowerSearchText) ||
        entrada['nombre_usuario']?.toLowerCase().includes(lowerSearchText) ||
        entrada['nombre_usuario_receptor']?.toLowerCase().includes(lowerSearchText) ||
        entrada['nombre_departamento']?.toLowerCase().includes(lowerSearchText) ||
        entrada['nombre_municipio']?.toLowerCase().includes(lowerSearchText);
      const matchesDate =
        (!this.fechaInicio || new Date(entrada['fecha_solicitud']) >= new Date(this.fechaInicio)) &&
        (!this.fechaFin || new Date(entrada['fecha_solicitud']) <= new Date(this.fechaFin));
      return matchesText && matchesDate;
    });
    this.updatePagination();
  }


  updatePagination(): void {
    this.totalPages = Math.ceil(this.filteredEntradas.length / this.numberToShow);
    this.currentPage = Math.min(this.currentPage, this.totalPages || 1);
    const start = (this.currentPage - 1) * this.numberToShow;
    this.paginatedEntradas = this.filteredEntradas.slice(start, start + this.numberToShow);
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

  limpiarFechas(): void {
    this.fechaInicio = '';
    this.fechaFin = '';
    this.searchText = '';
    this.filtrarEntradas(); // Actualizar la tabla tras limpiar las fechas
    this.cargarEntradas();

  }

}
