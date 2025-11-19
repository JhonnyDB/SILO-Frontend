import { Component, OnInit, Renderer2, ElementRef, HostListener, ViewChild } from '@angular/core';
import { SalidaMaterialService } from '../../services/salida-material.service';
import { SalidaMaterial } from '../../models/salida-material.model';
import { MaterialService, Departamento, Municipio } from '../../services/material.service';
import { ClienteService } from '../../services/clientes.service';
import { OptionsService } from '../../services/options.service'; // Ruta correcta a tu servicio
import { Material } from '../../models/material.model';
import { Usuario } from '../../models/cliente.model';
import { TipoMaterialService } from '../../services/tipo-material.service';
import { TipoMaterial } from '../../models/tipo-material-model';

import { User, Mater } from '../../models/options.model';

import Swal from 'sweetalert2';

@Component({
  selector: 'app-salida-material',
  templateUrl: './salida-material.component.html',
  styleUrls: ['./salida-material.component.css']
})

export class SalidaMaterialComponent implements OnInit {
  @ViewChild('dropdownContainer', { static: false }) dropdownContainer!: ElementRef;
  @HostListener('document:click', ['$event'])
  onClickOutside(event: MouseEvent) {
    const target = event.target as HTMLElement;

    if (this.isDropdownOpen && this.dropdownContainer && !this.dropdownContainer.nativeElement.contains(target)) {
      this.isDropdownOpen = false;
    }
  }
  currentStep: number = 1;

  nextStep() {
    if (this.currentStep < 2) {
      this.currentStep++;
    }
  }

  previousStep() {
    if (this.currentStep > 1) {
      this.currentStep--;
    }
  }

  title = 'Salida de Materiales';
  displayedText = '';
  typing = false;
  display: boolean = false;
  dtOptions: any = {};

  listaTiposMaterial: TipoMaterial[] = [];
  listaMateriales: Material[] = [];
  listaUsuarios: Usuario[] = [];
  listaFiltradaMateriales: Material[] = [];
  listaUsuariosLogistica: Usuario[] = []; // Nueva variable para los usuarios de Logística
  listaUsuariossinLogistica: Usuario[] = [];

    selects = { id_usuario: null, id_material: null };
    selectedUsuarioReceptor: User | null = null;
    selectedUsuario: User | null = null;
    selectedMaterial: Mater | null = null;
    departamentos: Departamento[] = [];
    municipios: Municipio[] = [];

  nuevaEntrada: SalidaMaterial = {
    id_tipo_de_material: [] as number[], // Inicialización como array vacío
    id_material: 0,
    id_usuario: 0,
    id_usuario_receptor: 0,
    id_departamento: 0,
    id_municipio: 0,
    cantidad_de_materiales: 0,
    clasificacion: 'Bueno',
    destino: '',
    motivo: ''
  };

  listaEntradas: SalidaMaterial[] = [];
  totalCantidad: number = 0;

  constructor(
    private salidaMaterialService: SalidaMaterialService,
    private materialService: MaterialService,
    private usuarioService: ClienteService,
    private optionsService: OptionsService,
    private tipoMaterialService: TipoMaterialService
  ) {}

  materialesSeleccionados: { id_material: number; nombre_de_material: string }[] = [];

  showDialog() {
    this.display = true; // Abre el diálogo
  }

  hideDialog() {
    this.display = false; // Cierra el diálogo
  }

  typeTitle() {
    let index = 0;
    const interval = setInterval(() => {
      if (index < this.title.length) {
        this.displayedText += this.title[index++];
        this.typing = true;
      } else {
        clearInterval(interval);
        setTimeout(() => {
          this.deleteTitle();
        }, 1000);
      }
    }, 150);
  }

  deleteTitle() {
    const interval = setInterval(() => {
      if (this.displayedText.length > 0) {
        this.displayedText = this.displayedText.slice(0, -1);
      } else {
        clearInterval(interval);
        setTimeout(() => {
          this.typeTitle();
        }, 1000);
      }
    }, 100);
  }

