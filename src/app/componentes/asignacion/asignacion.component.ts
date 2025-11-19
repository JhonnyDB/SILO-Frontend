import { Component, OnInit } from '@angular/core';
import { MaterialService } from '../../services/material.service';
import { ClienteService } from '../../services/clientes.service';
import { TipoMaterialService } from '../../services/tipo-material.service';
import { Material } from '../../models/material.model';
import { Usuario } from '../../models/cliente.model';
import { TipoMaterial } from '../../models/tipo-material-model';
import { AsignacionService } from '../../services/asignacion.service';
import { CrearAsignacionRequest } from '../../models/asignacion.model';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-asignacion',
  templateUrl: './asignacion.component.html',
  styleUrls: ['./asignacion.component.css']
})

export class AsignacionComponent  implements OnInit  {

    tipoSeleccionado: TipoMaterial | null = null;
    selectedTipoIndex: number | null = null;
    asignaciones: any[] = [];
    nuevaAsignacion = { id_material: null, cantidad: null };
    nuevaEntrada = { id_material: '' };
    selectedMaterialIndex: number | null = null;
    selectedUserId: number | null = null;
    inicioCarruselUsuarios: number = 0;
    inicioCarrusel: number = 0;
    listaUsuariossinLogistica: Usuario[] = [];
    listaMateriales: Material[] = [];
    listaTiposMaterial: TipoMaterial[] = [];
    materialesFiltrados: Material[] = [];

    constructor(
      private usuarioService: ClienteService,
      private asignacionService: AsignacionService,
      private materialService: MaterialService,
      private tipoMaterialService: TipoMaterialService,
    ) {}

    filtroTablet: string = '';
    filtrogpsCartografia: string = '';


ngOnInit(): void {
  this.cargarUsuarios();
  this.loadTiposDeMaterial();
  this.cargarMateriales();
  this.mostrarUsuarioDesdeToken();

}

  getRoleName(): string | null {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    return user?.roleName || null;
  }


    esUsuarioSeleccionado(usuario: Usuario): boolean {
      if (this.selectedUserId === null) return false;
      const usuarioSeleccionado = this.listaUsuariossinLogistica[this.selectedUserId];
      return usuarioSeleccionado && usuarioSeleccionado.id_usuario === usuario.id_usuario;
    }

  asignarUsuarioPorId(id: number) {
    const usuariosFiltrados = this.getUsuariosFiltrados();
    const usuarioSeleccionado = usuariosFiltrados.find(u => u.id_usuario === id);
    if (usuarioSeleccionado) {
      console.log('✅ Usuario encontrado en filtrados:', usuarioSeleccionado);
      const index = this.listaUsuariossinLogistica.findIndex(
        u => u.id_usuario === usuarioSeleccionado.id_usuario
      );
      if (index !== -1) {
        this.selectedUserId = usuarioSeleccionado.id_usuario;
        console.log('Index en lista original:', index);
        console.log('🙋 Usuario seleccionado:', usuarioSeleccionado.nombre_completo);
      } else {
        console.warn('⚠️ Usuario no encontrado en la lista original');
      }
    } else {
      console.warn('⚠️ No existe un usuario con ese ID en los filtrados');
    }
  }


    cargarUsuarios() {
      this.usuarioService.getAllUsers().subscribe(
        (data: Usuario[]) => {
          this.listaUsuariossinLogistica = data;
        },
        (error) => {
          console.error('Error al obtener usuarios', error);
        }
      );
    }

  loadTiposDeMaterial(): void {
    this.tipoMaterialService.getAllTiposMaterial().subscribe((data: TipoMaterial[]) => {
      this.listaTiposMaterial = data;
    });
  }

  cargarMateriales(): void {
    this.materialService.getMaterialsByUsuario().subscribe(
      (data) => {
        this.listaMateriales = data.map((material) => ({
          ...material,
          cantidad: material.cantidad || 1,
        }));
        this.materialesFiltrados = this.listaMateriales.filter((m) =>
          [2, 21, 6, 7, 23].includes(Number(m.id_tipo_de_material))
        );
        console.log(
          'Materiales filtrados (2: indumentaria, 6: capacitación, 21: tabletas, 7: difusión y comunicación), 23: gps cartografia):',
          this.materialesFiltrados
        );
      },
      (error) => {
        console.error('❌ Error al obtener materiales del usuario:', error);
      }
    );
  }

    filtroUsuario: string = '';
    private _filtroUsuario: string = ''

