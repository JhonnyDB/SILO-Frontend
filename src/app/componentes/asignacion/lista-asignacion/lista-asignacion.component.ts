import { Component, OnInit, OnDestroy } from '@angular/core';
import { ClienteService } from '../../../services/clientes.service';
import { AsignacionService } from '../../../services/asignacion.service';
import { getAsignacion } from '../../../models/asignacion.model';
import Swal from 'sweetalert2';
import { Usuario } from '../../../models/cliente.model';
import { Departamento, Municipio, MaterialService } from '../../../services/material.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-lista-asignacion',
  templateUrl: './lista-asignacion.component.html',
  styleUrls: ['./lista-asignacion.component.css']
})

export class ListaAsignacionComponent implements OnInit, OnDestroy {
  private limpiarFechasSubscription: Subscription | undefined;

  asignaciones: getAsignacion[] = [];
  filteredAsignaciones: getAsignacion[] = [];
  paginatedAsignaciones: getAsignacion[] = [];

  searchText: string = '';
  fechaInicio: string = '';
  fechaFin: string = '';
  currentPage: number = 1;
  numberToShow: number = 5;
  totalPages: number = 1;
  pageOptions: number[] = [5, 10, 50, 100];

  listaUsuarios: Usuario[] = [];
  departamentos: Departamento[] = [];
  municipios: Municipio[] = [];

  constructor(
    private materialService: MaterialService,
    private usuarioService: ClienteService,
    private asignacionService: AsignacionService,
  ) {}

  ngOnInit(): void {
    this.cargarUsuarios();
    this.loadDepartamentos();
    this.cargarAsignaciones();
    this.loadMunicipios();
    this.limpiarFechasSubscription = this.asignacionService.limpiarFechas$.subscribe(() => {
      this.limpiarFechas();
    });
  }

  ngOnDestroy(): void {
    if (this.limpiarFechasSubscription) {
      this.limpiarFechasSubscription.unsubscribe();
    }
  }

  cargarAsignaciones(): void {
    this.asignacionService.getAsignaciones().subscribe(
      (data) => {
        this.asignaciones = data;
        this.filteredAsignaciones = [...this.asignaciones];
        console.log("Asignaciones", data);
        this.updatePagination();
      },
      (error) => {
        console.error('Error al cargar entradas:', error);
      }
    );
  }

verDetalle(asignacion: any): void {
  Swal.fire({
    title: '<div style="background: #507D4F; color:#fff; padding:10px; border-radius:6px; font-weight:bold;">DETALLE DE ASIGNACIÓN</div>',
    html: `
      <div style="
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 15px;
        font-size: 15px;
        font-weight: bold;
        text-align: center;
      ">
        <div style="padding: 12px; border: 1px solid #ddd; border-radius: 10px; background: #f9f9f9;">
          <div style="color:black;">Tabletas</div>
          <div style="margin-top: 8px; font-size: 15px; background:#cd4b4bff; color:white; padding:6px 12px; border-radius:6px;">
            ${asignacion.total_tablet || 0}
          </div>
        </div>
        <div style="padding: 12px; border: 1px solid #ddd; border-radius: 10px; background: #f9f9f9;">
          <div style="color:black;">Indumentaria</div>
          <div style="margin-top: 8px; font-size: 15px; background:#4bcdbeff; color:white; padding:6px 12px; border-radius:6px;">
            ${asignacion.total_indumentaria || 0}
          </div>
        </div>
        <div style="padding: 12px; border: 1px solid #ddd; border-radius: 10px; background: #f9f9f9;">
          <div style="color:black;">Capacitación</div>
          <div style="margin-top: 8px; font-size: 15px; background:#4b8ecdff; color:white; padding:6px 12px; border-radius:6px;">
            ${asignacion.total_capacitacion || 0}
          </div>
        </div>
        <div style="padding: 12px; border: 1px solid #ddd; border-radius: 10px; background: #f9f9f9;">
          <div style="color:black;">Difusión / Comunicación</div>
          <div style="margin-top: 8px; font-size: 15px; background:#cd934bff; color:white; padding:6px 12px; border-radius:6px;">
            ${asignacion.total_difusion || 0}
          </div>
        </div>
        <div style="padding: 12px; border: 1px solid #ddd; border-radius: 10px; background: #f9f9f9;">
          <div style="color:black;">GPS Cartografía</div>
          <div style="margin-top: 8px; font-size: 15px; background:#4b65cdff; color:white; padding:6px 12px; border-radius:6px;">
            ${asignacion.total_gps || 0}
          </div>
        </div>
      </div>
    `,
    confirmButtonText: 'Cerrar',
    confirmButtonColor: '#4b8ecdff',
    width: '850px',
    background: '#ffffff',
  });
}


