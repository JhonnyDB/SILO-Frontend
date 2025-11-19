import { Component, OnInit, Renderer2, ElementRef, HostListener, ViewChild } from '@angular/core';
import { EntradaMaterialService } from '../../services/entrada-material.service';
import { EntradaMaterial } from '../../models/entrada-material.model';
import { MaterialService } from '../../services/material.service';
import { ClienteService } from '../../services/clientes.service';
import { OptionsService } from '../../services/options.service'; // Ruta correcta a tu servicio
import { Material } from '../../models/material.model';
import { Usuario } from '../../models/cliente.model';
import { TipoMaterialService } from '../../services/tipo-material.service';
import { TipoMaterial } from '../../models/tipo-material-model';
import { User, Mater } from '../../models/options.model';

import Swal from 'sweetalert2';


@Component({
  selector: 'app-entrada-material',
  templateUrl: './entrada-material.component.html',
  styleUrls: ['./entrada-material.component.css']
})

export class EntradaMaterialComponent implements OnInit {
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

  title = 'Entrada de Materiales';
  displayedText = '';
  typing = false;
  display: boolean = false;
  dtOptions: any = {};

  listaTiposMaterial: TipoMaterial[] = [];
  listaMateriales: Material[] = [];
  listaFiltradaMateriales: Material[] = [];
  listaUsuarios: Usuario[] = [];
  listaUsuariossinLogistica: Usuario[] = [];

  listaUsuariosLogistica: Usuario[] = []; // Nueva variable para los usuarios de Logística

  searchTerm: string = ''; // Término de búsqueda

    selects = { id_usuario: null, id_material: null };

    selectedUsuarioReceptor: User | null = null;
    selectedUsuario: User | null = null;
    selectedMaterial: Mater | null = null;

  nuevaEntrada: EntradaMaterial = {
    id_tipo_de_material: [] as number[],
    id_material: 0,
    id_usuario: 0,
    id_usuario_receptor: 0,
    cantidad_de_materiales: 0,
    clasificacion: 'Bueno',
    destino: ''
  };

  listaEntradas: EntradaMaterial[] = [];
  totalCantidad: number = 0;

  constructor(
    private entradaMaterialService: EntradaMaterialService,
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
    this.listaFiltradaMateriales = [...this.listaMateriales];

  }

  isMaterialSelectEnabled = false;


  filterMateriales(event: Event): void {
    const searchTerm = (event.target as HTMLInputElement).value.toLowerCase().trim();

    if (searchTerm) {
      // Filtrar materiales según el término de búsqueda
      this.listaFiltradaMateriales = this.listaMateriales.filter(material =>
        material.nombre_de_material.toLowerCase().includes(searchTerm)
      );
      // Habilitar el select cuando hay un término de búsqueda y resultados
      this.isMaterialSelectEnabled = this.listaFiltradaMateriales.length > 0;
    } else {
      // Restaurar todos los materiales si no hay búsqueda
      this.listaFiltradaMateriales = [...this.listaMateriales];
      // Deshabilitar el select si no hay búsqueda
      this.isMaterialSelectEnabled = false;
    }
  }

  loadTiposDeMaterial(): void {
    this.tipoMaterialService.getAllTiposMaterial().subscribe((data: TipoMaterial[]) => {
      this.listaTiposMaterial = data;
    });
  }