  ngOnInit() {
    this.typeTitle();
    this.cargarUsuarios();
    this.cargarUsuariosl();
    this.loadTiposDeMaterial();
    this.loadDepartamentos();
    this.listaFiltradaMateriales = [...this.listaMateriales];
  }

  isMaterialSelectEnabled = false;

  filterMateriales(event: Event): void {
    const searchTerm = (event.target as HTMLInputElement).value.toLowerCase().trim();
    if (searchTerm) {
      this.listaFiltradaMateriales = this.listaMateriales.filter(material =>
        material.nombre_de_material.toLowerCase().includes(searchTerm)
      );
      this.isMaterialSelectEnabled = this.listaFiltradaMateriales.length > 0;
    } else {
      this.listaFiltradaMateriales = [...this.listaMateriales];
      this.isMaterialSelectEnabled = false;
    }
  }

  loadTiposDeMaterial(): void {
    this.tipoMaterialService.getAllTiposMaterial().subscribe((data: TipoMaterial[]) => {
      this.listaTiposMaterial = data;
    });
  }

  loadDepartamentos(): void {
    this.materialService.getDepartamentos().subscribe(
      (data) => {
        this.departamentos = data;
        console.log('Departamentos cargados:', this.departamentos);
      },
      (error) => console.error('Error al cargar departamentos:', error)
    );
  }

  onDepartamentoChange(event: Event): void {
    const departamentoId = (event.target as HTMLSelectElement).value;
    console.log('Departamento seleccionado:', departamentoId);
    this.departamentoBloqueado = true;
  }

cargarUsuarios() {
  this.usuarioService.getAllUsers().subscribe(
    (data) => {
      console.log('Datos completos de usuarios:', data);
      this.listaUsuariossinLogistica = data.filter((usuario: any) => usuario.id_area);
      console.log('Usuarios cargados (sin Logística):', this.listaUsuariossinLogistica);
    },
    (error) => {
      console.error('Error al obtener usuarios', error);
    }
  );
}


  cargarUsuariosl() {
    this.usuarioService.getAllUsers().subscribe(
      (usuarios) => {
        this.listaUsuarios = usuarios;
        this.listaUsuariosLogistica = this.listaUsuarios.filter(usuario => usuario.id_area === 6);
      },
      (error) => {
        console.error('Error al cargar los usuarios:', error);
      }
    );
  }

  cargarMaterialesPorTipo(idsTiposMaterial: number[]) {
    this.materialService.getMaterialsByTiposDeMaterial(idsTiposMaterial).subscribe(
      (data) => {
        this.listaMateriales = data;
        console.log('Materiales filtrados cargados:', this.listaMateriales);
      },
      (error) => {
        console.error('Error al obtener materiales filtrados por tipo de material', error);
      }
    );
  }

  resetBuscarMaterial(): void {
    const inputElement = document.getElementById('buscar-material') as HTMLInputElement;
    if (inputElement) {
      inputElement.value = '';
    }
    this.listaFiltradaMateriales = [...this.listaMateriales];
    this.isMaterialSelectEnabled = false;
  }

