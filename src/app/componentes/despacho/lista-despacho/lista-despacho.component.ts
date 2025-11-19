import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { DespachoService } from '../../../services/despachos.service';
import { ClienteService } from '../../../services/clientes.service';
import { DespachoMaterial2 } from '../../../models/despacho.model';
import { Usuario } from '../../../models/cliente.model';
import { Departamento, Municipio, MaterialService } from '../../../services/material.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-lista-despacho',
  templateUrl: './lista-despacho.component.html',
  styleUrls: ['./lista-despacho.component.css']
})
export class ListaDespachoComponent implements OnInit {
  despachos: DespachoMaterial2[] = []; // Lista de despachos
  despachosFiltrados: DespachoMaterial2[] = []; // Lista filtrada de despachos
  paginatedDespachos: DespachoMaterial2[] = []; // Lista de despachos para mostrar en la página actual

  searchText: string = '';
  fechaInicio: string = '';
  fechaFin: string = '';
  currentPage: number = 1; // Página actual
  numberToShow: number = 5; // Elementos por página (inicialmente 5)
  totalPages: number = 1; // Total de páginas
  pageOptions: number[] = [5, 10, 50, 100]; // Opciones de cantidad de elementos a mostrar por página

  listaUsuarios: Usuario[] = [];
  departamentos: Departamento[] = [];
  municipios: Municipio[] = [];

  constructor(
    private http: HttpClient,
    private despachoService: DespachoService,
    private materialService: MaterialService,
    private usuarioService: ClienteService
  ) {}

