  import { Component, OnInit } from '@angular/core';
  import { DespachoService } from '../../../services/despachos.service';
  import { ObservacionCaja } from '../../../models/despacho.model';
  import { ChangeDetectorRef } from '@angular/core'; // Importa ChangeDetectorRef
  import Swal from 'sweetalert2';

  interface Caja {
    departamento: string;
    municipio: string;
    utca: string;
    codigo_unico: string;
    nombre_completo_receptor: string;
    fecha: string;
    hora: string;
    accion: string;
    url_pdf: string;
    estado_caja: string;
    estado_observacion: string;
  }

  @Component({
    selector: 'app-recepcion-envio',
    templateUrl: './recepcion-envio.component.html',
    styleUrls: ['./recepcion-envio.component.css']
  })

  export class RecepcionEnvioComponent implements OnInit {

    recepcion_envio: Caja[] = []; // Lista completa de datos
    filteredCajas: Caja[] = []; // Lista filtrada
    paginatedEnvio_Recepcion: Caja[] = []; // Lista para mostrar paginada
    searchText: string = '';
    fechaInicio: string = '';
    fechaFin: string = '';
    pageOptions = [5, 10, 50, 100];
    numberToShow: number = 5;
    currentPage: number = 1;
    totalPages: number = 0;

    seleccionados: any[] = [];

    selectedAction: 'ENVIO' | 'RECEPCION' | null = null;
    estado_despacho: 'ENVIO' | 'RECEPCION' | null = null; // <--- Agregar esta línea

    constructor(
      private DespachoService: DespachoService,
      private cdr: ChangeDetectorRef // Inyecta ChangeDetectorRef

    ) {}

    ngOnInit(): void {
    }



    Filtrar_Recepcion_Envio(): void {
      const lowerSearchText = this.searchText.toLowerCase();

      this.filteredCajas = this.recepcion_envio.filter((caja) => {
        const matchesText =
          caja['departamento']?.toLowerCase().includes(lowerSearchText) ||
          caja['municipio']?.toLowerCase().includes(lowerSearchText) ||
          caja['utca']?.toLowerCase().includes(lowerSearchText) ||
          caja['estado_caja']?.toLowerCase().includes(lowerSearchText) ||
          caja['accion']?.toLowerCase().includes(lowerSearchText) ||
          caja['fecha']?.toLowerCase().includes(lowerSearchText) ||
          caja['hora']?.toLowerCase().includes(lowerSearchText) ||
          caja['codigo_unico']?.toLowerCase().includes(lowerSearchText) ;
          const matchesDate =
          (!this.fechaInicio || new Date(caja['fecha']) >= new Date(this.fechaInicio)) &&
          (!this.fechaFin || new Date(caja['fecha']) <= new Date(this.fechaFin));
        return matchesText && matchesDate;
      });
      this.updatePagination();
    }


  toggleAction(action: 'ENVIO' | 'RECEPCION') {
    if (this.selectedAction === action) {
      this.selectedAction = null;
      this.estado_despacho = null;
    } else {
      this.selectedAction = action;
      this.estado_despacho = action;
    }
    console.log('Estado despacho seleccionado:', this.estado_despacho);
  }

  updatePagination(): void {
    this.totalPages = Math.ceil(this.filteredCajas.length / this.numberToShow);
    this.currentPage = Math.min(this.currentPage, this.totalPages || 1);
    const start = (this.currentPage - 1) * this.numberToShow;
    this.paginatedEnvio_Recepcion = this.filteredCajas.slice(start, start + this.numberToShow);
  }

  limpiarFechas(): void {
    this.fechaInicio = '';
    this.fechaFin = '';
    this.searchText = '';
    this.updatePagination();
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

  abrirObservaciones(revision: any) {
    console.log("Datos de la fila seleccionada:", revision);

    Swal.fire({
      title: 'Ingrese el título de su observación',
      input: 'text',
      inputPlaceholder: 'Ejemplo: Problema en el embalaje',
      showCancelButton: true,
      confirmButtonText: 'Siguiente',
      cancelButtonText: 'Cancelar',
      preConfirm: (titulo) => {
        if (!titulo) {
          Swal.showValidationMessage('<b>Por favor ingrese un título</b>');
          return false;
        }
        return titulo;
      }
    }).then((tituloResult) => {
      if (tituloResult.isConfirmed) {
        const titulo = tituloResult.value;

        Swal.fire({
          title: 'Ingrese sus observaciones',
          html: `
            <textarea id="swal-input-descripcion" class="swal2-textarea" placeholder="Escriba sus comentarios aquí..."></textarea>
          `,
          showCancelButton: true,
          confirmButtonText: 'Guardar',
          cancelButtonText: 'Cancelar',
          preConfirm: () => {
            const descripcion = (document.getElementById('swal-input-descripcion') as HTMLTextAreaElement).value;

            if (!descripcion) {
              Swal.showValidationMessage('<b>Por favor ingrese un comentario</b>');
              return false;
            }

            return { titulo, descripcion, revision };
          }
        }).then((observacionResult) => {
          if (observacionResult.isConfirmed) {
            const { titulo, descripcion, revision } = observacionResult.value!;
            const id_usuario = this.getUserId();

            if (id_usuario === null) {
              console.error('Error: No se encontró el id_usuario en el localStorage.');
              Swal.fire('Error', 'No se pudo obtener la información del usuario.', 'error');
              return; // No continuar si el id_usuario es null
            }

            const nuevaObservacion: ObservacionCaja = {
              id_usuario: id_usuario, // Ya no puede ser null, ya lo validamos
              id_despacho: revision.id_despacho,
              id_caja: revision.id_caja,
              titulo_observacion: titulo,
              descripcion_observacion: descripcion
            };



          }
        });
      }
    });
  }


  toggleSeleccion(revision: any) {
    if (revision.estado_observacion === "OBSERVADO") {
      Swal.fire({
        icon: 'warning',
        title: 'Caja Observada',
        text: 'Esta caja tiene una observación pendiente y no puede ser seleccionada hasta que sea resuelta.',
        confirmButtonColor: '#dc3545' // Rojo para resaltar el aviso
      });
      return; // No permite continuar con la selección
    }

    const index = this.seleccionados.indexOf(revision);

    if (index === -1) {
      this.seleccionados.push(revision);
    } else {
      this.seleccionados.splice(index, 1);
    }

    this.isConfirmButtonDisabled = this.seleccionados.length === 0;

    // Obtener las cajas seleccionadas
    const cajasSeleccionadas = this.seleccionados.map(caja => ({
      id_despacho: caja.id_despacho,
      nombre_caja: caja.nombre_caja
    }));

    // Obtener el id_usuario desde el servicio de autenticación
    const id_usuario = this.getUserId();

    // Construir la estructura final con el id_usuario y cajas seleccionadas
    const dataToSend = {
      id_usuario: id_usuario,
      cajas: cajasSeleccionadas
    };

    console.log('Estructura para enviar:', dataToSend);
  }


  getUserId(): number | null {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    return user?.id_usuario || null;
  }


  isSelectAllActive = false;
  isReceptionActive = false;
  isShipmentActive = false;


  toggleSelectAll() {
    if (this.isSelectAllActive) {
      // Si ya estaba todo seleccionado, vaciamos la selección
      this.seleccionados = [];
    } else {
      // Filtramos solo las cajas que están NO_OBSERVADAS
      const cajasNoObservadas = this.recepcion_envio.filter(caja => caja.estado_observacion === "NO_OBSERVADO");

      if (cajasNoObservadas.length === 0) {
        Swal.fire({
          icon: 'warning',
          title: 'Todas las cajas están observadas',
          text: 'No se pueden seleccionar cajas observadas. Debe esperar a que sean resueltas.',
          confirmButtonColor: '#dc3545'
        });
        return;
      }

      this.seleccionados = [...cajasNoObservadas];
    }

    this.isSelectAllActive = !this.isSelectAllActive;
    this.isConfirmButtonDisabled = this.seleccionados.length === 0;
  }

  toggleReception(): void {
    this.isReceptionActive = !this.isReceptionActive;
    this.loadCajas();
  }

  // Alternar estado de Envío
  toggleShipment(): void {
    this.isShipmentActive = !this.isShipmentActive;
    this.loadCajas();
  }


  estadoActual = ''; // Nueva variable para controlar el estado

  loadCajas(): void {
    if (this.isReceptionActive && this.isShipmentActive) {
      this.estadoActual = 'RECEPCION, ENVIO';
    } else if (this.isReceptionActive) {
      this.estadoActual = 'RECEPCION';
    } else if (this.isShipmentActive) {
      this.estadoActual = 'ENVIO';
    } else {
      this.estadoActual = 'REVISION';
    }
  }


  isConfirmButtonDisabled: boolean = true;

  confirmAction() {
    if (this.seleccionados.length === 0) {
      Swal.fire({
        icon: 'warning',
        title: 'Selección requerida',
        text: 'Debe seleccionar al menos una caja en estado de revisión.',
        confirmButtonText: 'Entendido',
      });
      return;
    }

    // Obtener los datos de las cajas seleccionadas y el id_usuario
    const cajasSeleccionadas = this.seleccionados.map(caja => ({
      id_despacho: caja.id_despacho,
      nombre_caja: caja.nombre_caja
    }));

    const id_usuario = this.getUserId(); // Obtener el id_usuario

    // Verificar si id_usuario es null
    if (id_usuario === null) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No se pudo obtener el ID del usuario.',
        confirmButtonText: 'Aceptar'
      });
      return;
    }

    const dataToSend = {
      id_usuario: id_usuario,
      cajas: cajasSeleccionadas
    };

    Swal.fire({
      icon: 'warning',
      title: '¿Estás seguro?',
      text: 'Esta acción no se puede deshacer. ¿Deseas continuar?',
      showCancelButton: true,
      confirmButtonText: 'Sí, confirmar',
      cancelButtonText: 'No, cancelar',
    }).then((result) => {
      if (result.isConfirmed) {
        // Si el usuario confirma, proceder con la actualización

      } else {
        console.log('La actualización ha sido cancelada.');
      }
    });
  }



}