  createEntrada() {
    console.log(this.nuevaEntrada);
    this.nuevaEntrada.id_material = isNaN(Number(this.nuevaEntrada.id_material)) ? 0 : Number(this.nuevaEntrada.id_material);
    this.nuevaEntrada.id_usuario = isNaN(Number(this.nuevaEntrada.id_usuario)) ? 0 : Number(this.nuevaEntrada.id_usuario);
    this.nuevaEntrada.id_usuario_receptor = isNaN(Number(this.nuevaEntrada.id_usuario_receptor)) ? 0 : Number(this.nuevaEntrada.id_usuario_receptor);
    this.nuevaEntrada.id_departamento = isNaN(Number(this.nuevaEntrada.id_departamento)) ? 0 : Number(this.nuevaEntrada.id_departamento);
    this.nuevaEntrada.id_municipio = isNaN(Number(this.nuevaEntrada.id_municipio)) ? 0 : Number(this.nuevaEntrada.id_municipio);
    this.nuevaEntrada.cantidad_de_materiales = isNaN(Number(this.nuevaEntrada.cantidad_de_materiales)) ? 0 : Number(this.nuevaEntrada.cantidad_de_materiales);
    this.nuevaEntrada.clasificacion = (this.nuevaEntrada.clasificacion || '').toUpperCase();
    const mostrarAlerta = (titulo: string, mensaje: string) => {
      Swal.fire({
          icon: 'warning',
          title: titulo,
          text: mensaje,
          confirmButtonColor: '#47874A',
          didOpen: () => {
              const swalContainer = document.querySelector('.swal2-container');
              if (swalContainer) {
                  swalContainer.setAttribute('style', 'z-index: 9999 !important;');
              }
          }
      });
  };
    if (this.nuevaEntrada.id_usuario <= 0) {
        mostrarAlerta('Formulario incompleto', 'Debe seleccionar un Responsable de área Proveedora.');
        return;
    }
    if (this.nuevaEntrada.id_usuario_receptor <= 0) {
        mostrarAlerta('Formulario incompleto', 'Debe seleccionar un Responsable de área Receptora.');
        return;
    }
    if (this.nuevaEntrada.id_departamento <= 0) {
        mostrarAlerta('Formulario incompleto', 'Debe seleccionar un Departamento.');
        return;
    }
    if (this.nuevaEntrada.motivo.trim() === '') {
        mostrarAlerta('Formulario incompleto', 'Debe Ingresar el Motivo de Salida del Material.');
        return;
    }
        if (this.nuevaEntrada.id_material <= 0) {
        mostrarAlerta('Formulario incompleto', 'Debe seleccionar un Material.');
        return;
    }
    if (this.nuevaEntrada.clasificacion.trim() === '') {
        mostrarAlerta('Formulario incompleto', 'Debe seleccionar una Clasificación válida.');
        return;
    }    if (this.nuevaEntrada.cantidad_de_materiales <= 0) {
        mostrarAlerta('Formulario incompleto', 'La cantidad de Materiales debe ser mayor que 0.');
        return;
    }
    let stockDisponible = 0;
    if (this.nuevaEntrada.clasificacion === 'BUENO') {
        stockDisponible = this.stock_bueno;
    } else if (this.nuevaEntrada.clasificacion === 'REGULAR') {
        stockDisponible = this.stock_regular;
    } else if (this.nuevaEntrada.clasificacion === 'MALO') {
        stockDisponible = this.stock_malo;
    } else {
        mostrarAlerta('Clasificación inválida', 'Por favor, seleccione una clasificación válida (BUENO, REGULAR, MALO).');
        return;
    }
    if (this.nuevaEntrada.cantidad_de_materiales > stockDisponible) {
        Swal.fire({
            icon: 'error',
            title: 'Stock insuficiente',
            text: `La cantidad solicitada (${this.nuevaEntrada.cantidad_de_materiales}) excede el stock disponible (${stockDisponible}) para la clasificación ${this.nuevaEntrada.clasificacion}.`,
            confirmButtonColor: '#47874A',
            didOpen: () => {
                const swalContainer = document.querySelector('.swal2-container');
                if (swalContainer) {
                    swalContainer.setAttribute('style', 'z-index: 9999 !important;');
                }
            }
        });
        return;
    }
    console.log('Estructura de entrada enviada:', this.nuevaEntrada);
    this.listaEntradas.push({ ...this.nuevaEntrada });
    console.log('Lista de entradas actualizada:', this.listaEntradas);
    this.calcularTotales();
    this.limpiarFormularioSalida();
    this.resetBuscarMaterial();
    this.filterMateriales({ target: { value: '' } } as unknown as Event);
}

  private calcularTotales() {
    this.totalCantidad = this.listaEntradas.reduce((sum, entrada) => sum + entrada.cantidad_de_materiales, 0);
  }