  ngOnInit(): void {
    this.cargarUsuarios();
    this.loadDepartamentos();
    this.loadMunicipios();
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
    this.totalPages = Math.ceil(this.despachosFiltrados.length / this.numberToShow);
    this.currentPage = Math.min(this.currentPage, this.totalPages || 1);
    const start = (this.currentPage - 1) * this.numberToShow;
    this.paginatedDespachos = this.despachosFiltrados.slice(start, start + this.numberToShow);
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

  // Ir a la página siguiente
  goToNextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.updatePagination();
    }
  }

  // Ir a la última página
  goToLastPage(): void {
    this.currentPage = this.totalPages;
    this.updatePagination();
  }

  // Filtrar los despachos por búsqueda
  filtrarDespachos(): void {
    // Filtrar el texto de búsqueda (convertir el texto a minúsculas para hacer una comparación insensible a mayúsculas/minúsculas)
    const lowerSearchText = this.searchText.toLowerCase();

    // Filtrar los despachos
    this.despachosFiltrados = this.despachos.filter((despacho) => {
      // Obtener los nombres de Departamento, Municipio y Usuario
      const departamentoNombre = this.getDepartamentoNombre(+despacho.id_departamento).toLowerCase();
      const municipioNombre = this.getMunicipioNombre(+despacho.id_municipio).toLowerCase();
      const usuarioNombre = this.getUsuarioNombre(+despacho.id_usuario).toLowerCase();
      // Filtrar por texto (Departamento, Municipio, Usuario)
      const matchesText =
        despacho.Codigo_Formulario.toString().toLowerCase().includes(lowerSearchText) ||
        despacho.fecha_envio.toString().toLowerCase().includes(lowerSearchText) ||

        departamentoNombre.includes(lowerSearchText) ||
        municipioNombre.includes(lowerSearchText) ||
        usuarioNombre.includes(lowerSearchText);

      // Filtrar por fecha de envío (fechaInicio y fechaFin)
      const matchesFecha = (this.fechaInicio ? new Date(despacho.fecha_envio) >= new Date(this.fechaInicio) : true) &&
                            (this.fechaFin ? new Date(despacho.fecha_envio) <= new Date(this.fechaFin) : true);

      // Retornar verdadero si el despacho cumple con ambos filtros (texto y fecha)
      return matchesText && matchesFecha;
    });

    // Después de filtrar, actualizamos la paginación
    this.updatePagination();
  }



  // Obtener el nombre del usuario responsable
  getUsuarioNombre(id_usuario: number | null): string {
    if (id_usuario === null) return 'Desconocido';
    const usuario = this.listaUsuarios.find(p => p.id_usuario === id_usuario);
    return usuario ? usuario.nombre_completo : 'Desconocido';
  }

  // Obtener el nombre del departamento
  getDepartamentoNombre(id_departamento: number | null): string {
    if (id_departamento === null) return 'Desconocido';
    const departamento = this.departamentos.find(p => p.id_departamento === id_departamento);
    return departamento ? departamento.nombre_departamento : 'Desconocido';
  }

  // Obtener el nombre del municipio
  getMunicipioNombre(id_municipio: number | null): string {
    if (id_municipio === null) return 'Desconocido';
    const municipio = this.municipios.find(p => p.id_municipio === id_municipio);
    return municipio ? municipio.nombre_municipio : 'Desconocido';
  }

  // Descargar el PDF
  descargarPDF(despacho: any): void {
    const pdfUrl = despacho.url_pdf;
    if (pdfUrl) {
      window.open(pdfUrl, '_blank');
    } else {
      console.error('No se encontró la URL del PDF para este despacho.');
    }
  }



  descargarQR(despacho: any) {
    const url = `https://wsilo.ine.gob.bo/api/despachos/descargar_qr/${despacho.id_despacho}`;
    const fileName = `DCE-AGRO-LOG-EDM_Nro_${despacho.id_despacho}.zip`;

    this.http.get(url, { responseType: 'blob' }).subscribe(
      (blob: Blob) => {
        const downloadLink = document.createElement('a');
        const objectUrl = URL.createObjectURL(blob);
        downloadLink.href = objectUrl;
        downloadLink.download = fileName;
        document.body.appendChild(downloadLink);

        // Agregar evento para detectar el regreso del usuario después de la descarga
        const onFocus = () => {
          Swal.fire({
            title: '¡Descarga completa!',
            text: `Se ha descargado correctamente el archivo: ${fileName}`,
            icon: 'success',
            confirmButtonText: 'OK'
          });
          window.removeEventListener('focus', onFocus); // Remover evento después de ejecutarse
        };

        window.addEventListener('focus', onFocus); // Escuchar el regreso del usuario al sitio
        downloadLink.click();
        document.body.removeChild(downloadLink);
        URL.revokeObjectURL(objectUrl);
      },
      (error) => {
        console.error("❌ Error al descargar los códigos QR:", error);
        Swal.fire({
          title: 'Error',
          text: 'No se pudo descargar los códigos QR.',
          icon: 'error',
          confirmButtonText: 'OK'
        });
      }
    );
  }



  descargarQRbolsas(despacho: any) {
    const url = `https://wsilo.ine.gob.bo/api/despachos/descargar_qr_bolsas/${despacho.id_despacho}`;
    const fileName = `Bolsas_Censales_${despacho.id_despacho}.zip`;

    this.http.get(url, { responseType: 'blob' }).subscribe(
      (blob: Blob) => {
        const downloadLink = document.createElement('a');
        const objectUrl = URL.createObjectURL(blob);
        downloadLink.href = objectUrl;
        downloadLink.download = fileName;
        document.body.appendChild(downloadLink);

        // Agregar evento para detectar el regreso del usuario después de la descarga
        const onFocus = () => {
          Swal.fire({
            title: '¡Descarga completa!',
            text: `Se ha descargado correctamente el archivo: ${fileName}`,
            icon: 'success',
            confirmButtonText: 'OK'
          });
          window.removeEventListener('focus', onFocus); // Remover evento después de ejecutarse
        };

        window.addEventListener('focus', onFocus); // Escuchar el regreso del usuario al sitio
        downloadLink.click();
        document.body.removeChild(downloadLink);
        URL.revokeObjectURL(objectUrl);
      },
      (error) => {
        console.error("❌ Error al descargar los códigos QR:", error);
        Swal.fire({
          title: 'Error',
          text: 'No se pudo descargar los códigos QR.',
          icon: 'error',
          confirmButtonText: 'OK'
        });
      }
    );
  }




  limpiarFechas(): void {
    this.fechaInicio = '';
    this.fechaFin = '';
    this.searchText = '';
    this.filtrarDespachos();
  }

}
