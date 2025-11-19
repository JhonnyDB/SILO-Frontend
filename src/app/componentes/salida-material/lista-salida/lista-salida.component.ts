import { Component, OnInit } from '@angular/core';
import { SalidaMaterialService } from '../../../services/salida-material.service';
import { ReingresoService } from '../../../services/reingreso.service';

import { SalidaMaterial } from '../../../models/salida-material.model';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-lista-salida',
  templateUrl: './lista-salida.component.html',
  styleUrls: ['./lista-salida.component.css']
})
export class ListaSalidaComponent implements OnInit {
  entradas: SalidaMaterial[] = []; // Lista completa de datos
  filteredEntradas: SalidaMaterial[] = []; // Lista filtrada
  paginatedEntradas: SalidaMaterial[] = []; // Lista para mostrar paginada
  searchText: string = '';
  fechaInicio: string = '';
  fechaFin: string = '';
  pageOptions = [5, 10, 50, 100];
  numberToShow: number = 5;
  currentPage: number = 1;
  totalPages: number = 0;

  constructor(
    private entradaservice: SalidaMaterialService,
    private reingresoService: ReingresoService
  ) {}

  ngOnInit(): void {
    this.cargarEntradas();
  }

  cargarEntradas(): void {
    this.entradaservice.getAllOutputs().subscribe(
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
        entrada['codigo_reingreso']?.toLowerCase().includes(lowerSearchText) ||
        entrada['nombre_departamento']?.toLowerCase().includes(lowerSearchText) ||
        entrada['motivo']?.toLowerCase().includes(lowerSearchText);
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
    this.cargarEntradas();
    this.filtrarEntradas();
  }

verMateriales(entrada: any): void {
  const materiales = entrada.materiales || [];
  if (materiales.length === 0) {
    Swal.fire({
      title: 'SIN MATERIALES',
      text: 'No hay materiales registrados para esta salida.',
      icon: 'info',
      confirmButtonColor: '#3B7D44',
      showCloseButton: true
    });
    return;
  }
    let tabla = `
    <div style="
      background-color: #fff;
      border-radius: 12px;
      padding: 18px;
      box-shadow: 0 4px 14px rgba(0,0,0,0.08);
      font-family: Arial, sans-serif;
      font-size: 15px;
      font-weight: bold;
      color: #333;
      max-height: 80vh;
      overflow-y: auto;
    ">
      <h3 style="
        text-align: center;
        font-weight: bold;
        font-size: 18px;
        color: #2f2f2f;
        background-color: #ffeebd;
        display: inline-block;
        padding: 6px 14px;
        border-radius: 6px;
        text-transform: uppercase;
        margin-bottom: 16px;
      ">
        MATERIALES DE LA SALIDA - REINGRESO DE MATERIALES
      </h3>
      <div style="text-align:center; font-size:15px; margin-bottom:15px; color:#444;">
        <b>CÓDIGO FORMULARIO:</b> ${entrada.codigo_formulario || '---'}
      </div>
      <div style="text-align:right; margin-bottom:10px;">
        <button id="btnMarcarTodos" style="
          background: #81C784;
          color: #fff;
          border: none;
          padding: 8px 18px;
          border-radius: 6px;
          font-size: 15px;
          font-weight: bold;
          cursor: pointer;
          transition: background 0.3s ease;
        ">Marcar todos</button>
      </div>
      <div style="overflow-x:auto; max-height: 55vh; overflow-y:auto; border:1px solid #ddd; border-radius:8px;">
        <table style="width: 100%; border-collapse: collapse; min-width: 900px;">
          <thead>
            <tr style="
              background-color: #E6F6E9;
              color: #333;
              text-transform: uppercase;
              text-align: center;
              font-weight: bold;
              position: sticky;
              top: 0;
              z-index: 2;
            ">
              <th style="padding:10px; border-bottom:2px solid #C8E6C9;">NRO. lista</th>
              <th style="padding:10px; border-bottom:2px solid #C8E6C9;">CHECK LIST</th>
              <th style="padding:10px; border-bottom:2px solid #C8E6C9;">MATERIAL</th>
              <th style="padding:10px; border-bottom:2px solid #C8E6C9;">CANTIDAD ORIGINAL</th>
              <th style="padding:10px; border-bottom:2px solid #C8E6C9;">CANTIDAD DISPONIBLE</th>
              <th style="padding:10px; border-bottom:2px solid #C8E6C9;">A REINGRESO</th>
              <th style="padding:10px; border-bottom:2px solid #C8E6C9;">MOTIVO</th>
            </tr>
          </thead>
          <tbody>
  `;
  const colores = ['#FAFAFA', '#FFFFFF'];
  let colorIndex = 0;
  materiales.forEach((m: any, index: number) => {
    const disponible = m.cantidad_disponible ?? m.cantidad ?? 0;
    tabla += `
      <tr style="background-color:${colores[colorIndex]}; text-align: center;">
        <td style="padding:8px; border-bottom:1px solid #E0E0E0;">${index + 1}</td>
        <td style="padding:8px; border-bottom:1px solid #E0E0E0;">
          <input type="checkbox" id="chk_${index}" style="width:20px; height:20px; cursor:pointer;" ${disponible <= 0 ? 'disabled' : ''}>
        </td>
        <td style="padding:8px; border-bottom:1px solid #E0E0E0; min-width:150px; word-wrap:break-word;">${m.material}</td>
        <td style="padding:8px; border-bottom:1px solid #E0E0E0;">${m.cantidad_original ?? m.cantidad}</td>
        <td style="padding:8px; border-bottom:1px solid #E0E0E0;">${disponible}</td>
        <td style="padding:8px; border-bottom:1px solid #E0E0E0;">
          <input type="number" id="reingreso_${index}" value="0" min="0" max="${disponible}" disabled
            style="width:90px; padding:6px; font-weight:bold; font-size:15px;
                  background-color:#f2f2f2; border:1px solid #c8c8c8; border-radius:6px;
                  text-align:center;">
        </td>
        <td style="padding:8px; border-bottom:1px solid #E0E0E0;">
          <input type="text" id="motivo_${index}" placeholder="Motivo..." disabled
            style="width:200px; padding:6px; font-size:15px; font-weight:bold;
                  border:1px solid #c8c8c8; border-radius:6px; background-color:#f9f9f9;">
        </td>
      </tr>
    `;
    colorIndex = (colorIndex + 1) % colores.length;
  });
  tabla += `
          </tbody>
        </table>
      </div>
      <div style="text-align:center; margin-top:18px;">
        <button id="btnReingreso" style="
          background: linear-gradient(135deg, #cc6464ff, #cc6464ff);
          color:#fff;
          font-size:15px;
          padding:10px 26px;
          border:none;
          border-radius:8px;
          font-weight:bold;
          cursor:pointer;
          transition:0.2s;
        " onmouseover="this.style.transform='scale(1.05)';" onmouseout="this.style.transform='scale(1)';">
          REINGRESAR MATERIALES
        </button>
      </div>
    </div>
  `;
    Swal.fire({
    html: tabla,
    icon: 'info',
    width: '1300px',
    showCloseButton: true,
    didOpen: () => {
      const tablaContainer = document.querySelector('.swal2-html-container div[style*="overflow"]') as HTMLElement;
      if (tablaContainer) {
        tablaContainer.style.maxHeight = '500px';
      }
      const btnMarcarTodos = document.getElementById('btnMarcarTodos') as HTMLButtonElement;
      let todosMarcados = false;
      const colorMarcar = '#81C784';
      const colorDesmarcar = '#E57373';
      btnMarcarTodos.addEventListener('click', () => {
        todosMarcados = !todosMarcados;
        materiales.forEach((m: any, i: number) => {
          const chk = document.getElementById(`chk_${i}`) as HTMLInputElement;
          if ((m.cantidad_disponible ?? m.cantidad ?? 0) > 0) {
            chk.checked = todosMarcados;
            chk.dispatchEvent(new Event('change'));
          }
        });
        btnMarcarTodos.textContent = todosMarcados ? 'Desmarcar todos' : 'Marcar todos';
        btnMarcarTodos.style.background = todosMarcados ? colorDesmarcar : colorMarcar;
        btnMarcarTodos.style.color = '#fff';
        btnMarcarTodos.style.fontSize = '15px';
        btnMarcarTodos.style.fontWeight = 'bold';
        btnMarcarTodos.style.padding = '8px 18px';
        btnMarcarTodos.style.borderRadius = '6px';
        btnMarcarTodos.style.cursor = 'pointer';
      });
      materiales.forEach((m: any, i: number) => {
        const chk = document.getElementById(`chk_${i}`) as HTMLInputElement;
        const reingresoInput = document.getElementById(`reingreso_${i}`) as HTMLInputElement;
        const motivoInput = document.getElementById(`motivo_${i}`) as HTMLInputElement;
        const disponible = m.cantidad_disponible ?? m.cantidad ?? 0;
        chk.addEventListener('change', () => {
          const enabled = chk.checked;
          reingresoInput.disabled = !enabled;
          motivoInput.disabled = !enabled;
          if (enabled) {
            reingresoInput.value = disponible.toString();
            reingresoInput.style.backgroundColor = '#fffbe6';
            motivoInput.style.backgroundColor = '#fffbe6';
          } else {
            reingresoInput.value = '0';
            motivoInput.value = '';
            reingresoInput.style.backgroundColor = '#f2f2f2';
            motivoInput.style.backgroundColor = '#f9f9f9';
          }
        });
        reingresoInput.addEventListener('input', () => {
          let val = Number(reingresoInput.value);
          if (val > disponible) reingresoInput.value = disponible.toString();
          else if (val < 0) reingresoInput.value = '0';
        });
      });
      const btn = document.getElementById('btnReingreso') as HTMLButtonElement;
      btn.addEventListener('click', () => {
        const materialesSeleccionados: any[] = [];
        materiales.forEach((m: any, i: number) => {
          const chk = document.getElementById(`chk_${i}`) as HTMLInputElement;
          const reingresoInput = document.getElementById(`reingreso_${i}`) as HTMLInputElement;
          const motivoInput = document.getElementById(`motivo_${i}`) as HTMLInputElement;
          if (chk.checked && Number(reingresoInput.value) > 0) {
            materialesSeleccionados.push({
              id_material: m.id_material,
              cantidad_de_materiales: Number(reingresoInput.value),
              motivo: motivoInput.value || ''
            });
          }
        });
        if (materialesSeleccionados.length === 0) {
          Swal.fire({
            title: 'ATENCIÓN',
            text: 'Debe seleccionar al menos un material con cantidad mayor a 0 para reingreso.',
            icon: 'warning',
            confirmButtonColor: '#3B7D44'
          });
          return;
        }
        Swal.fire({
          title: '¿CONFIRMAR REINGRESO?',
          html: `<b>Código Formulario:</b> ${entrada.codigo_formulario}<br><br>
                Se reingresarán ${materialesSeleccionados.length} materiales.`,
          icon: 'question',
          showCancelButton: true,
          confirmButtonColor: '#3B7D44',
          cancelButtonColor: '#d33',
          confirmButtonText: 'Sí, reingresar'
        }).then(result => {
          if (result.isConfirmed) {
            this.reingresoService
              .registrarReingreso(entrada.codigo_formulario, materialesSeleccionados)
              .subscribe({
                next: () => {
                  Swal.fire({
                    title: 'REINGRESO EXITOSO',
                    text: 'Los materiales fueron reingresados correctamente.',
                    icon: 'success',
                    confirmButtonColor: '#3B7D44'
                  }).then(() => {
                    this.updatePagination();
                  });
                },
                error: () => {
                  Swal.fire({
                    title: 'ERROR',
                    text: 'No se pudo realizar el reingreso.',
                    icon: 'error',
                    confirmButtonColor: '#3B7D44'
                  });
                }
              });
          }
        });
      });
    }
  });

}

abrirPdfReingreso(codigo: string) {
  const match = codigo.match(/RDM_Nro_(\d+)/);
  const numero = match ? match[1] : codigo;
  window.open(`https://wsilo.ine.gob.bo/api/pdf/formularior/${numero}`, '_blank');
}


}
