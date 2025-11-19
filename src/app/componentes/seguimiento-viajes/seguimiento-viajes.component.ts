import { Component, OnInit } from '@angular/core';
import { ChoferVehiculoService } from '../../services/chofer-vehiculo.service';
import { Chofer_Vehiculo } from '../../models/chofer_vehiculo.model';

@Component({
  selector: 'app-seguimiento-viajes',
  templateUrl: './seguimiento-viajes.component.html',
  styleUrls: ['./seguimiento-viajes.component.css']
})
export class SeguimientoViajesComponent implements OnInit {

    choferes_vehiculos: Chofer_Vehiculo[] = []; // Lista completa de datos
    filteredChoferesVehiculos: Chofer_Vehiculo[] = []; // Lista filtrada
    paginatedChoferesVehiculos: Chofer_Vehiculo[] = []; // Lista para mostrar paginada
    searchText: string = '';
    fechaInicio: string = '';
    fechaFin: string = '';
    pageOptions = [5, 10, 50, 100];
    numberToShow: number = 5;
    currentPage: number = 1;
    totalPages: number = 0;

  departamentos: string[] = ['La Paz', 'Cochabamba', 'Santa Cruz', 'Oruro', 'Potosí', 'Tarija', 'Beni', 'Pando', 'Chuquisaca'];

  // Estados de edición para cada campo y placa
  editActualState: { [placa: string]: boolean } = {};
  editDestinoState: { [placa: string]: boolean } = {};
  editFechaUltState: { [placa: string]: boolean } = {};
  editFechaProxState: { [placa: string]: boolean } = {};

    constructor(private chofervehiculoservice: ChoferVehiculoService) {}

    ngOnInit(): void {
      this.cargaSeguimiento();
    }

  cargaSeguimiento(): void {
    this.chofervehiculoservice.listarChoferVehiculos().subscribe(
    (response) => {
      console.log('Respuesta completa del backend:', response);
      this.choferes_vehiculos = response.data; // Ahora sí funciona sin error
      this.filteredChoferesVehiculos = [...this.choferes_vehiculos];
      this.updatePagination();
    },
    (error) => {
      console.error('Error al cargar entradas:', error);
    }
  );
}

    filtrar(): void {
      const lowerSearchText = this.searchText.toLowerCase();
      this.filteredChoferesVehiculos = this.choferes_vehiculos.filter((chofer_vehiculo) => {
        const matchesText =
          chofer_vehiculo['nombre_completo']?.toLowerCase().includes(lowerSearchText) ||
          chofer_vehiculo['numero_placa']?.toLowerCase().includes(lowerSearchText) ||
          chofer_vehiculo['numero_chasis']?.toLowerCase().includes(lowerSearchText) ||
          chofer_vehiculo['marca_vehiculo']?.toLowerCase().includes(lowerSearchText) ||
          chofer_vehiculo['color_vehiculo']?.toLowerCase().includes(lowerSearchText) ||
          chofer_vehiculo['fecha_ultimo_mantenimiento']?.toLowerCase().includes(lowerSearchText) ||
          chofer_vehiculo['departamento_actual']?.toLowerCase().includes(lowerSearchText)||
          chofer_vehiculo['departamento_destino']?.toLowerCase().includes(lowerSearchText);

        const matchesDate =
          (!this.fechaInicio || new Date(chofer_vehiculo['fecha_ultimo_mantenimiento']) >= new Date(this.fechaInicio)) &&
          (!this.fechaFin || new Date(chofer_vehiculo['fecha_ultimo_mantenimiento']) <= new Date(this.fechaFin));
        return matchesText && matchesDate;
      });
      this.updatePagination();
  }

    updatePagination(): void {
  this.totalPages = Math.ceil(this.filteredChoferesVehiculos.length / this.numberToShow);
  this.currentPage = Math.min(this.currentPage, this.totalPages || 1);
  const start = (this.currentPage - 1) * this.numberToShow;

  // Aquí el cambio importante
  this.paginatedChoferesVehiculos = this.filteredChoferesVehiculos.slice(start, start + this.numberToShow);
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
      this.filtrar();
      this.cargaSeguimiento();
    }

editActual(placa: string) {
  this.editActualState[placa] = true;
}

editDestino(placa: string) {
  this.editDestinoState[placa] = true;
}

editFechaUlt(placa: string) {
  this.editFechaUltState[placa] = true;
}

editFechaProx(placa: string) {
  this.editFechaProxState[placa] = true;
}

CancelarEdicionActual(placa: string) { this.editActualState[placa] = false; }
cancelarEdicionDestino(placa: string) { this.editDestinoState[placa] = false; }
cancelarEdicionFechaUlt(placa: string) { this.editFechaUltState[placa] = false; }
cancelarEdicionFechaProx(placa: string) { this.editFechaProxState[placa] = false; }

  actualizarCampo(placa: string, campo: string, valor: any) {
    if (!valor) valor = null; // manejar vacíos como null

    const data: any = { numero_placa: placa };
    data[campo] = valor;

    this.chofervehiculoservice.actualizarChoferVehiculo(data).subscribe({
      next: (res) => {
        // Actualizar localmente para refrescar vista
        const item = this.choferes_vehiculos.find(v => v.numero_placa === placa);
        if (item) {
          (item as any)[campo] = valor;
        }
        // Cerrar modo edición
        if (campo === 'departamento_actual') this.editActualState[placa] = false;
        else if (campo === 'departamento_destino') this.editDestinoState[placa] = false;
        else if (campo === 'fecha_ultimo_mantenimiento') this.editFechaUltState[placa] = false;
        else if (campo === 'fecha_proximo_mantenimiento') this.editFechaProxState[placa] = false;
      },
      error: (err) => {
        console.error('Error actualizando campo:', err);
      }
    });
  }
}