  filtrarAsignaciones(): void {
    const lowerSearchText = this.searchText.toLowerCase();
    this.filteredAsignaciones = this.asignaciones.filter((asignacion) => {
      const matchesText =
        asignacion['usuario']?.toLowerCase().includes(lowerSearchText) ||
        asignacion['ci']?.toLowerCase().includes(lowerSearchText) ||
        asignacion['jefe_agropecuario']?.toLowerCase().includes(lowerSearchText) ||
        asignacion['departamento']?.toLowerCase().includes(lowerSearchText) ||
        asignacion['municipio']?.toLowerCase().includes(lowerSearchText) ||
        asignacion['cargo']?.toLowerCase().includes(lowerSearchText) ||
        asignacion['cargo_silo']?.toLowerCase().includes(lowerSearchText) ||
        asignacion['estado_asignacion']?.toLowerCase().includes(lowerSearchText) ||
        asignacion['total_indumentaria'].toString().includes(lowerSearchText) ||
        asignacion['total_capacitacion'].toString().includes(lowerSearchText) ||
        asignacion['total_tablet'].toString().includes(lowerSearchText);
        asignacion['total_difusion'].toString().includes(lowerSearchText);
        asignacion['total_gps'].toString().includes(lowerSearchText);
      const matchesDate =
        (!this.fechaInicio || (asignacion['fecha_de_modificacion'] && new Date(asignacion['fecha_de_modificacion']) >= new Date(this.fechaInicio))) &&
        (!this.fechaFin || (asignacion['fecha_de_modificacion'] && new Date(asignacion['fecha_de_modificacion']) <= new Date(this.fechaFin)));
      return matchesText && matchesDate;
    });
    this.updatePagination();
  }


  // Cargar los departamentos
  loadDepartamentos(): void {
    this.materialService.getDepartamentos().subscribe(
      (data) => {
        this.departamentos = data;
      },
      (error) => console.error('Error al cargar departamentos:', error)
    );
  }

  // Cargar los municipios
  loadMunicipios(): void {
    this.materialService.getMunicipios().subscribe(
      (data) => {
        this.municipios = data;
      },
      (error) => console.error('Error al cargar municipios:', error)
    );
  }

  // Cargar los usuarios
  cargarUsuarios(): void {
    this.usuarioService.getAllUsers().subscribe(
      (data) => {
        this.listaUsuarios = data;
      },
      (error) => {
        console.error('Error al obtener usuarios', error);
      }
    );
  }

  // Actualizar la paginación
  updatePagination(): void {
    this.totalPages = Math.ceil(this.filteredAsignaciones.length / this.numberToShow);
    this.currentPage = Math.min(this.currentPage, this.totalPages || 1);
    const start = (this.currentPage - 1) * this.numberToShow;
    this.paginatedAsignaciones = this.filteredAsignaciones.slice(start, start + this.numberToShow);
  }

  // Ir a la primera página
  goToFirstPage(): void {
    this.currentPage = 1;
    this.updatePagination();
  }

  // Ir a la página anterior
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

  getUsuarioNombre(id_usuario: number | null): string {
    if (id_usuario === null) return 'Desconocido';
    const usuario = this.listaUsuarios.find(p => p.id_usuario === id_usuario);
    return usuario ? usuario.nombre_completo : 'Desconocido';
  }

  getDepartamentoNombre(id_departamento: number | null): string {
    if (id_departamento === null) return 'Desconocido';
    const departamento = this.departamentos.find(p => p.id_departamento === id_departamento);
    return departamento ? departamento.nombre_departamento : 'Desconocido';
  }

  getMunicipioNombre(id_municipio: number | null): string {
    if (id_municipio === null) return 'Desconocido';
    const municipio = this.municipios.find(p => p.id_municipio === id_municipio);
    return municipio ? municipio.nombre_municipio : 'Desconocido';
  }