  private limpiarFormularioSalida() {
    const idUsuarioReceptorActual = this.nuevaEntrada.id_usuario_receptor;
    const idUsuarioActual = this.nuevaEntrada.id_usuario;
    const idUDepartamentoActual = this.nuevaEntrada.id_departamento;
    const idMunicipioActual = this.nuevaEntrada.id_municipio;
    const tiposDeMaterialSeleccionados = [...this.nuevaEntrada.id_tipo_de_material];
    this.nuevaEntrada = {
      id_tipo_de_material: tiposDeMaterialSeleccionados,
      id_usuario_receptor: idUsuarioReceptorActual,
      id_material: 0,
      id_departamento: idUDepartamentoActual,
      id_municipio: idMunicipioActual,
      id_usuario: idUsuarioActual,
      cantidad_de_materiales: 0,
      clasificacion: 'Bueno',
      destino: '',
      motivo: ''
    };
    this.selectedMaterial = null;
    this.stock_bueno = 0;
    this.stock_regular = 0;
    this.stock_malo = 0;
    this.stockActual = 0;
  }

  private limpiarFormulario() {
    this.nuevaEntrada = {
      id_tipo_de_material: [0],
      id_usuario_receptor: 0,
      id_material: 0,
      id_usuario: 0,
      id_departamento: 0,
      id_municipio: 0,
      cantidad_de_materiales: 0,
      clasificacion: 'Bueno',
      destino: '',
      motivo: ''
    };
    this.selectedMaterial = null;
    this.selectedUsuarioReceptor = null;
    this.selectedUsuario = null;
    this.stock_bueno = 0;
    this.stock_regular = 0;
    this.stock_malo = 0;
    this.stockActual = 0;
  }

  pagarEntrada() {
    Swal.fire({
      title: '¿Estás seguro?',
      text: "¿Deseas registrar las salidas de material?",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#47874A',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Sí, Registrar',
      cancelButtonText: 'No, cancelar',
      didOpen: () => {
        const swalContainer = document.querySelector('.swal2-container');
        if (swalContainer) {
          swalContainer.setAttribute('style', 'z-index: 9999 !important;');
        }
      }
    }).then((result) => {
      if (result.isConfirmed) {
        if (this.listaEntradas.length > 0) {
          console.log('Datos enviados al backend:', this.listaEntradas);
          this.salidaMaterialService.createSalida(this.listaEntradas).subscribe(
            (response) => {
              console.log('Salidas de material registradas:', response);
              if (response.outputs && response.outputs.length > 0) {
                const pdfUrl = response.outputs[0].pdf_url;
                if (pdfUrl) {
                  window.open(pdfUrl, '_blank');
                }
              }
              this.listaEntradas = [];
              this.calcularTotales();
              this.limpiarFormulario();
              this.selectedUsuario = null;
              this.selectedUsuarioReceptor = null;

            this.departamentoBloqueado = false;
            this.usuarioReceptorBloqueado = false;
            this.usuarioProveedorBloqueado = false;

            Swal.fire({
              title: 'Registrado!',
              text: 'Las entradas de material han sido registradas.',
              icon: 'success',
              didOpen: () => {
                const swalContainer = document.querySelector('.swal2-container');
                if (swalContainer) {
                  swalContainer.setAttribute('style', 'z-index: 9999 !important;');
                }
              }
            });

            },
            (error) => {
              console.error('Error al registrar las salidas de material:', error);
              Swal.fire({
                title: 'Error!',
                text: 'Hubo un problema al registrar las salidas.',
                icon: 'error',
                didOpen: () => {
                  const swalContainer = document.querySelector('.swal2-container');
                  if (swalContainer) {
                    swalContainer.setAttribute('style', 'z-index: 9999 !important;');
                  }
                }
              });
            }
          );
        } else {
          console.error('No hay salidas para registrar.');
          Swal.fire({
            title: 'Atención!',
            text: 'No hay salidas para registrar.',
            icon: 'warning',
            didOpen: () => {
              const swalContainer = document.querySelector('.swal2-container');
              if (swalContainer) {
                swalContainer.setAttribute('style', 'z-index: 9999 !important;');
              }
            }
          });
        }
      }
    });
  }

  getUsuarioNombre(id_usuario: number | null): string {
    if (id_usuario === null) return 'Desconocido';
    const usuario = this.listaUsuarios.find(p => p.id_usuario === id_usuario);
    return usuario ? usuario.nombre_completo : 'Desconocido';
  }

