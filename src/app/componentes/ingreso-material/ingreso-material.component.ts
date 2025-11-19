import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MaterialService } from '../../services/material.service';
import { TipoMaterialService } from '../../services/tipo-material.service';
import { TipoMaterial } from '../../models/tipo-material-model';
import Swal from 'sweetalert2'; // Importa SweetAlert2
import * as XLSX from 'xlsx';

@Component({
  selector: 'app-ingreso-material',
  templateUrl: './ingreso-material.component.html',
  styleUrls: ['./ingreso-material.component.css'],
})
export class IngresoMaterialComponent implements OnInit {
  materialForm!: FormGroup;

  tiposDeMaterial: TipoMaterial[] = [];
  departamentos: any[] = [];
  municipios: any[] = [];
  materiales: any[] = [];
  editingMaterialId: number | null = null;
  filteredMateriales: any[] = [];

  tableStyles = {
    width: '100%',
    marginTop: '20px',
    padding: '20px',
    backgroundColor: '#f9f9f9',
    borderRadius: '8px',
  };

  tableContainerStyles = {
    border: '3px solid #dde1dd',
    borderRadius: '8px',
    overflow: 'hidden',
    backgroundColor: '#ffffff',
    boxShadow: '0px 4px 6px rgba(0, 0, 0, 0.1)',
    textAlign: 'center',
    marginTop: '20px',
  };

  customButtonColor: string = '##69906F';
  customButtonTextColor: string = 'white';

  columns = [
    { name: 'MATERIAL', prop: 'nombre_de_material', sortable: true, width: 270 },
    { name: 'TIPO', prop: 'tipo_de_material', sortable: true, width: 190 },
    { name: 'STOCK', prop: 'stock', sortable: true, width: 80 },
    { name: 'CODIGO', prop: 'codigo_de_material', sortable: true, width: 150 },
    { name: 'DETALLE', prop: 'detalle_de_material', sortable: true, width: 250 },
  ];

  stockColumnName: string = 'STOCK';

getRowClass(row: any): string {
  return row.stock < 100 ? 'low-stock' : '';
}

  limit: number = 5;
  offset: number = 0;
  searchText: string = '';
  totalPages = 0;
  currentPage: number = 1;
  pageSize: number = 10;

  constructor(
    private fb: FormBuilder,
    private materialService: MaterialService,
    private tipoMaterialService: TipoMaterialService
  ) {}

  ngOnInit(): void {
    this.loadData();
    this.initializeForm();
  }

  updateFilter(): void {
    const searchTerm = this.searchText.toLowerCase();
    let materialesBase: any[] = [];
    if (!this.departamentoSeleccionado || this.departamentoSeleccionado === '') {
      materialesBase = this.getStockGeneral();
    } else {
      materialesBase = this.getMaterialesPorDepartamento(this.departamentoSeleccionado);
    }
    this.filteredMateriales = materialesBase.filter(material =>
      Object.values(material).some(val =>
        String(val).toLowerCase().includes(searchTerm)
      )
    );
    this.totalPages = Math.ceil(this.filteredMateriales.length / this.limit);
    this.offset = 0;
  }

  getStockGeneral(): any[] {
    return [...this.materiales];
  }

  getMaterialesPorDepartamento(departamentoId: string): any[] {
    const dep = this.departamentos.find(d => d.id_departamento == +departamentoId);
    if (!dep) return [];
    const key = dep.nombre_departamento.trim().toLowerCase().replace(/\s+/g, '');
    const cantidadField = this.cantidadFieldMap[key];
    if (!cantidadField) return [];
    return this.materiales
      .filter(m => m[cantidadField] && m[cantidadField] > 0)
      .map(m => ({
        ...m,
        stock: m[cantidadField]
      }));
  }

  onPage(event : any): void {
    this.offset = event.offset;
  }

  onLimitChange(): void {
    this.totalPages = Math.ceil(this.filteredMateriales.length / this.limit);
    this.offset = 0;
  }

  goToPage(pageNumber: number): void {
    if (pageNumber >= 1 && pageNumber <= this.totalPages) {
      this.offset = (pageNumber - 1) * this.limit;
    }
  }

  nextPage(): void {
    if (this.offset + this.limit < this.filteredMateriales.length) {
      this.offset += this.limit;
    }
  }

  previousPage(): void {
    if (this.offset - this.limit >= 0) {
      this.offset -= this.limit;
    }
  }