  onFileSelected(event: Event, asignacion: any): void {
    const input = event.target as HTMLInputElement;
    if (input?.files?.length) {
      const file = input.files[0];
      const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png'];
      if (!allowedTypes.includes(file.type)) {
        Swal.fire({
          icon: 'error',
          title: 'Formato no permitido',
          text: 'Solo se permiten archivos PDF, JPG o PNG.',
        });
        return;
      }
      const id_usuario = asignacion.id_usuario;
      if (!id_usuario) {
        console.error('No se encontró id_usuario en la asignación.');
        return;
      }
      this.asignacionService.subirRespaldo(id_usuario, file).subscribe(
        (response) => {
          if (response.error && response.error === 'Este usuario ya tiene un respaldo subido') {
            Swal.fire({
              icon: 'error',
              title: 'Respaldo ya existente',
              text: 'Este usuario ya tiene un respaldo subido. No se puede cargar un nuevo archivo.',
            });
            return;
          }
          Swal.fire({
            icon: 'success',
            title: '¡Archivo subido con éxito!',
            text: 'El archivo ha sido subido correctamente.',
          });
          asignacion.documento_subido = file.name;
          asignacion.archivo_url = `uploads/${response.data.respaldo}`;
        },
        (error) => {
          console.error('Error al subir el archivo:', error);
        }
      );
    }
  }

  descargarRespaldo(id_usuario: number): void {
    this.asignacionService.descargarRespaldo(id_usuario).subscribe(
      (response: Blob) => {
        const contentType = response.type || 'application/octet-stream';
        const extension = contentType.split('/')[1] ? `.${contentType.split('/')[1]}` : '.bin';
        const nombreArchivo = `Respaldo_${id_usuario}${extension}`;
        const objectUrl = window.URL.createObjectURL(response);
        const downloadLink = document.createElement('a');
        downloadLink.href = objectUrl;
        downloadLink.download = nombreArchivo;
        const onFocus = () => {
          Swal.fire({
            title: '¡Descarga completa!',
            text: `Se ha descargado correctamente el archivo: ${nombreArchivo}`,
            icon: 'success',
            confirmButtonText: 'OK'
          });
          window.removeEventListener('focus', onFocus);
        };
        window.addEventListener('focus', onFocus);
        downloadLink.click();
        document.body.removeChild(downloadLink);
        window.URL.revokeObjectURL(objectUrl);
      },
      (error) => {
        console.error('Error al descargar el archivo:', error);
        alert('Hubo un error al descargar el archivo');
      }
    );
  }