  get filtroUsuarioValue(): string {
      return this._filtroUsuario;
    }
    set filtroUsuarioValue(value: string) {
      this._filtroUsuario = value;
  }

getUsuariosFiltrados(): any[] {
  // proteger filtro
  const filtro = this.filtroUsuario?.trim().toLowerCase() ?? '';

  if (!filtro) {
    return this.listaUsuariossinLogistica;
  }

  // proteger campos que pueden venir nulos
  return this.listaUsuariossinLogistica.filter(usuario =>
    (usuario.nombre_completo ?? '').toLowerCase().includes(filtro) ||
    (usuario.ci ?? '').toLowerCase().includes(filtro)
  );
}


getMaterialesPorTipo(id_tipo_material: number, filtro: string = ''): Material[] {
  if (!this.materialesFiltrados.length) {
    return [];
  }
  let resultado = this.materialesFiltrados.filter(m => m.id_tipo_de_material === id_tipo_material);
  const tipoMaterial = this.listaTiposMaterial.find(t => t.id_tipo_de_material === id_tipo_material);
  const tipoNombre = tipoMaterial?.tipo_de_material.toLowerCase().trim();
  const esTablet = tipoNombre === 'tabletas';
  const esGpsCartografia = tipoNombre === 'gps cartografia';
  if (filtro.trim()) {
    return resultado.filter(m =>
      esTablet || esGpsCartografia
        ? (
            m.codigo_de_material?.toLowerCase().includes(filtro.toLowerCase()) ||
            m.nombre_de_material.toLowerCase().includes(filtro.toLowerCase())
          )
        : m.nombre_de_material.toLowerCase().includes(filtro.toLowerCase())
    );
  }
  if (esTablet || esGpsCartografia) {
    return resultado.slice(0, 15);
  }
  return resultado;
}


getTotalTablets(filtro: string = ''): number {
  const tipos = this.listaTiposMaterial.filter(
    t => ['tabletas'].includes(t.tipo_de_material.toLowerCase().trim())
  );
  if (!tipos.length) return 0;
  let resultado: Material[] = [];
  tipos.forEach(tipo => {
    const materialesTipo = this.materialesFiltrados.filter(
      m => m.id_tipo_de_material === tipo.id_tipo_de_material
    );
    if (filtro.trim()) {
      resultado = resultado.concat(
        materialesTipo.filter(
          m =>
            m.nombre_de_material.toLowerCase().includes(filtro.toLowerCase()) ||
            m.codigo_de_material?.toLowerCase().includes(filtro.toLowerCase())
        )
      );
    } else {
      resultado = resultado.concat(materialesTipo);
    }
  });
  return resultado.length;
}

getTotalGpsCartografia(filtro: string = ''): number {
  const tipos = this.listaTiposMaterial.filter(
    t => ['gps cartografia'].includes(t.tipo_de_material.toLowerCase().trim())
  );
  if (!tipos.length) return 0;
  let resultado: Material[] = [];
  tipos.forEach(tipo => {
    const materialesTipo = this.materialesFiltrados.filter(
      m => m.id_tipo_de_material === tipo.id_tipo_de_material
    );
    if (filtro.trim()) {
      resultado = resultado.concat(
        materialesTipo.filter(
          m =>
            m.nombre_de_material.toLowerCase().includes(filtro.toLowerCase()) ||
            m.codigo_de_material?.toLowerCase().includes(filtro.toLowerCase())
        )
      );
    } else {
      resultado = resultado.concat(materialesTipo);
    }
  });
  return resultado.length;
}

  asignarTipoMaterial(index: number) {
    this.selectedTipoIndex = index;
    this.tipoSeleccionado = this.listaTiposMaterial[index];
    if (this.tipoSeleccionado) {
      const idTipoDeMaterial = this.tipoSeleccionado.id_tipo_de_material;
      this.materialService.getMaterialsByTiposDeMaterial([idTipoDeMaterial]).subscribe(
        (data: Material[]) => {
          this.materialesFiltrados = data;
          console.log('Materiales filtrados:', this.materialesFiltrados);
        },
        (error) => {
          console.error('Error al obtener materiales filtrados:', error);
          this.materialesFiltrados = [];
        }
      );
    }
  }