  initializeForm(): void {
    this.materialForm = this.fb.group({
      id_tipo_de_material: ['', Validators.required],
      id_departamento: ['', Validators.required],
      codigo_de_material: ['', Validators.required],
      nombre_de_material: ['', Validators.required],
      detalle_de_material: ['', Validators.required],
    });
  }

userData: any;
esLogisticoNacional: boolean = false;

loadData(): void {
  // Obtener usuario desde localStorage
  const userStr = localStorage.getItem('user');
  if (userStr) {
    this.userData = JSON.parse(userStr);
    this.esLogisticoNacional = this.userData.roleName === 'Logistico Nacional';
  }

  this.loadTiposDeMaterial();
  this.loadDepartamentos();
  setTimeout(() => this.loadMaterials(), 500);
}

loadDepartamentos(): void {
  this.materialService.getDepartamentos().subscribe((data) => {
    this.departamentos = data;

    // Si NO es Logistico Nacional, preseleccionar y bloquear el departamento
    if (!this.esLogisticoNacional && this.userData?.departamento) {
      const depUsuario = this.userData.departamento.trim().toLowerCase();
      const departamentoObj = this.departamentos.find(
        d => d.nombre_departamento.trim().toLowerCase() === depUsuario
      );

      if (departamentoObj) {
        this.departamentoSeleccionado = departamentoObj.id_departamento.toString();
        this.filtrarPorDepartamento();
      }
    }
  });
}

  loadTiposDeMaterial(): void {
    this.tipoMaterialService.getAllTiposMaterial().subscribe((data: TipoMaterial[]) => {
      this.tiposDeMaterial = data;
    });
  }

  cantidadFieldMap: Record<string, string> = {
    lapaz: 'cantidad_lapaz',
    cochabamba: 'cantidad_cochabamba',
    santacruz: 'cantidad_santacruz',
    oruro: 'cantidad_oruro',
    potosi: 'cantidad_potosi',
    tarija: 'cantidad_tarija',
    beni: 'cantidad_beni',
    pando: 'cantidad_pando',
    chuquisaca: 'cantidad_chuquisaca',
    produccion: 'cantidad_produccion'
  };

loadMaterials(): void {
  this.materialService.getMaterialsByUsuario().subscribe((data) => {
    this.materiales = data;
    const departamentosUnicos = Array.from(
      new Set(this.materiales.map((material) => material.id_departamento))
    );
    const municipioRequests = departamentosUnicos.map((id_departamento) =>
      this.materialService.getMunicipiosByDepartamento(id_departamento).toPromise()
    );
    Promise.all(municipioRequests)
      .then((municipiosPorDepartamento) => {
        this.municipios = municipiosPorDepartamento.flat();
        this.materiales = this.materiales.map((material) => {
          const dep = this.departamentos.find(
            (d) => d.id_departamento === material.id_departamento
          );
          return {
            ...material,
            tipo_de_material: this.tiposDeMaterial.find(
              (tipo) => tipo.id_tipo_de_material === material.id_tipo_de_material
            )?.tipo_de_material,
            nombre_departamento: dep?.nombre_departamento,
          };
        });
        if (!this.departamentoSeleccionado) {
          this.departamentoSeleccionado = '';
        }
        this.filtrarPorDepartamento();
        console.log('📦 Materiales cargados:', this.materiales);
      })
      .catch((error) => {
        console.error('❌ Error al cargar municipios:', error);
      });
  });
}

  departamentoSeleccionado: string = '';
  cantidadCampoActual: string = '';

  filtrarPorDepartamento(): void {
    if (this.departamentoSeleccionado === '') {
      this.filteredMateriales = this.materiales.map(material => ({
        ...material,
        stock: material.stock || 0
      }));
      this.stockColumnName = 'STOCK - ALMACÉN NACIONAL';
    } else {
      const departamento = this.departamentos.find(dep => dep.id_departamento == this.departamentoSeleccionado);
      const nombre = departamento?.nombre_departamento.trim().toLowerCase().replace(/\s+/g, '');
      const cantidadField = this.cantidadFieldMap[nombre || ''];
      if (!cantidadField) {
        this.filteredMateriales = [];
        this.stockColumnName = 'STOCK';
        return;
      }
      this.stockColumnName = `STOCK - ${departamento?.nombre_departamento.toUpperCase()}`;
      this.filteredMateriales = this.materiales
        .filter(material => material[cantidadField] && material[cantidadField] > 0)
        .map(material => ({
          ...material,
          stock: material[cantidadField]
        }));
    }
    this.totalPages = Math.ceil(this.filteredMateriales.length / this.limit);
    this.offset = 0;
  }