  borrarRespaldo(id_usuario: number): void {
    // Mostrar Swal de confirmación
    Swal.fire({
      title: '¿Estás seguro?',
      text: `¿Quieres borrar el archivo de respaldo del usuario ${id_usuario}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, borrar',
      cancelButtonText: 'No, cancelar',
    }).then((result) => {
      if (result.isConfirmed) {
        // Llamada al servicio para borrar el respaldo del usuario
        this.asignacionService.borrarRespaldo(id_usuario).subscribe(
          (response) => {
            console.log('Archivo borrado con éxito');
            Swal.fire({
              title: '¡Archivo borrado!',
              text: `El archivo de respaldo del usuario ${id_usuario} ha sido borrado correctamente.`,
              icon: 'success',
              confirmButtonText: 'OK'
            });
            this.limpiarFechas();

          },
          (error) => {
            console.error('Error al borrar el archivo:', error);
            Swal.fire({
              title: '¡Error!',
              text: 'Hubo un problema al borrar el archivo.',
              icon: 'error',
              confirmButtonText: 'OK'
            });
          }
        );
      }
    });
  }



    getEstadoClass(estado: string): string {
      switch (estado) {
        case 'ASIGNADO':
          return 'estado-asignado';
        case 'REASIGNADO':
          return 'estado-reasignado';
        case 'DEVUELTO':
          return 'estado-devuelto';
        default:
          return '';
      }
    }

    async openReasignarModal(asignacion: any): Promise<void> {
      // Asegúrate de cargar los usuarios de forma asincrónica
      await this.cargarUsuarios();

      // Mostrar SweetAlert2 con la lista de usuarios
      Swal.fire({
        title: '<h2 style="color: #34495e; font-weight: bold;">Reasignar Material</h2>',
        html: `
          <p style="margin-bottom: 15px; color: #666; font-size: 16px; font-weight: 500;">
            Selecciona un usuario de la lista para reasignar el material.
          </p>
          <div style="max-height: 300px; overflow-y: auto; padding: 10px; border-radius: 8px; border: 1px solid #ddd;">
            ${this.listaUsuarios.map(user => `
              <div style="
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 10px;
                margin-bottom: 5px;
                background: #f8f9fa;
                border-radius: 6px;
                border: 1px solid #ddd;">
                <span style="font-size: 16px; color: #333; font-weight: 500;">
                  ${user.nombre_completo}
                </span>
                <button class="btn select-user-btn"
                        data-user-id="${user.id_usuario}"
                        style="
                          background:rgb(123, 197, 149);
                          color: white;
                          padding: 6px 12px;
                          border: none;
                          border-radius: 4px;
                          cursor: pointer;
                          transition: 0.3s;">
                  Reasignar
                </button>
              </div>
            `).join('')}
          </div>
        `,
        showConfirmButton: false,
        width: '800px', // Ancho del modal
        heightAuto: false, // Desactivamos el ajuste automático de la altura
        didOpen: () => {
          // Ajustar altura manualmente
          const popup = document.querySelector('.swal2-popup') as HTMLElement;
          if (popup) {
            popup.style.height = '450px'; // Ajustado para mejor presentación
          }

          // Escucha los clics en los botones de reasignar
          document.querySelectorAll('.select-user-btn').forEach(btn => {
            btn.addEventListener('click', (event: any) => {
              const userId = event.target.getAttribute('data-user-id');
              if (userId) {
                // Preguntar si está seguro antes de reasignar
                Swal.fire({
                  title: '¿Estás seguro?',
                  html: `Vas a reasignar los materiales. Esta acción no se puede deshacer`,
                  icon: 'warning',
                  showCancelButton: true,
                  confirmButtonText: 'Sí, reasignar',
                  cancelButtonText: 'Cancelar',
                }).then((result) => {
                  if (result.isConfirmed) {
                    this.reasignarUsuario(asignacion, parseInt(userId, 10)); // Ya toma el estado desde la asignación
                    Swal.close();
                  }
                });
              }
            });
          });
        }
      });
    }

  // Método para reasignar el usuario
  reasignarUsuario(asignacion: any, userId: number): void {
    const estado_asignacion = asignacion.estado_asignacion; // <-- capturamos el estado de la asignación

    this.asignacionService.reasignarMateriales(asignacion.id_usuario, userId, estado_asignacion).subscribe(
      (response) => {
        console.log("Respuesta del servidor:", response);

        Swal.fire({
          icon: 'success',
          title: 'Reasignación exitosa',
          text: `Material reasignado correctamente`
        });

        this.limpiarFechas();
      },
      (error) => {
        console.error("Error en la petición HTTP:", error);

        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Hubo un error al reasignar el material. Inténtalo nuevamente.'
        });
      }
    );
  }


  // Método para la devolución
  devolucion(asignacion: any): void {
    console.log("Iniciando proceso de devolución para:", asignacion);

    if (asignacion.estado_asignacion === 'DEVUELTO') {
      Swal.fire({
        icon: 'info',
        title: 'Ya está devuelto',
        text: 'Esta asignación ya ha sido marcada como DEVUELTO.'
      });
      return;
    }

    Swal.fire({
      title: '¿Estás seguro?',
      text: `Estás a punto de devolver el material de ${asignacion.usuario || 'Usuario desconocido'}. Esta acción no se puede deshacer.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, devolver',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        // Enviamos también el estado actual
        this.asignacionService.devolverAsignaciones(asignacion.id_usuario, asignacion.estado_asignacion).subscribe(
          (response) => {
            Swal.fire({
              icon: 'success',
              title: 'Devolución exitosa',
              text: `Material devuelto correctamente.`
            });
            this.limpiarFechas();
          },
          (error) => {
            Swal.fire({
              icon: 'error',
              title: 'Error',
              text: 'Hubo un error al procesar la devolución.'
            });
          }
        );
      }
    });
  }

descargarPDF(idUsuario: number, estado?: string): void {
  let url = `https://wsilo.ine.gob.bo/api/pdf/asignacion/${idUsuario}`;

  if (estado) {
    url += `?estado_asignacion=${estado}`;
  }

  // 🔹 Mostrar en consola qué se está enviando
  console.log('Descargando PDF para usuario:', idUsuario, 'con estado:', estado);
  console.log('URL generada:', url);

  const link = document.createElement('a');
  link.href = url;
  link.target = '_blank'; // abrir en nueva pestaña
  link.download = `asignacion_usuario_${idUsuario}_${estado || 'todos'}.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}



  limpiarFechas(): void {
    this.fechaInicio = '';
    this.fechaFin = '';
    this.searchText = '';
    this.cargarAsignaciones();
    this.filtrarAsignaciones();
  }

}