  asignarUsuario(index: number) {
    const usuariosFiltrados = this.getUsuariosFiltrados();
    const usuarioSeleccionado = usuariosFiltrados[index];
    if (usuarioSeleccionado) {
      this.selectedUserId = this.listaUsuariossinLogistica.findIndex(u => u.id_usuario === usuarioSeleccionado.id_usuario);
      console.log('ID del usuario seleccionado:', usuarioSeleccionado.id_usuario);
    }
  }

  cancelarUsuario() {
    this.selectedUserId = null;
  }

  cancelarTipoMaterial() {
    this.selectedTipoIndex = null;
    this.tipoSeleccionado = null;
    this.materialesFiltrados = [];
  }
  get deshabilitarNavegacionU() {
    return this.selectedUserId !== null;
  }
  get deshabilitarNavegacionM() {
    return this.selectedMaterialIndex !== null;
  }


  setFiltroUsuario(value: string) {
    this.filtroUsuario = value;
    this.inicioCarruselUsuarios = 0;
  }

  siguienteUsuario() {
    if (!this.deshabilitarNavegacionU && this.inicioCarruselUsuarios + 7 < this.getUsuariosFiltrados().length) {
      this.inicioCarruselUsuarios++;
    }
  }

  anteriorUsuario() {
    if (!this.deshabilitarNavegacionU && this.inicioCarruselUsuarios > 0) {
      this.inicioCarruselUsuarios--;
    }
  }

  habilitarSeleccion() {
    this.tipoSeleccionado = null;
    this.selectedMaterialIndex = null;
  }

  seleccionarTipo(index: number) {
    this.tipoSeleccionado = this.listaTiposMaterial[index];
    this.cargarMateriales();
    this.nuevaEntrada.id_material = '';
  }

  getMaxQuantity(tipoDeMaterial: string | undefined): number | null {
    if (!tipoDeMaterial) return null;
    const tipo = tipoDeMaterial.toLowerCase();
    if (tipo === 'tabletas') {
      return 1;
    } else {
      return null;
    }
  }

  onQuantityChange(material: any, tipoDeMaterial: string): void {
    const maxTipo = this.getMaxQuantity(tipoDeMaterial);
    const roleName = this.getRoleName();
    const maxDisponible = roleName === 'Logistico Nacional'
      ? (material.cantidad_almacen || 0)
      : (material.cantidad_departamento_del_usuario || 0);
    let maxPermitido = maxTipo !== null ? Math.min(maxTipo, maxDisponible) : maxDisponible;
    if (material.cantidad > maxPermitido) {
      material.cantidad = maxPermitido;
      Swal.fire({
        icon: 'warning',
        title: 'Cantidad excedida',
        text: `Solo puedes asignar hasta ${maxPermitido} unidades para este material.`,
      });
    }
    if (material.cantidad < 1) {
      material.cantidad = 1;
    }
}

  listaAsignaciones: any[] = [];
  filtroMaterial: string = '';

  getNombreTipoMaterial(idTipo: number): string {
    const tipos: { [key: number]: string } = {
      2: 'OPERATIVO DE CAMPO',
      21: 'TABLETAS',
      7: 'DIFUSION Y COMUNICACION',
      6: 'CAPACITACION',
      23: 'GPS CARTOGRAFIA'
    };
    return tipos[idTipo] || 'desconocido';
  }

agregarAsignacion(material: any): void {
  if (!this.selectedUserId) {
    Swal.fire({
      icon: 'warning',
      title: 'Seleccione un usuario',
      text: 'Debe seleccionar un usuario antes de agregar una asignación.',
    });
    return;
  }

  // ✅ Buscar al usuario real en listaUsuariossinLogistica
  const usuarioSeleccionado = this.listaUsuariossinLogistica.find(
    u => u.id_usuario === this.selectedUserId
  );

  if (!usuarioSeleccionado) {
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: 'El usuario seleccionado no existe en la lista.',
    });
    return;
  }

  const tipoMaterialNombre = this.getNombreTipoMaterial(material.id_tipo_de_material);

  if (tipoMaterialNombre === 'desconocido') {
    console.error("Error: Tipo de material desconocido.", material);
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: 'El tipo de material no está registrado correctamente.',
    });
    return;
  }

  const maxCantidadTipo = this.getMaxQuantity(tipoMaterialNombre);
  const roleName = this.getRoleName();
  const disponible = roleName === 'Logistico Nacional'
    ? (material.cantidad_almacen || 0)
    : (material.cantidad_departamento_del_usuario || 0);

  const existente = this.listaAsignaciones.find(item => item.id_material === material.id_material);
  const cantidadActual = existente ? existente.cantidad_asignada : 0;
  const nuevaCantidad = cantidadActual + material.cantidad;

  if (maxCantidadTipo !== null && nuevaCantidad > maxCantidadTipo) {
    Swal.fire({
      icon: 'error',
      title: 'Límite excedido',
      text: `No puedes agregar más de ${maxCantidadTipo} unidades de ${tipoMaterialNombre}.`,
    });
    return;
  }

  if (material.cantidad > disponible) {
    Swal.fire({
      icon: 'error',
      title: 'Cantidad insuficiente',
      text: `Solo hay disponibles ${disponible} unidades de este material.`,
    });
    return;
  }

  if (material && material.cantidad > 0) {
    if (existente) {
      existente.cantidad_asignada += material.cantidad;
    } else {
      this.listaAsignaciones.push({
        id_usuario: usuarioSeleccionado.id_usuario, // ✅ usa el usuario obtenido
        id_tipo_de_material: material.id_tipo_de_material,
        id_material: material.id_material,
        nombre_de_material: material.nombre_de_material,
        cantidad_asignada: material.cantidad
      });
    }

    if (roleName === 'Logistico Nacional') {
      material.cantidad_almacen -= material.cantidad;
    } else {
      material.cantidad_departamento_del_usuario -= material.cantidad;
    }

    material.cantidad = 1;
    console.log("✅ Material agregado correctamente:", this.listaAsignaciones);
  }
}


  getCantidadTotalAsignada(tipoDeMaterial: string): number {
    return this.listaAsignaciones
      .filter(item => item.nombre_de_material.toLowerCase() === tipoDeMaterial.toLowerCase())
      .reduce((total, item) => total + item.cantidad_asignada, 0);
  }