  loadMunicipiosByDepartamento(departamentoId: string): void {
    this.materialService.getMunicipiosByDepartamento(+departamentoId).subscribe((data) => {
      this.municipios = data;
    });
  }

  saveMaterial(): void {
    let materialData = this.materialForm.value;
    materialData = Object.fromEntries(
      Object.entries(materialData).filter(([key, value]) => !(key === 'id_departamento') || value)
    );
    console.log('Datos a enviar para crear/actualizar material:', materialData);
    if (this.editingMaterialId) {
      this.materialService.updateMaterial(this.editingMaterialId, materialData).subscribe(
        (response) => {
          Swal.fire('Éxito', 'Material actualizado con éxito.', 'success');
          this.resetForm();
          this.loadMaterials();
        },
        (error) => {
          Swal.fire('Error', 'No se pudo actualizar el material.', 'error');
        }
      );
    } else {
      this.materialService.createMaterial(materialData).subscribe(
        (response) => {
          Swal.fire('Éxito', 'Material creado con éxito.', 'success');
          this.resetForm();
          this.loadMaterials();
        },
        (error) => {
          Swal.fire('Error', 'No se pudo crear el material.', 'error');
        }
      );
    }
  }

  editMaterial(material: any): void {
    this.editingMaterialId = material.id_material;
    this.materialForm.patchValue({
      id_tipo_de_material: material.id_tipo_de_material,
      id_departamento: material.id_departamento,
      codigo_de_material: material.codigo_de_material,
      nombre_de_material: material.nombre_de_material,
      detalle_de_material: material.detalle_de_material,
    });
  }

  deleteMaterial(id: number): void {
    Swal.fire({
      title: '¿Estás seguro?',
      text: 'Esta acción eliminará el material de manera permanente.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'No, cancelar',
      buttonsStyling: false,
      customClass: {
        confirmButton: 'swal2-confirm',
        cancelButton: 'swal2-cancel',
      },
    }).then((result) => {
      if (result.isConfirmed) {
        this.materialService.deleteMaterial(id).subscribe(
          (response) => {
            console.log('Material eliminado con éxito:', response);
            this.loadMaterials();
            Swal.fire('¡Eliminado!', 'El material ha sido eliminado con éxito.', 'success');
          },
          (error) => {
            console.error('Error al eliminar el material:', error);
            Swal.fire('Error', 'Ocurrió un error al eliminar el material.', 'error');
          }
        );
      }
    });

    const styleConfirm = document.createElement('style');
    styleConfirm.innerHTML = `
      .swal2-confirm, .swal2-cancel {
        font-size: 16px !important; /* Tamaño del texto */
        font-weight: bold !important; /* Negrita en el texto */
        padding: 10px 20px !important; /* Ajustar el tamaño del botón */
        border-radius: 8px !important; /* Bordes redondeados */
        margin: 0 10px !important; /* Espacio entre los botones */
        cursor: pointer !important; /* Cursor en forma de mano */
      }
      .swal2-confirm {
        background-color: #5F8665 !important;
        color: white !important;
      }
      .swal2-confirm:hover {
        background-color: #4e6b53 !important;
      }
      .swal2-cancel {
        background-color: #D64C4C !important;
        color: white !important;
      }
      .swal2-cancel:hover {
        background-color: #b84040 !important;
      }
    `;
    document.head.appendChild(styleConfirm);
  }


  resetForm(): void {
    this.materialForm.reset();
    this.editingMaterialId = null;
    this.municipios = [];
    this.materialForm.patchValue({
      id_departamento: '',
    });
  }

  filteredMaterials = [...this.materiales];
  searchQuery = '';

  filterMaterials() {
    const query = this.searchQuery.toLowerCase();
    this.filteredMaterials = this.materiales.filter(material =>
      material.nombre_de_material.toLowerCase().includes(query) ||
      material.id_tipo_de_material.toLowerCase().includes(query) ||
      material.codigo_de_material.toLowerCase().includes(query)
    );
  }

  resetSearch() {
    this.searchQuery = '';
    this.filteredMaterials = [...this.materiales];
  }


}