  cargarUsuarios() {
    this.usuarioService.getAllUsers().subscribe(
      (data) => {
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
      inputElement.value = ''; // Limpia el valor del input
    }
    this.listaFiltradaMateriales = [...this.listaMateriales]; // Restaura la lista de materiales
    this.isMaterialSelectEnabled = false; // Deshabilita el selector
  }


  createEntrada() {
    console.log(this.nuevaEntrada);

    // Convertir los valores a números y asegurar que se manejan como números válidos
    this.nuevaEntrada.id_material = isNaN(Number(this.nuevaEntrada.id_material)) ? 0 : Number(this.nuevaEntrada.id_material);
    this.nuevaEntrada.id_usuario = isNaN(Number(this.nuevaEntrada.id_usuario)) ? 0 : Number(this.nuevaEntrada.id_usuario);
    this.nuevaEntrada.id_usuario_receptor = isNaN(Number(this.nuevaEntrada.id_usuario_receptor)) ? 0 : Number(this.nuevaEntrada.id_usuario_receptor);
    this.nuevaEntrada.cantidad_de_materiales = isNaN(Number(this.nuevaEntrada.cantidad_de_materiales)) ? 0 : Number(this.nuevaEntrada.cantidad_de_materiales);

    // Validar si los campos requeridos son válidos y mayores a cero en el orden solicitado
    let valid = true;
    let errorMessage = '';

    // 1. Validar id_proveedor
    if (this.nuevaEntrada.id_usuario_receptor <= 0) {
      valid = false;
      errorMessage = 'Debe seleccionar un Responsable de Area Receptora.';
    }
    // 2. Validar id_usuario
    else if (this.nuevaEntrada.id_usuario <= 0) {
      valid = false;
      errorMessage = 'Debe seleccionar un Responsable de Area proveedora.';
    }
    // 3. Validar id_material

    else if (this.nuevaEntrada.id_tipo_de_material <= []) {
      valid = false;
      errorMessage = 'Debe seleccionar un Tipo de Material.';
    }

    else if (this.nuevaEntrada.id_material <= 0) {
      valid = false;
      errorMessage = 'Debe seleccionar un Material.';
    }
    // 4. Validar cantidad_de_materiales (debe ser mayor a 0 y 1)
    else if (this.nuevaEntrada.cantidad_de_materiales <= 0) {
      valid = false;
      errorMessage = 'La Cantidad de Materiales debe ser mayor que 0.';
    } else if (this.nuevaEntrada.cantidad_de_materiales < 1) {
      valid = false;
      errorMessage = 'La Cantidad de Materiales debe ser mayor a 1.';
    }
    // 5. Validar clasificacion
    else if (this.nuevaEntrada.clasificacion.trim() === '') {
      valid = false;
      errorMessage = 'Debe ingresar el Estado del Material Seleccionado.';
    }

    // Si no es válido, mostrar un mensaje de error con el campo específico
    if (!valid) {
      Swal.fire({
        icon: 'warning',
        title: 'Formulario incompleto',
        text: errorMessage,
        confirmButtonColor: '#47874A',
      });

      // Forzar el z-index de SweetAlert
      setTimeout(() => {
        const swalContainer = document.querySelector('.swal2-container');
        if (swalContainer) {
          swalContainer.setAttribute('style', 'z-index: 9999 !important;');
        }
      }, 10); // Esto espera un momento antes de aplicar el estilo

      console.error(errorMessage);
      return; // Detener el proceso si hay un error
    }

    // Si todo está correcto, agregar la entrada
    console.log('Estructura de entrada enviada:', this.nuevaEntrada);

    // Agregar la entrada a la lista
    this.listaEntradas.push({ ...this.nuevaEntrada });
    console.log('Lista de entradas actualizada:', this.listaEntradas);

    // Calcular totales y limpiar formulario
    this.calcularTotales();
    this.limpiarFormularioEntrada();

  // Limpia el buscador de materiales
  this.resetBuscarMaterial(); // Llama al método para reiniciar el buscador
  this.filterMateriales({ target: { value: '' } } as unknown as Event); // Restaura la lista completa de materiales
  }

  private calcularTotales() {
    this.totalCantidad = this.listaEntradas.reduce((sum, entrada) => sum + entrada.cantidad_de_materiales, 0);
  }


  private limpiarFormularioEntrada() {
    const idUsuarioReceptorActual = this.nuevaEntrada.id_usuario_receptor;
    const idUsuarioActual = this.nuevaEntrada.id_usuario;
    const tiposDeMaterialSeleccionados = [...this.nuevaEntrada.id_tipo_de_material]; // Mantener los tipos seleccionados
    this.nuevaEntrada = {
      id_tipo_de_material: tiposDeMaterialSeleccionados, // Restaurar los tipos seleccionados
      id_usuario_receptor: idUsuarioReceptorActual, // Restaurar el valor actual
      id_material: 0,
      id_usuario: idUsuarioActual, // Restaurar el valor actual
      cantidad_de_materiales: 0,
      clasificacion: 'Bueno',
      destino: ''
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
      cantidad_de_materiales: 0,
      clasificacion: 'Bueno',
      destino: ''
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
      text: "¿Deseas registrar las entradas de material?",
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

          this.entradaMaterialService.createEntrada(this.listaEntradas).subscribe(
            (response) => {
              console.log('Entradas de material registradas:', response);

              // Abrir la URL del PDF de la primera entrada en una nueva pestaña
              if (response.entradas && response.entradas.length > 0) {
                const pdfUrl = response.entradas[0].pdf_url;
                if (pdfUrl) {
                  window.open(pdfUrl, '_blank');
                }
              }

              // Restablecer estado y mostrar mensaje de éxito
              this.listaEntradas = [];
              this.calcularTotales();
              this.limpiarFormulario();
              this.selectedUsuario = null;
              this.selectedUsuarioReceptor = null;

              this.selectedUsuario = null;
              this.selectedUsuarioReceptor = null;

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
              console.error('Error al registrar las entradas de material:', error);

              Swal.fire({
                title: 'Error!',
                text: 'Hubo un problema al registrar las entradas.',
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
          console.error('No hay entradas para registrar.');

          Swal.fire({
            title: 'Atención!',
            text: 'No hay entradas para registrar.',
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

    // Buscar en la lista de materiales seleccionados
    const material = this.materialesSeleccionados.find(m => m.id_material === id_material);
    if (material) {
      return material.nombre_de_material;
    }

    // Buscar en la lista de materiales existentes
    const materialExistente = this.listaMateriales.find(m => m.id_material === id_material);
    return materialExistente ? materialExistente.nombre_de_material : 'No especificado';
  }

  eliminarEntrada(index: number): void {
    this.listaEntradas.splice(index, 1);
  }

  stockActual: number = 0; // Almacena el stock actual
  stock_bueno: number = 0; // Almacena el stock bueno
  stock_regular: number = 0; // Almacena el stock regular
  stock_malo: number = 0; // Almacena el stock malo

  onMaterialChange() {
    console.log('Material seleccionado:', this.nuevaEntrada.id_material);
    const idMaterial = Number(this.nuevaEntrada.id_material);
    if (!isNaN(idMaterial)) {
      this.materialService.getStockByState(idMaterial).subscribe(
        (data) => {
          this.stock_bueno = data.stock_bueno;
          this.stock_regular = data.stock_regular;
          this.stock_malo = data.stock_malo;
          console.log('Stocks por estado:');
          console.log('Stock bueno:', this.stock_bueno);
          console.log('Stock regular:', this.stock_regular);
          console.log('Stock malo:', this.stock_malo);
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
          console.log('Materiales filtrados por tipos:', this.listaMateriales);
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
    console.log('Seleccionando material con ID:', selectedId);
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
            console.log('Material seleccionado:', this.selectedMaterial);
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

  usuarioProveedorBloqueado: boolean = false;
  usuarioReceptorBloqueado: boolean = false;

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
          console.log('Usuario seleccionado:', this.selectedUsuario);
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
          this.selectedUsuarioReceptor = {
            nombre_completo: data.nombre_completo,
            correo_personal: data.correo_personal,
            nombre_cargo: data.nombre_cargo,
            nombre_area: data.nombre_area,
          };
          console.log('Usuario receptor seleccionado:', this.selectedUsuarioReceptor);
          this.usuarioReceptorBloqueado = true;
        },
        (error) => {
          console.error('Error al cargar el usuario:', error);
        }
      );
    }
  }

  resetUsuarios() {
    this.usuarioReceptorBloqueado = false;
    this.usuarioProveedorBloqueado = false;
    this.nuevaEntrada.id_usuario_receptor = 0;
    this.nuevaEntrada.id_usuario = 0;
    this.selectedUsuarioReceptor = null;
    this.selectedUsuario = null;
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