completarAsignacion() {
  if (this.selectedUserId === null || this.listaAsignaciones.length === 0) {
    Swal.fire({
      icon: 'warning',
      title: 'Faltan datos',
      text: 'Debe seleccionar un usuario y agregar materiales para completar la asignación.',
    });
    return;
  }

  if (this.selectedUserId !== null && this.selectedUserId !== undefined) {
    const responsableAsignacion = this.getUserId();
    if (responsableAsignacion === null) {
      Swal.fire({
        icon: 'warning',
        title: 'Usuario no autenticado',
        text: 'No se pudo obtener el usuario responsable de la asignación desde el token.',
      });
      return;
    }

    // ✅ Buscar el usuario en la lista usando el ID
    const usuarioSeleccionado = this.listaUsuariossinLogistica.find(
      u => u.id_usuario === this.selectedUserId
    );

    if (!usuarioSeleccionado) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'El usuario seleccionado no existe en la lista.',
      });
      return;
    }

    const asignacionRequest: CrearAsignacionRequest = {
      id_usuario: usuarioSeleccionado.id_usuario!,
      asignaciones: this.listaAsignaciones.map(item => ({
        id_tipo_de_material: item.id_tipo_de_material,
        id_material: item.id_material,
        cantidad_asignada: item.cantidad_asignada
      })),
      id_responsable_asignacion: responsableAsignacion
    };

    this.asignacionService.crearAsignacion(asignacionRequest).subscribe(
      response => {
        Swal.fire({
          icon: 'success',
          title: 'Asignación completada',
          text: 'La asignación de materiales se completó exitosamente.',
        });
        this.listaAsignaciones = [];
        this.selectedUserId = null;
        this.asignacionService.emitirLimpiarFechas();
      },
      error => {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Hubo un problema al completar la asignación. Intente nuevamente.',
        });
      }
    );
  } else {
    Swal.fire({
      icon: 'warning',
      title: 'Usuario no seleccionado',
      text: 'Debe seleccionar un usuario antes de completar la asignación.',
    });
  }
}


  getUserId(): number | null {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    console.log('ID del usuario:', user?.id_usuario);
    return user?.id_usuario || null;
  }


  eliminarAsignacion(index: number): void {
    this.listaAsignaciones = this.listaAsignaciones.filter((_, i) => i !== index);
  }


  mostrarUsuarioDesdeToken(): void {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (user && user.id_usuario) {
      console.log('✅ Usuario logueado desde token/localStorage:');
      console.log('Nombre completo:', `${user.nombres} ${user.ap_paterno} ${user.ap_materno}`);
      console.log('Id_Rol:', user.roleId);
    } else {
      console.warn('⚠️ No se encontró un usuario válido en localStorage.');
    }
  }

}
