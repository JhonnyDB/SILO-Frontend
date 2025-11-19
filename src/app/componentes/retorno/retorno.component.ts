import { Component, OnInit } from '@angular/core';
import { DistribucionService } from '../../services/distribucion.service';
import { DespachoService } from '../../services/despachos.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-retorno',
  templateUrl: './retorno.component.html',
  styleUrls: ['./retorno.component.css']
})
export class RetornoComponent implements OnInit {
  cajas: any[] = [];
  filteredCajas: any[] = [];
  loading = false;
  filtroDepartamento = '';
  filtroCodigo = '';
  paginaActual = 1;
  itemsPorPagina = 5;
  totalPaginas = 1;
  departamentos: string[] = [];

  constructor(
    private distribucionService: DistribucionService,
    private despachoService: DespachoService
  ) {}

  ngOnInit(): void {
    this.loadItems();
  }

  loadItems(): void {
    this.loading = true;
    this.distribucionService.getItemsConMateriales().subscribe({
      next: (res) => {
        this.cajas = res.data || [];
        this.departamentos = Array.from(new Set(this.cajas.map(c => c.nombre_departamento)));
        this.applyFilters();
        this.loading = false;
      },
      error: (err) => {
        console.error('Error al cargar items:', err);
        this.loading = false;
      }
    });
  }

  trackByCodigo(index: number, item: any) {
    return item.codigo_unico;
  }

  applyFilters(): void {
    this.filteredCajas = this.cajas.filter(c =>
      (!this.filtroDepartamento || c.nombre_departamento === this.filtroDepartamento) &&
      (!this.filtroCodigo || c.codigo_unico.toLowerCase().includes(this.filtroCodigo.toLowerCase()))
    );
    this.totalPaginas = Math.ceil(this.filteredCajas.length / this.itemsPorPagina);
    this.paginaActual = 1;
  }

  get cajasPaginadas(): any[] {
    const inicio = (this.paginaActual - 1) * this.itemsPorPagina;
    return this.filteredCajas.slice(inicio, inicio + this.itemsPorPagina);
  }

  siguientePagina(): void {
    if (this.paginaActual < this.totalPaginas) this.paginaActual++;
  }

  anteriorPagina(): void {
    if (this.paginaActual > 1) this.paginaActual--;
  }

  irAPagina(nro: number): void {
    if (nro >= 1 && nro <= this.totalPaginas) this.paginaActual = nro;
  }

actualizarFila(mat: any, tipo: 'retorno' | 'llenos', event: any) {
  let valor = Number(event.target.value);
  if (valor < 0 || isNaN(valor)) valor = 0;
  if (tipo === 'retorno') {
    mat.retorno = valor;
    if (mat.llenos > mat.retorno) mat.llenos = mat.retorno;
  } else if (tipo === 'llenos') {
    mat.llenos = valor > mat.retorno ? mat.retorno : valor;
  }
  mat.vacios = mat.retorno - mat.llenos;
  mat.total = mat.llenos;
  mat.faltantes = mat.retorno - mat.cantidad;
  if (mat.retorno === 0 && mat.llenos === 0 && mat.cantidad === 0) {
    mat.vacios = 0;
    mat.total = 0;
    mat.faltantes = 0;
  }
  mat.cambios = true;
  event.target.value = tipo === 'retorno' ? mat.retorno : mat.llenos;
}

guardar(mat: any) {
  mat.cambios = false;
  this.despachoService.actualizarRetornoDetalle({
    id_despacho_detalle: mat.id_despacho_detalle,
    retorno: mat.retorno,
    llenos: mat.llenos,
    vacios: mat.vacios,
    faltantes: mat.faltantes,
    total: mat.total
  }).subscribe({
    next: (res) => {
      Swal.fire({
        title: 'Guardado!',
        html: `
          Id: <b>${res.detalle_actualizado.id_despacho_detalle}</b><br>
          RETORNO: <b>${res.detalle_actualizado.retorno}</b><br>
          LLENOS: <b>${res.detalle_actualizado.llenos}</b><br>
          VACIOS: <b>${res.detalle_actualizado.vacios}</b><br>
          FALTANTES: <b>${res.detalle_actualizado.faltantes}</b><br>
          TOTAL: <b>${res.detalle_actualizado.total}</b>
        `,
        icon: 'success',
        confirmButtonText: 'OK'
      });
    },
    error: (err) => {
      mat.cambios = true;
      Swal.fire({
        title: 'Error!',
        text: 'No se pudo guardar el registro.',
        icon: 'error',
        confirmButtonText: 'OK'
      });
      console.error(err);
    }
  });
}

editarObservacion(caja: any) {
  let observacionActual = caja.observacion || '';
  let cambios = false;
  Swal.fire({
    title: `<div style="background:#fffde7; padding:4px; border-radius:4px;">Observación - Codigo de Caja: ${caja.codigo_unico}</div>`,
    input: 'textarea',
    inputValue: observacionActual,
    inputPlaceholder: 'Escribe aquí la observación ...',
    showCancelButton: true,
    confirmButtonText: 'Guardar',
    cancelButtonText: 'Cancelar',
    didOpen: () => {
      const inputEl = Swal.getInput();
      if (inputEl && inputEl instanceof HTMLTextAreaElement) {
        inputEl.style.fontWeight = 'bold';
        inputEl.style.fontSize = '15px';
        inputEl.style.fontFamily = 'Arial';
        inputEl.addEventListener('input', () => {
          cambios = inputEl.value !== observacionActual;
          const confirmBtn = Swal.getConfirmButton();
          if (confirmBtn) confirmBtn.disabled = !cambios;
        });
        const confirmBtn = Swal.getConfirmButton();
        if (confirmBtn) confirmBtn.disabled = true;
      }
    },
    preConfirm: (valor) => valor
  }).then((result) => {
    if (result.isConfirmed && cambios) {
      this.actualizarObservacion(caja.id_item, result.value).subscribe({
        next: () => {
          Swal.fire({
            icon: 'success',
            title: 'Guardado!',
            html: `Observación actualizada correctamente.<br>Id Codigo: <b>${caja.codigo_unico}</b>`
          });
          caja.observacion = result.value;
        },
        error: () => {
          Swal.fire('Error', 'No se pudo actualizar la observación', 'error');
        }
      });
    }
  });
}


actualizarObservacion(id_item: number, observacion: string) {
  return this.despachoService.actualizarObservacion({ id_item, observacion });
}

}
