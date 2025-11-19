import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { trigger, state, style, transition, animate } from '@angular/animations';
import { ChoferVehiculoService } from '../../services/chofer-vehiculo.service';
import { ChoferVehiculo } from '../../models/chofer_vehiculo.model'
import Swal from 'sweetalert2';

@Component({
  selector: 'app-modulo-chofer-vehiculo',
  templateUrl: './modulo-chofer-vehiculo.component.html',
  styleUrls: ['./modulo-chofer-vehiculo.component.css'],
    animations: [
    trigger('fadeInOut', [
      state('visible', style({ opacity: 1, transform: 'scale(1)' })),
      state('oculto', style({ opacity: 0, transform: 'scale(0.95)' })),
      transition('visible <=> oculto', animate('400ms ease-in-out'))
    ])
  ]
})

export class ModuloChoferVehiculoComponent {
  mostrarChofer: boolean = true;
  vehiculo_chofer_Form: FormGroup;
  mostrarDialog = false;

  title = 'Choferes y Vehiculos';
  displayedText = '';
  typing = false;
  display: boolean = false;
  dtOptions: any = {};


coloresDisponibles = [
  { nombre: 'plateado', hex: '#C0C0C0', imagen: 'assets/vehiculos/plata-metalico.png' },
  { nombre: 'negro', hex: '#000000', imagen: 'assets/vehiculos/negro-mica.png' },
  { nombre: 'blanco', hex: '#ffffff', imagen: 'assets/vehiculos/super-blanco.png' }
];


  seleccionarColor(color: string): void {
    this.vehiculo_chofer_Form.get('colorVehiculo')?.setValue(color);
  }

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
  }

  constructor(private fb: FormBuilder, private choferVehiculoService: ChoferVehiculoService) {
    this.vehiculo_chofer_Form = this.fb.group({
      nombre: [''],
      paterno: [''],
      materno: [''],
      celular: [''],
      placa: [''],
      chasis: [''],
      marca: [''],
      modelo: ['HILUX'],          // Valor por defecto
      color: [''],
      tipo: ['Camioneta'],        // Valor por defecto
      fechaProximo: [''],
      fechaUltimo: [''],
      colorVehiculo: ['']
    });
  }

siguientePaso() {
  this.mostrarChofer = !this.mostrarChofer;
}

get imagenVehiculoSeleccionado(): string {
  const color = this.vehiculo_chofer_Form.get('colorVehiculo')?.value;
  const encontrado = this.coloresDisponibles.find(c => c.nombre === color);
  return encontrado ? encontrado.imagen : 'assets/vehiculos/Fino.png'; // Imagen por defecto
}

soloNumeros(event: any) {
  const input = event.target as HTMLInputElement;
  input.value = input.value.replace(/[^0-9]/g, '');
  this.vehiculo_chofer_Form.get('celular')?.setValue(input.value);
}

completarRegistro() {
  const form = this.vehiculo_chofer_Form;

  // Validación manual por campo
  const campos = [
    //{ control: 'nombre', nombre: 'Nombre del chofer' },
    //{ control: 'paterno', nombre: 'Apellido paterno' },
    //{ control: 'materno', nombre: 'Apellido materno' },
    //{ control: 'celular', nombre: 'Celular del chofer' },
    //{ control: 'placa', nombre: 'Número de placa' },
    //{ control: 'chasis', nombre: 'Número de chasis' },
    //{ control: 'marca', nombre: 'Marca del vehículo' },
    //{ control: 'modelo', nombre: 'Modelo del vehículo' },
    //{ control: 'colorVehiculo', nombre: 'Color del vehículo' },
    { control: 'tipo', nombre: 'Tipo de vehículo' }
  ];

  for (const campo of campos) {
    const valor = form.get(campo.control)?.value;
    if (!valor || valor.trim() === '') {
      Swal.fire({
        icon: 'warning',
        title: 'Campo requerido',
        text: `Por favor completa el campo: ${campo.nombre}`,
        didOpen: () => {
          const swal = document.querySelector('.swal2-container') as HTMLElement;
          if (swal) swal.style.zIndex = '99000';
        }
      });
      return;
    }
  }

  // Confirmación antes de registrar
  Swal.fire({
    title: '¿Estás seguro?',
    text: '¿Deseas registrar los datos del chofer y del vehículo?',
    icon: 'question',
    showCancelButton: true,
    confirmButtonText: 'Sí, registrar',
    cancelButtonText: 'Cancelar',
    didOpen: () => {
      const swal = document.querySelector('.swal2-container') as HTMLElement;
      if (swal) swal.style.zIndex = '99000';
    }
  }).then((result) => {
    if (result.isConfirmed) {
      const data: ChoferVehiculo = {
        nombre_chofer: form.get('nombre')?.value,
        apellido_paterno: form.get('paterno')?.value,
        apellido_materno: form.get('materno')?.value,
        celular_chofer: form.get('celular')?.value,
        numero_placa: form.get('placa')?.value,
        numero_chasis: form.get('chasis')?.value,
        marca_vehiculo: form.get('marca')?.value,
        modelo_vehiculo: form.get('modelo')?.value,
        color_vehiculo: form.get('colorVehiculo')?.value,
        tipo_vehiculo: form.get('tipo')?.value,
        fecha_ultimo_mantenimiento: form.get('fechaUltimo')?.value,
        fecha_proximo_mantenimiento: form.get('fechaProximo')?.value
      };

      this.choferVehiculoService.registrarChoferVehiculo(data).subscribe({
        next: (response) => {
          console.log('Registro exitoso:', response);
          Swal.fire({
            icon: 'success',
            title: 'Registro completado',
            text: 'Chofer y vehículo registrados correctamente.',
            didOpen: () => {
              const swal = document.querySelector('.swal2-container') as HTMLElement;
              if (swal) swal.style.zIndex = '99000';
            }
          });
          form.reset();
          this.mostrarChofer = true;
          this.display = false;
        },
        error: (error) => {
          console.error('Error al registrar:', error);
          Swal.fire({
            icon: 'error',
            title: 'Error al registrar',
            text: error.error?.error || 'Ocurrió un error inesperado.',
            didOpen: () => {
              const swal = document.querySelector('.swal2-container') as HTMLElement;
              if (swal) swal.style.zIndex = '99000';
            }
          });
        }
      });
    }
  });
}

limpiarFormulario() {
  const color = this.vehiculo_chofer_Form.get('colorVehiculo')?.value;
  const tipo = this.vehiculo_chofer_Form.get('tipo')?.value;

  this.vehiculo_chofer_Form.reset();

  // Restaurar color y tipo
  this.vehiculo_chofer_Form.get('colorVehiculo')?.setValue(color);
  this.vehiculo_chofer_Form.get('tipo')?.setValue(tipo);

}


}