  getUsuarioNombreReceptor(id_usuario_receptor: number | null): string {
    if (id_usuario_receptor === null) return 'Desconocido';
    const usuario = this.listaUsuarios.find(p => p.id_usuario === id_usuario_receptor);
    return usuario ? usuario.nombre_completo : 'Desconocido';
  }

  getCodigoMaterial(id_material: number | null): string {
    if (id_material === null) return 'No especificado';
    const material = this.materialesSeleccionados.find(m => m.id_material === id_material);
    if (material) {
      return material.nombre_de_material;
    }
    const materialExistente = this.listaMateriales.find(m => m.id_material === id_material);
    return materialExistente ? materialExistente.nombre_de_material : 'No especificado';
  }

  eliminarEntrada(index: number): void {
    this.listaEntradas.splice(index, 1);
  }

  stockActual: number = 0;
  stock_bueno: number = 0;
  stock_regular: number = 0;
  stock_malo: number = 0;

  onMaterialChange() {
    console.log('Material seleccionado:', this.nuevaEntrada.id_material);
    const idMaterial = Number(this.nuevaEntrada.id_material);
    if (!isNaN(idMaterial)) {
      this.materialService.getStockByState(idMaterial).subscribe(
        (data) => {
          this.stock_bueno = data.stock_bueno;
          this.stock_regular = data.stock_regular;
          this.stock_malo = data.stock_malo;
          this.materialService.getStockByMaterial(idMaterial).subscribe(
            (materialStock) => {
              this.stockActual = materialStock.stock;
              console.log('Stock actual del material:', this.stockActual);
              this.selectMaterial();
            },
            (error) => {
              console.error('Error al obtener el stock del material', error);
              this.stockActual = 0;
            }
          );
        },
        (error) => {
          console.error('Error al obtener stock por estado del material', error);
          this.stock_bueno = 0;
          this.stock_regular = 0;
          this.stock_malo = 0;
        }
      );
    } else {
      console.error('ID de material no válido');
      this.stockActual = 0;
    }
  }

  onTipoMaterialChange() {
    console.log('Tipos de material seleccionados:', this.nuevaEntrada.id_tipo_de_material);
    this.isBuscarMaterialEnabled = this.nuevaEntrada.id_tipo_de_material.length > 0;
    if (this.isBuscarMaterialEnabled) {
      this.materialService.getMaterialsByTiposDeMaterial(this.nuevaEntrada.id_tipo_de_material).subscribe(
        (filteredMaterials) => {
          this.listaMateriales = filteredMaterials;
          this.listaFiltradaMateriales = [...this.listaMateriales];
        },
        (error) => {
          console.error('Error al filtrar materiales por tipo:', error);
          this.listaMateriales = [];
          this.listaFiltradaMateriales = [];
        }
      );
    } else {
      console.error('No se ha seleccionado ningún tipo de material');
      this.listaMateriales = [];
      this.listaFiltradaMateriales = [];
    }
  }

  isDropdownOpen = false;
  searchTipoMaterial = '';
  isBuscarMaterialEnabled = false;

  filteredTiposMaterial(): any[] {
    if (!this.searchTipoMaterial.trim()) {
      return this.listaTiposMaterial;
    }
    return this.listaTiposMaterial.filter((tipo_de_material) =>
      tipo_de_material.tipo_de_material.toLowerCase().includes(this.searchTipoMaterial.toLowerCase())
    );
  }

  toggleDropdown(): void {
    this.isDropdownOpen = !this.isDropdownOpen;
  }

  toggleTipoMaterial(id: number): void {
    const index = this.nuevaEntrada.id_tipo_de_material.indexOf(id);
    if (index === -1) {
      this.nuevaEntrada.id_tipo_de_material.push(id);
    } else {
      this.nuevaEntrada.id_tipo_de_material.splice(index, 1);
    }
    this.onTipoMaterialChange();
  }


