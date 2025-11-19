import { Component, OnInit } from '@angular/core';
import { TipoMaterialService } from '../../../app/services/tipo-material.service';
import { TipoMaterial } from '../../models/tipo-material-model';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-tipo-material',
  templateUrl: './tipo-material.component.html',
  styleUrls: ['./tipo-material.component.css']
})
export class TipoMaterialComponent implements OnInit {
  tiposMaterial: TipoMaterial[] = [];
  newTipoMaterial: TipoMaterial = {
    id_tipo_de_material: 0,
    tipo_de_material: '',
    detalle_tipo: '',
    id_estado: ''
  };
  isEditing = false;

  constructor(private tipoMaterialService: TipoMaterialService) {}

  ngOnInit(): void {
    this.loadTiposMaterial();
  }

  // Cargar todos los tipos de material
// Asume que `tiposMaterial` es el array donde obtienes los datos
searchQuery: string = ''; // Query de búsqueda
filteredTiposMaterial: TipoMaterial[] = []; // Lista filtrada

// Filtrar tipos de material según la búsqueda
filterTiposMaterial(): void {
  if (this.searchQuery.trim() === '') {
    this.filteredTiposMaterial = [...this.tiposMaterial]; // Si está vacío, muestra todos
  } else {
    const query = this.searchQuery.toLowerCase();
    this.filteredTiposMaterial = this.tiposMaterial.filter(
      (tipo) =>
        tipo.tipo_de_material.toLowerCase().includes(query) ||
        tipo.detalle_tipo.toLowerCase().includes(query)
    );
  }
}

// Modificar el método `loadTiposMaterial` para que inicialice la lista filtrada
loadTiposMaterial() {
  this.tipoMaterialService.getAllTiposMaterial().subscribe(
    (response) => {
      this.tiposMaterial = response.map((tipo: any) => ({
        ...tipo,
        id_estado: tipo.id_estado === 1 ? 'Activo' : 'Inactivo'
      }));
      this.filteredTiposMaterial = [...this.tiposMaterial]; // Inicializar lista filtrada
    },
    (error) => {
      console.error('Error al cargar los tipos de material:', error);
    }
  );
}


  // Editar un tipo de material
  editTipoMaterial(tipo: TipoMaterial) {
    // Verifica el contenido de 'tipo'
    console.log('Tipo de material seleccionado para editar:', tipo);

    // Asignar directamente los valores de tipo a newTipoMaterial
    this.newTipoMaterial.id_tipo_de_material = tipo.id_tipo_de_material;
    this.newTipoMaterial.tipo_de_material = tipo.tipo_de_material;
    this.newTipoMaterial.detalle_tipo = tipo.detalle_tipo;

    this.isEditing = true;  // Cambiar el estado a edición
  }

  // Agregar o actualizar tipo de material
  addOrUpdateTipoMaterial() {
    // Validar que los campos no estén vacíos
    if (!this.newTipoMaterial.tipo_de_material.trim() ||
        !this.newTipoMaterial.detalle_tipo.trim() ) {
      Swal.fire('¡Error!', 'Por favor, completa todos los campos antes de guardar.', 'error');
      return;
    }

    if (this.isEditing) {
      // Asegúrate de que `id_tipo_de_material` esté presente y no sea 0
      if (!this.newTipoMaterial.id_tipo_de_material || this.newTipoMaterial.id_tipo_de_material === 0) {
        Swal.fire('¡Error!', 'ID de tipo de material inválido', 'error');
        return;
      }

      this.tipoMaterialService.updateTipoMaterial(this.newTipoMaterial.id_tipo_de_material, this.newTipoMaterial).subscribe(
        (response) => {
          Swal.fire('¡Éxito!', 'Tipo de material actualizado correctamente', 'success');
          this.loadTiposMaterial(); // Recarga los tipos de material
          this.resetForm(); // Resetea el formulario
        },
        (error) => {
          console.error('Error al actualizar tipo de material:', error);
          Swal.fire('¡Error!', 'Ocurrió un error al actualizar el tipo de material', 'error');
        }
      );
    } else {
      this.tipoMaterialService.createTipoMaterial(this.newTipoMaterial).subscribe(
        (response) => {
          Swal.fire('¡Éxito!', 'Tipo de material creado correctamente', 'success');
          this.loadTiposMaterial(); // Recarga los tipos de material
          this.resetForm(); // Resetea el formulario
        },
        (error) => {
          console.error('Error al crear tipo de material:', error);
          Swal.fire('¡Error!', 'Ocurrió un error al crear el tipo de material', 'error');
        }
      );
    }
  }

  // Eliminar un tipo de material
  deleteTipoMaterial(id: number | undefined): void {
    if (!id) return;

    Swal.fire({
      title: '¿Estás seguro?',
      text: '¡No podrás revertir esto!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Sí, eliminarlo!'
    }).then((result) => {
      if (result.isConfirmed) {
        this.tipoMaterialService.deleteTipoMaterial(id).subscribe(
          () => {
            Swal.fire('Eliminado!', 'El tipo de material ha sido eliminado.', 'success');
            this.loadTiposMaterial();
          },
          (error) => {
            console.error('Error eliminando tipo de material:', error);
            Swal.fire('¡Error!', 'No se pudo eliminar el tipo de material', 'error');
          }
        );
      }
    });
  }

  // Resetear el formulario
  resetForm(): void {
    this.newTipoMaterial = {
      id_tipo_de_material: 0,
      tipo_de_material: '',
      detalle_tipo: '',
      id_estado:''
    };
    this.isEditing = false;
  }

  applyFocusStyle(event: FocusEvent): void {
    const inputElement = event.target as HTMLInputElement;
    inputElement.style.boxShadow = '0 6px 12px rgba(92, 130, 97, 0.4)';
    inputElement.style.borderColor = '#47874a';
  }

  removeFocusStyle(event: FocusEvent): void {
    const inputElement = event.target as HTMLInputElement;
    inputElement.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
    inputElement.style.borderColor = '#5c8261';
  }


  applyHoverEffect(event: MouseEvent): void {
    const target = event.currentTarget as HTMLElement;
    target.style.transform = 'scale(1.05)';
    target.style.boxShadow = '0 8px 12px rgba(0, 0, 0, 0.2)';
  }

  removeHoverEffect(event: MouseEvent): void {
    const target = event.currentTarget as HTMLElement;
    target.style.transform = 'scale(1)';
    target.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
  }


}
