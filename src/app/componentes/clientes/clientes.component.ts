import { Component, OnInit } from '@angular/core';
import { ClienteService } from '../../services/clientes.service'; // Asegúrate de que este servicio esté correctamente importado
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-clientes',
  templateUrl: './clientes.component.html',
  styleUrls: ['./clientes.component.css']
})
export class ClientesComponent implements OnInit {
  clientes: any[] = [];
  clienteForm: FormGroup;
  editingClienteId: number | null = null; // Almacena el ID del cliente que se está editando

  constructor(
    private clienteService: ClienteService,
    private fb: FormBuilder
  ) {
    this.clienteForm = this.fb.group({
      nombres: ['', Validators.required],
      apellido_paterno: ['', Validators.required],
      apellido_materno: [''],
      nro_de_documento: ['', Validators.required],
      correo: ['', [Validators.required, Validators.email]],
      telefono: ['']
    });
  }

  ngOnInit(): void {
    this.loadClientes();
  }

  loadClientes(): void {
    this.clienteService.getAllUsers().subscribe(
      data => {
        this.clientes = data;
      },
      error => {
        console.error('Error al cargar clientes', error);
      }
    );
  }

  // Método para llenar el formulario con los datos del cliente seleccionado
  editCliente(cliente: any): void {
    this.editingClienteId = cliente.id_cliente; // Guarda el ID del cliente en edición

    // Extraer nombres y apellidos del nombre completo
    const nombresArray = cliente.nombre_completo.split(' ');
    const nombres = nombresArray.slice(0, -2).join(' '); // Obtener todos los nombres, excepto los dos últimos
    const apellidoPaterno = nombresArray[nombresArray.length - 2]; // Penúltimo elemento como apellido paterno
    const apellidoMaterno = nombresArray[nombresArray.length - 1]; // Último elemento como apellido materno

    this.clienteForm.patchValue({
      nombres: nombres,
      apellido_paterno: apellidoPaterno,
      apellido_materno: apellidoMaterno,
      nro_de_documento: cliente.nro_de_documento,
      correo: cliente.correo,
      telefono: cliente.telefono
    });
  }


  // Método para guardar el cliente (crear o actualizar)
  saveCliente(): void {
    if (this.clienteForm.valid) {
      const clienteData = this.clienteForm.value;

      if (this.editingClienteId) {
        // Actualizar cliente
        this.clienteService.updateCliente(this.editingClienteId, clienteData).subscribe(
          () => {
            this.loadClientes();
            this.resetForm();
          },
          error => {
            console.error('Error al actualizar el cliente', error);
          }
        );
      } else {
        // Crear nuevo cliente
        this.clienteService.createCliente(clienteData).subscribe(
          () => {
            this.loadClientes();
            this.resetForm();
          },
          error => {
            console.error('Error al crear el cliente', error);
          }
        );
      }
    } else {
      console.log('El formulario no es válido');
    }
  }

  // Método para restablecer el formulario
  resetForm(): void {
    this.editingClienteId = null; // Restablecer el ID en edición
    this.clienteForm.reset(); // Limpiar el formulario
  }

  // Método para eliminar un cliente
  deleteCliente(id: number): void {
    if (confirm('¿Estás seguro de que deseas eliminar este cliente?')) {
      this.clienteService.deleteCliente(id).subscribe(
        () => {
          this.loadClientes();
        },
        error => {
          console.error('Error al eliminar el cliente', error);
        }
      );
    }
  }
}