  selectMaterial() {
    const selectedId = this.nuevaEntrada.id_material;
    if (selectedId && !isNaN(Number(selectedId))) {
      const id = Number(selectedId);
      const materialExistente = this.materialesSeleccionados.find(m => m.id_material === id);
      if (!materialExistente) {
        this.optionsService.getMaterialById(id).subscribe(
          (data) => {
            this.selectedMaterial = {
              nombre_de_material: data.nombre_de_material,
              codigo_de_material: data.codigo_de_material,
              tipo_de_material: data.tipo_de_material,
            };
            this.materialesSeleccionados.push({
              id_material: id,
              nombre_de_material: this.selectedMaterial.nombre_de_material
            });
            localStorage.setItem('materialesSeleccionados', JSON.stringify(this.materialesSeleccionados));
          },
          (error) => {
            console.error('Error al cargar el material:', error);
          }
        );
      } else {
        console.log('Material ya seleccionado previamente:', materialExistente);
      }
    }
  }

  onUsuarioChange() {
    console.log('Usuario seleccionado:', this.nuevaEntrada.id_usuario);
  }

  selectUsuario() {
    const selectedId = this.nuevaEntrada.id_usuario;
    if (selectedId && !isNaN(Number(selectedId))) {
      const id = Number(selectedId);
      this.optionsService.getUserById(id).subscribe(
        (data) => {
          this.selectedUsuario = {
            nombre_completo: data.nombre_completo,
            correo_personal: data.correo_personal,
            nombre_cargo: data.nombre_cargo,
            nombre_area: data.nombre_area,
          };
          this.usuarioProveedorBloqueado = true;
        },
        (error) => {
          console.error('Error al cargar el usuario:', error);
        }
      );
    }
  }

selectUsuarioReceptor() {
  const selectedId = this.nuevaEntrada.id_usuario_receptor;
  if (selectedId && !isNaN(Number(selectedId))) {
    const id = Number(selectedId);
    this.optionsService.getUserById(id).subscribe(
      (data) => {
        console.log('Datos completos del usuario receptor:', data);
        this.selectedUsuarioReceptor = {
          nombre_completo: data.nombre_completo,
          correo_personal: data.correo_personal,
          nombre_cargo: data.nombre_cargo,
          nombre_area: data.nombre_area,
        };
        if (data.id_departamento) {
          this.nuevaEntrada.id_departamento = data.id_departamento;
          this.departamentoBloqueado = true;
        } else {
          this.nuevaEntrada.id_departamento = '';
          this.departamentoBloqueado = false;
        }
        this.usuarioReceptorBloqueado = true;
      },
      (error) => {
        console.error('Error al cargar el usuario:', error);
      }
    );
  }
}

  usuarioProveedorBloqueado: boolean = false;
  usuarioReceptorBloqueado: boolean = false;
  departamentoBloqueado: boolean = false;
  municipioBoqueado: boolean = false;

  resetUsuarios() {
    this.usuarioReceptorBloqueado = false;
    this.usuarioProveedorBloqueado = false;
    this.departamentoBloqueado = false;
    this.municipioBoqueado = false;

    this.nuevaEntrada.id_usuario_receptor = 0;
    this.nuevaEntrada.id_usuario = 0;
    this.nuevaEntrada.id_departamento = 0;
    this.nuevaEntrada.id_municipio = 0;

    this.selectedUsuarioReceptor = null;
    this.selectedUsuario = null;
  }


  moveLabelOnFocus(inputElement: HTMLInputElement): void {
    const label = inputElement.previousElementSibling as HTMLElement;
    label.style.transform = 'translateY(-50%)';
    label.style.fontSize = '0.8rem';
  }

  moveLabelOnBlur(inputElement: HTMLInputElement): void {
    const label = inputElement.previousElementSibling as HTMLElement;
    if (!inputElement.value) {
      label.style.transform = 'translateY(5%)';
      label.style.fontSize = '1rem';
    }
  }

  onMouseEnter(event: MouseEvent): void {
    const target = event.currentTarget as HTMLElement;
    target.style.transform = 'scale(1)';
    target.style.boxShadow = '0px 4px 12px rgba(0, 0, 0, 0.5)';
  }

  onMouseLeave(event: MouseEvent): void {
    const target = event.currentTarget as HTMLElement;
    target.style.transform = 'scale(1)';
    target.style.boxShadow = '0px 4px 12px rgba(0, 0, 0, 0.15)';
  }


}
