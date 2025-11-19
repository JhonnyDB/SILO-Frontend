import { Component, OnInit } from '@angular/core';
import { DespachoService, Departamento} from '../../services/despachos.service';
import Swal from 'sweetalert2';
import { ChangeDetectorRef } from '@angular/core';

interface MaterialSeleccionado {
  id_material: number;
  nombre_de_material: string;
  cantidad: number;
  id_tipo_de_material: number;
}

interface Material {
  codigo?: string;
  nombre?: string;
}

interface Item {
  tipo: string;
  codigosAG: { codigo: string }[];
  codigosAE: { codigo: string }[];
  codigoSeleccionadoAG?: string;
  codigoSeleccionadoAE?: string;
}

@Component({
  selector: 'app-despacho',
  templateUrl: './despacho.component.html',
  styleUrls: ['./despacho.component.css']
})

export class DespachoComponent implements OnInit {

  listaMateriales: MaterialSeleccionado[] = [];
  departamentos: Departamento[] = [];
  municipios: { id_municipio: number, nombre_municipio: string }[] = [];
  departamentoSeleccionado: Departamento | null = null;
  municipioSeleccionado: string = '';
  idContenedorSeleccionado: number = 1;
  fechaEnvio: string = this.getFechaHoy();
  nroDeItems: number = 1;
  itemsGenerados: any[] = [];
  itemSeleccionado: any = null;

  constructor(private DespachoService: DespachoService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.cargarDepartamentos();
    this.cargarTiposDeMaterial();
  }

  cargarDepartamentos(): void {
    this.DespachoService.getDepartamentos().subscribe({
      next: (data) => {
        console.log('Departamentos cargados:', data);
        this.departamentos = data;
      },
      error: (err) => console.error('❌ Error al cargar departamentos:', err)
    });
  }

  onDepartamentoSeleccionado(): void {
    if (this.departamentoSeleccionado) {
      const id = this.departamentoSeleccionado.id_departamento;
      console.log('Departamento seleccionado ID:', id);
      this.DespachoService.getMunicipiosPorDepartamento(id).subscribe({
        next: (data) => {
          console.log('Municipios cargados para departamento', id, ':', data);
          this.municipios = data;
          this.municipioSeleccionado = '';
        },
        error: (err) => console.error('❌ Error al cargar municipios:', err)
      });
    }
  }

  cargarTiposDeMaterial(): void {
  this.DespachoService.getTipos().subscribe({
    next: (tipos) => {
      this.tiposDeMaterial = tipos;
    },
    error: (err) => {
      console.error('❌ Error al obtener tipos:', err);
      Swal.fire('Error al cargar tipos de material', '', 'error');
    }
  });
}

  getFechaHoy(): string {
    const fecha = new Date();
    const yyyy = fecha.getFullYear();
    const mm = (fecha.getMonth() + 1).toString().padStart(2, '0');
    const dd = fecha.getDate().toString().padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  codigosAG: { codigo: string }[] = [];
  codigosAE: { codigo: string }[] = [];

  generarItems() {
    this.guardarTodosLosMateriales();
    if (!this.departamentoSeleccionado) {
      Swal.fire('Error', 'Debe seleccionar un departamento antes de generar items.', 'error');
      return;
    }
    if (!this.municipioSeleccionado) {
      Swal.fire('Error', 'Debe seleccionar un municipio antes de generar items.', 'error');
      return;
    }
    const tipoContenedor = this.getNombreContenedor(this.idContenedorSeleccionado);
    const nuevosItems = [];
    const materialesPorDefecto = this.getMaterialesPorTipo(tipoContenedor);
        for (let i = 0; i < this.nroDeItems; i++) {
          const materialesClonados = materialesPorDefecto.map((m: any) => ({
        id_material: m.id_material,
        nombre_de_material: m.nombre_de_material,
        cantidad: m.cantidad,
        id_tipo_de_material: m.id_tipo_de_material
      }));
      const nuevoItem: any = {
        tipo: tipoContenedor,
        fecha: this.fechaEnvio,
        departamento: this.departamentoSeleccionado?.nombre_departamento,
        municipio: this.municipioSeleccionado,
        id_departamento: this.departamentoSeleccionado?.id_departamento,
        id_municipio: this.municipios.find(m => m.nombre_municipio === this.municipioSeleccionado)?.id_municipio,
        materiales: materialesClonados,
        codigoSeleccionado: '',
        codigosAG: [],
        codigosAE: []
      };
      if (tipoContenedor === 'CAJA') {
        nuevoItem.bolsas = [];
      }
      nuevosItems.push(nuevoItem);
      this.cargarCodigosParaItem(nuevoItem);
    }
    this.itemsGenerados = [...this.itemsGenerados, ...nuevosItems];
    this.cargarCodigos();
  }

  cargarCodigos() {
    const municipioObj = this.municipios.find(m => m.nombre_municipio === this.municipioSeleccionado);
    if (!municipioObj || !this.departamentoSeleccionado) {
      Swal.fire('Error', 'Debe seleccionar departamento y municipio válidos para cargar códigos.', 'error');
      return;
    }
    this.codigosAG = [];
    this.codigosAE = [];
    const data = {
      id_departamento: this.departamentoSeleccionado.id_departamento,
      id_municipio: municipioObj.id_municipio
    };
    this.DespachoService.Codigos_ag_ae(data).subscribe({
      next: (res) => {
        if (!res.codigos_ag || !res.codigos_ae || !Array.isArray(res.codigos_ag) || !Array.isArray(res.codigos_ae)) {
          Swal.fire('Error', 'Respuesta inválida al cargar códigos.', 'error');
          return;
        }
        const nuevosAG = res.codigos_ag.map((c: string) => ({ codigo: c }));
        nuevosAG.forEach((nuevo: { codigo: string }) => {
          if (!this.codigosAG.some(existing => existing.codigo === nuevo.codigo)) {
            this.codigosAG.push(nuevo);
          }
        });
        const nuevosAE = res.codigos_ae.map((c: string) => ({ codigo: c }));
        nuevosAE.forEach((nuevo: { codigo: string }) => {
          if (!this.codigosAE.some(existing => existing.codigo === nuevo.codigo)) {
            this.codigosAE.push(nuevo);
          }
        });
        console.log('Códigos AG cargados:', this.codigosAG);
        console.log('Códigos AE cargados:', this.codigosAE);
      },
      error: (err) => {
        console.error('Error al cargar códigos:', err);
        Swal.fire('Error', 'No se pudieron cargar los códigos AG y AE.', 'error');
      }
    });
  }

cargarCodigosParaItem(item: any) {
  if (!item.id_departamento || !item.id_municipio) {
    console.error('Faltan id_departamento o id_municipio en el item para cargar códigos:', item);
    return;
  }
  const data = {
    id_departamento: item.id_departamento,
    id_municipio: item.id_municipio
  };
  this.DespachoService.Codigos_ag_ae(data).subscribe({
    next: (res) => {
      if (!res.codigos_ag || !res.codigos_ae) {
        console.error('Respuesta inválida al cargar códigos');
        return;
      }
      const tipo = item.tipo.toUpperCase().trim();
      if (tipo === 'CAJA') {
        item.codigosAG = res.codigos_ag.map((c: string) => ({ codigo: c }));
        item.codigosAE = [];
        item.codigoSeleccionadoAG = '';
        item.codigoSeleccionadoAE = '';
      } else if (tipo === 'BOLSA') {
        item.codigosAE = res.codigos_ae.map((c: string) => ({ codigo: c }));
        item.codigosAG = [];
        item.codigoSeleccionadoAG = '';
        item.codigoSeleccionadoAE = '';
      } else {
        item.codigosAG = [];
        item.codigosAE = [];
        item.codigoSeleccionadoAG = '';
        item.codigoSeleccionadoAE = '';
      }
      if (this.itemSeleccionado === item) {
        this.itemSeleccionado = JSON.parse(JSON.stringify(item));
        this.cdr.detectChanges();
      }
    },
    error: (err) => {
      console.error('Error al cargar códigos para item:', err);
    }
  });
}

  tieneCodigoAGPadre(item: any): boolean {
    return !!(item.padreCaja && item.padreCaja.codigoSeleccionadoAG);
  }

  getCodigoFijo(item: any): string {
    let agUnico = '';
    if (item.tipo.toUpperCase() === 'CENTRO_OPERATIVO' ||
        item.tipo.toUpperCase() === 'CAJA_EXTRA' ||
        item.tipo.toUpperCase() === 'CAJA_JEFE_AG') {
      if (item.padreCaja && item.padreCaja.codigoSeleccionadoAG) {
        agUnico = item.padreCaja.codigoSeleccionadoAG;
      }
    }
    if (!agUnico) {
      agUnico = item.codigoAGUnico || '';
    }
    switch (item.tipo.toUpperCase()) {
      case 'CENTRO_OPERATIVO':
        return `${agUnico}_CO`;
      case 'CAJA_EXTRA':
        return `${agUnico}_EX`;
      case 'CAJA_JEFE_AG':
        return `${agUnico}_JAG`;
      default:
        return '';
    }
  }

  private cloneMaterials(arr: any[] | undefined): MaterialSeleccionado[] {
  if (!arr || !Array.isArray(arr)) return [];
  return arr.map(m => ({
    id_material: m.id_material,
    nombre_de_material: m.nombre_de_material,
    cantidad: m.cantidad ?? 0,
    id_tipo_de_material: m.id_tipo_de_material ?? null
  }));
}

agregarBolsaACaja(itemCaja: any) {
  const nuevaBolsa = {
    tipo: 'BOLSA',
    nombre: `Bolsa ${ (itemCaja.bolsas?.length ?? 0) + 1 }`,
    departamento: itemCaja.departamento,
    municipio: itemCaja.municipio,
    id_departamento: itemCaja.id_departamento,
    id_municipio: itemCaja.id_municipio,
    materiales: this.cloneMaterials([]),
    codigoSeleccionadoAG: '',
    codigoSeleccionadoAE: '',
    codigosAG: [] as {codigo: string}[],
    codigosAE: [] as {codigo: string}[],
    codigosAEFiltrados: [] as {codigo: string}[],
    padreCaja: itemCaja
  };

  if (itemCaja.codigoSeleccionadoAG) {
    const prefix = String(itemCaja.codigoSeleccionadoAG).slice(0,5);
    this.DespachoService.Codigos_ag_ae({
      id_departamento: itemCaja.id_departamento,
      id_municipio: itemCaja.id_municipio
    }).subscribe({
      next: (res) => {
        if (res.codigos_ae && Array.isArray(res.codigos_ae)) {
          nuevaBolsa.codigosAE = res.codigos_ae.map((c: string) => ({ codigo: c }));
          nuevaBolsa.codigosAEFiltrados = nuevaBolsa.codigosAE.filter((c: {codigo: string}) => c.codigo.startsWith(prefix));
        }
        itemCaja.bolsas = itemCaja.bolsas || [];
        itemCaja.bolsas.push(nuevaBolsa);
        this.itemsGenerados = [...this.itemsGenerados];
      },
      error: (err) => console.error('Error al cargar códigos AE para nueva bolsa:', err)
    });
  } else {
    this.cargarCodigosParaItem(nuevaBolsa);
    itemCaja.bolsas = itemCaja.bolsas || [];
    itemCaja.bolsas.push(nuevaBolsa);
    this.itemsGenerados = [...this.itemsGenerados];
  }
}


agregarCentroOperativoACaja(itemCaja: any) {
  itemCaja.centro_operativo = itemCaja.centro_operativo || [];
  const nuevoItem = {
    tipo: 'CENTRO_OPERATIVO',
    nombre: `CO ${ itemCaja.centro_operativo.length + 1 }`,
    departamento: itemCaja.departamento,
    municipio: itemCaja.municipio,
    id_departamento: itemCaja.id_departamento,
    id_municipio: itemCaja.id_municipio,
    materiales: [],
    codigoSeleccionadoAG: '',
    codigoSeleccionadoAE: '',
    codigosAG: [] as {codigo:string}[],
    codigosAE: [] as {codigo:string}[],
    codigosAEFiltrados: [] as {codigo:string}[],
    padreCaja: itemCaja
  };
  if (itemCaja.codigoSeleccionadoAG) {
    const prefix = String(itemCaja.codigoSeleccionadoAG).slice(0,5);
    this.DespachoService.Codigos_ag_ae({ id_departamento: itemCaja.id_departamento, id_municipio: itemCaja.id_municipio })
      .subscribe({
        next: (res) => {
          if (res.codigos_ae && Array.isArray(res.codigos_ae)) {
            nuevoItem.codigosAE = res.codigos_ae.map((c: string) => ({ codigo: c }));
            nuevoItem.codigosAEFiltrados = nuevoItem.codigosAE.filter((c: {codigo:string}) => c.codigo.startsWith(prefix));
          }
          itemCaja.centro_operativo.push(nuevoItem);
          this.itemsGenerados = [...this.itemsGenerados];
        },
        error: (err) => console.error(err)
      });
  } else {
    this.cargarCodigosParaItem(nuevoItem);
    itemCaja.centro_operativo.push(nuevoItem);
    this.itemsGenerados = [...this.itemsGenerados];
  }
}

agregarCajaExtraACaja(itemCaja: any) {
  itemCaja.caja_extra = itemCaja.caja_extra || [];
  const nuevoItem = {
    tipo: 'CAJA_EXTRA',
    nombre: `C. Extra ${ itemCaja.caja_extra.length + 1 }`,
    departamento: itemCaja.departamento,
    municipio: itemCaja.municipio,
    id_departamento: itemCaja.id_departamento,
    id_municipio: itemCaja.id_municipio,
    materiales: [], // vacío
    codigoSeleccionadoAG: '',
    codigoSeleccionadoAE: '',
    codigosAG: [] as {codigo:string}[],
    codigosAE: [] as {codigo:string}[],
    codigosAEFiltrados: [] as {codigo:string}[],
    padreCaja: itemCaja
  };
  if (itemCaja.codigoSeleccionadoAG) {
    const prefix = String(itemCaja.codigoSeleccionadoAG).slice(0,5);
    this.DespachoService.Codigos_ag_ae({ id_departamento: itemCaja.id_departamento, id_municipio: itemCaja.id_municipio })
      .subscribe({
        next: (res) => {
          if (res.codigos_ae && Array.isArray(res.codigos_ae)) {
            nuevoItem.codigosAE = res.codigos_ae.map((c: string) => ({ codigo: c }));
            nuevoItem.codigosAEFiltrados = nuevoItem.codigosAE.filter((c: {codigo:string}) => c.codigo.startsWith(prefix));
          }
          itemCaja.caja_extra.push(nuevoItem);
          this.itemsGenerados = [...this.itemsGenerados];
        },
        error: (err) => console.error(err)
      });
  } else {
    this.cargarCodigosParaItem(nuevoItem);
    itemCaja.caja_extra.push(nuevoItem);
    this.itemsGenerados = [...this.itemsGenerados];
  }
}

agregarCajaJefeAGCaja(itemCaja: any) {
  itemCaja.caja_jefe_ag = itemCaja.caja_jefe_ag || [];
  const nuevoItem = {
    tipo: 'CAJA_JEFE_AG',
    nombre: `Jefe AG ${ itemCaja.caja_jefe_ag.length + 1 }`,
    departamento: itemCaja.departamento,
    municipio: itemCaja.municipio,
    id_departamento: itemCaja.id_departamento,
    id_municipio: itemCaja.id_municipio,
    materiales: [], // vacío
    codigoSeleccionadoAG: '',
    codigoSeleccionadoAE: '',
    codigosAG: [] as {codigo:string}[],
    codigosAE: [] as {codigo:string}[],
    codigosAEFiltrados: [] as {codigo:string}[],
    padreCaja: itemCaja
  };
  if (itemCaja.codigoSeleccionadoAG) {
    const prefix = String(itemCaja.codigoSeleccionadoAG).slice(0,5);
    this.DespachoService.Codigos_ag_ae({ id_departamento: itemCaja.id_departamento, id_municipio: itemCaja.id_municipio })
      .subscribe({
        next: (res) => {
          if (res.codigos_ae && Array.isArray(res.codigos_ae)) {
            nuevoItem.codigosAE = res.codigos_ae.map((c: string) => ({ codigo: c }));
            nuevoItem.codigosAEFiltrados = nuevoItem.codigosAE.filter((c: {codigo:string}) => c.codigo.startsWith(prefix));
          }
          itemCaja.caja_jefe_ag.push(nuevoItem);
          this.itemsGenerados = [...this.itemsGenerados];
        },
        error: (err) => console.error(err)
      });
  } else {
    this.cargarCodigosParaItem(nuevoItem);
    itemCaja.caja_jefe_ag.push(nuevoItem);
    this.itemsGenerados = [...this.itemsGenerados];
  }
}

  puedeSeleccionarAE(bolsa: any): boolean {
    if (!bolsa.padreCaja) return false;
    return !!bolsa.padreCaja.codigoSeleccionadoAG;
  }

  onCambioCodigoAG(itemCaja: any) {
    const prefix = itemCaja.codigoSeleccionadoAG
      ? itemCaja.codigoSeleccionadoAG.slice(0, 5)
      : '';
    if (itemCaja.bolsas?.length) {
      itemCaja.bolsas.forEach((bolsa: any) => {
        if (!itemCaja.codigoSeleccionadoAG) {
          bolsa.codigoSeleccionadoAE = '';
          bolsa.codigosAEFiltrados = [];
        } else {
          bolsa.codigosAEFiltrados = bolsa.codigosAE.filter((c: { codigo: string }) =>
            c.codigo.startsWith(prefix)
          );
          if (!bolsa.codigosAEFiltrados.some((c: { codigo: string }) =>
            c.codigo === bolsa.codigoSeleccionadoAE
          )) {
            bolsa.codigoSeleccionadoAE = '';
          }
        }
      });
    }
  }

  get codigoSeleccionado(): string {
    if (!this.itemSeleccionado) return '';
    return this.itemSeleccionado.tipo === 'CAJA'
      ? this.itemSeleccionado.codigoSeleccionadoAG
      : this.itemSeleccionado.codigoSeleccionadoAE;
  }

  set codigoSeleccionado(value: string) {
    if (!this.itemSeleccionado) return;
    const tipo = this.itemSeleccionado.tipo;
    const codigoYaUsado = (codigo: string, tipo: string) => {
      for (const item of this.itemsGenerados) {
        if (tipo === 'CAJA' && item.codigoSeleccionadoAG === codigo) {
          if (item === this.itemSeleccionado) continue;
          return true;
        }
        if (tipo === 'BOLSA' && item.codigoSeleccionadoAE === codigo) {
          if (item === this.itemSeleccionado) continue;
          return true;
        }
        if (item.bolsas && item.bolsas.length > 0) {
          for (const bolsa of item.bolsas) {
            if (tipo === 'BOLSA' && bolsa.codigoSeleccionadoAE === codigo) {
              if (bolsa === this.itemSeleccionado) continue;
              return true;
            }
            if (tipo === 'CAJA' && bolsa.codigoSeleccionadoAG === codigo) {
              if (bolsa === this.itemSeleccionado) continue;
              return true;
            }
          }
        }
      }
      return false;
    };
    if (codigoYaUsado(value, tipo)) {
      Swal.fire({
        icon: 'error',
        title: 'Código duplicado',
        text: `El código "${value}" ya fue seleccionado en otra ${tipo.toLowerCase()}.`,
      });
      if (tipo === 'CAJA') {
        this.itemSeleccionado.codigoSeleccionadoAG = '';
      } else {
        this.itemSeleccionado.codigoSeleccionadoAE = '';
      }
      const itemTemp = this.itemSeleccionado;
      this.itemSeleccionado = null!;
      setTimeout(() => {
        this.itemSeleccionado = itemTemp;
        this.cdr.detectChanges();
      }, 0);
      return;
    }
    if (tipo === 'CAJA') {
      this.itemSeleccionado.codigoSeleccionadoAG = value;
      this.onCambioCodigoAG(this.itemSeleccionado);
    } else {
      this.itemSeleccionado.codigoSeleccionadoAE = value;
    }
  }


getMaterialesPorTipo(tipo: string): Material[] {
  switch (tipo) {
    case 'CAJA':
      return [];
    case 'BOLSA':
      return [];
    case 'YUTE':
      return [];
    case 'SOBRE':
      return [];
    case 'CENTRO_OPERATIVO':
      return [];
    case 'CAJA_EXTRA':
      return [];
    case 'CAJA_JEFE_AG':
      return [];
    default:
      return [];
  }
}

  getNombreContenedor(id: number): string {
    switch (id) {
      case 1: return 'CAJA';
      case 2: return 'BOLSA';
      case 3: return 'YUTE';
      case 4: return 'SOBRE';
      case 5: return 'CENTRO_OPERATIVO';
      case 6: return 'CAJA_EXTRA';
      case 7: return 'CAJA_JEFE_AG';
      default: return 'DESCONOCIDO';
    }
  }

  getIdContenedorPorNombre(nombre: string): number {
    switch (nombre) {
      case 'CAJA': return 1;
      case 'BOLSA': return 2;
      case 'YUTE': return 3;
      case 'SOBRE': return 4;
      case 'CENTRO_OPERATIVO': return 5;
      case 'CAJA_EXTRA': return 6;
      case 'CAJA_JEFE_AG': return 7;
      default: return 0;
    }
  }

cargarMaterialesDeItem(item: any): void {
  this.guardarCambiosMateriales();
  if (!item.materiales || item.materiales.length === 0) {
    this.listaMateriales = [];
  } else {
    this.listaMateriales = item.materiales.map((m: any) => ({
      id_material: m.id_material,
      nombre_de_material: m.nombre_de_material,
      cantidad: m.cantidad,
      id_tipo_de_material: m.id_tipo_de_material ?? null
    }));
  }
  if (item.materiales && item.materiales.length > 0) {
    item.materiales = this.listaMateriales.map(m => ({
      id_material: m.id_material,
      nombre_de_material: m.nombre_de_material,
      cantidad: m.cantidad,
      id_tipo_de_material: m.id_tipo_de_material
    }));
  } else {
    item.materiales = [];
  }
  this.itemSeleccionado = item;
  if (!this.itemSeleccionado.codigoSeleccionado) {
    this.itemSeleccionado.codigoSeleccionado = '';
  }
}


  eliminarItem(index: number): void {
    const itemAEliminar = this.itemsGenerados[index];
    this.itemsGenerados.splice(index, 1);
    if (this.itemSeleccionado === itemAEliminar) {
      this.itemSeleccionado = null;
      this.listaMateriales = [];
    }
  }

  actualizarMaterialesPorContenedor(id: number) {
    this.guardarCambiosMateriales();
    this.idContenedorSeleccionado = id;
    this.itemSeleccionado = null;
    this.listaMateriales = [];
  }

  getResumenContenedores() {
    const resumen = { caja: 0, bolsa: 0, yute: 0, sobre: 0, centro_operativo: 0, caja_extra: 0, caja_jefe_ag: 0 };
    for (const item of this.itemsGenerados) {
      if (item.tipo === 'CAJA') {
        resumen.caja++;
        if (Array.isArray(item.bolsas)) {
          resumen.bolsa += item.bolsas.length;
        }
      } else if (item.tipo === 'BOLSA') {
        resumen.bolsa++;
      } else if (item.tipo === 'YUTE') {
        resumen.yute++;
      } else if (item.tipo === 'SOBRE') {
        resumen.sobre++;
      }else if (item.tipo === 'CENTRO_OPERATIVO') {
        resumen.centro_operativo++;
      }else if (item.tipo === 'CAJA_EXTRA') {
        resumen.caja_extra++;
      }else if (item.tipo === 'CAJA_JEFE_AG') {
        resumen.caja_jefe_ag++;
      }
    }
    return resumen;
  }

  eliminarBolsaDeCaja(caja: any, indexBolsa: number): void {
    caja.bolsas.splice(indexBolsa, 1);
    if (this.itemSeleccionado === caja.bolsas[indexBolsa]) {
      this.itemSeleccionado = null;
      this.listaMateriales = [];
    }
  }

  eliminarCentroOperativoDeCaja(itemCaja: any, index: number) {
    if (itemCaja.centro_operativo && itemCaja.centro_operativo.length > index) {
      itemCaja.centro_operativo.splice(index, 1);
      this.itemsGenerados = [...this.itemsGenerados];
      if (this.itemSeleccionado && this.itemSeleccionado === itemCaja.centro_operativo[index]) {
        this.itemSeleccionado = null;
      }
    }
  }

  eliminarCajaExtraDeCaja(itemCaja: any, index: number) {
    if (itemCaja.caja_extra && itemCaja.caja_extra.length > index) {
      itemCaja.caja_extra.splice(index, 1);
      this.itemsGenerados = [...this.itemsGenerados];
      if (this.itemSeleccionado && this.itemSeleccionado === itemCaja.caja_extra[index]) {
        this.itemSeleccionado = null;
      }
    }
  }

  eliminarCajaJefeAGDeCaja(itemCaja: any, index: number) {
    if (itemCaja.caja_jefe_ag && itemCaja.caja_jefe_ag.length > index) {
      itemCaja.caja_jefe_ag.splice(index, 1);
      this.itemsGenerados = [...this.itemsGenerados];
      if (this.itemSeleccionado && this.itemSeleccionado === itemCaja.caja_jefe_ag[index]) {
        this.itemSeleccionado = null;
      }
    }
  }

private calcularCantidadUsadaGlobal(id_material: number): number {
  let total = 0;
  const sumarMateriales = (materiales: any[] | undefined) => {
    for (const mat of materiales ?? []) {
      if (mat.id_material === id_material) {
        total += mat.cantidad;
      }
    }
  };
  const procesarItem = (item: any) => {
    if (this.itemSeleccionado === item) {
      sumarMateriales(this.listaMateriales);
    } else {
      sumarMateriales(item.materiales);
    }
    for (const key of Object.keys(item)) {
      const value = item[key];
      if (Array.isArray(value)) {
        for (const subItem of value) {
          if (typeof subItem === 'object' && subItem !== null) {
            procesarItem(subItem);
          }
        }
      }
    }
  };
  for (const item of this.itemsGenerados) {
    procesarItem(item);
  }
  return total;
}

  tiposDeMaterial: any[] = [];

  abrirSelectorTipoDeMaterial(): void {
    if (!this.tiposDeMaterial?.length) return;
    const tiposOrdenados = [...this.tiposDeMaterial].sort((a, b) =>
      a.tipo_de_material.localeCompare(b.tipo_de_material)
    );
    const html = `
      <style>
        .tipo-material-btn {
          padding: 8px 16px; border: 1.5px solid #bbb; border-radius: 5px; background-color: #f4f4f4; font-weight: bold; font-size: 15px; text-transform: uppercase; color: #333; cursor: pointer; transition: 0.2s;
        }
        .tipo-material-btn.active {
          background-color: #507D4F; color: white; border-color: #507D4F;
        }
        #materiales-lista {
          display: flex; flex-wrap: wrap; gap: 16px; max-height: 280px; overflow-y: auto; background: #fff; padding: 12px; border: 1px solid #ccc; border-radius: 8px;
        }
        .material-item {
          flex: 1 0 30%; display: flex; justify-content: space-between; align-items: center; padding: 8px 10px; border: 1px solid #ddd; border-radius: 6px; background-color: #ececec69; font-weight: bold; font-size: 15px; color: black; text-align: left;
        }
        .input-cantidad-material {
          width: 60px; padding: 6px; font-size: 15px; font-weight: bold; background-color: #f1e5b9ad; border: 1px solid #bbb; border-radius: 5px; text-align: center;
        }
        .flex-btn {
          flex: 1; min-width: 100px; max-width: 180px; padding: 8px; font-weight: bold; font-size: 15px; text-align: center;
        }
      </style>
      <div style="display: flex; gap: 12px; margin-bottom: 15px;">
        ${tiposOrdenados.map(tipo => `
          <button type="button" class="tipo-material-btn flex-btn" data-id="${tipo.id_tipo_de_material}">
            ${tipo.tipo_de_material}
          </button>`).join('')}
      </div>
      <div style="margin-bottom: 10px;">
        <input type="text" id="buscador-materiales" placeholder=" Buscar materiales ..." style="
          width: 100%;  padding: 10px; border: 1px solid #ccc; border-radius: 6px; font-size: 15px; font-weight: bold;
        " />
      </div>
      <div id="materiales-lista">
        <p style="
          color: #ffffffff; margin: auto; font-weight: bold;
          font-size: 15px; background-color: #b5d3c0f6;
          padding: 12px 20px;
          border-radius: 8px;
          box-shadow: 0 2px 6px rgba(0,0,0,0.1);
          text-align: center;
          max-width: 300px;
        ">
          Seleccione un tipo de material ...
        </p>
      </div>
      <div id="mensaje-validacion" style="
        background-color: #fff1c46c;
        color: #212121d2;
        font-weight: bold;
        font-size: 15px;
        padding: 10px;
        border-radius: 6px;
        margin-top: 15px;
        text-align: center;
      ">
        ⚠️ Debe ingresar al menos un material con cantidad > 0
      </div>
    `;
    const cantidadesGlobal = new Map<number, MaterialSeleccionado>();
    Swal.fire({
      title: 'SELECCIÓN DE MATERIALES',
      html,
      width: '1550px',
      showCancelButton: true,
      confirmButtonText: 'Agregar Materiales',
      cancelButtonText: 'Cancelar',
      allowOutsideClick: false,
      allowEscapeKey: false,
      didOpen: () => {
        const container = Swal.getHtmlContainer();
        const titleEl = Swal.getPopup()?.querySelector('.swal2-title');
        if (titleEl) {
          titleEl.setAttribute('style', 'background-color: #507D4F; color: white; padding: 20px; border-radius: 6px; margin-bottom: 20px; font-weight: bold; font-size: 25px;');
        }
        const selectedTipos = new Set<number>();
        const botones = container?.querySelectorAll<HTMLButtonElement>('.tipo-material-btn');
        const contenedor = container?.querySelector<HTMLDivElement>('#materiales-lista');
        const buscador = container?.querySelector<HTMLInputElement>('#buscador-materiales');
        let materialesGlobal: any[] = [];
        const guardarCambiosActuales = () => {
          contenedor?.querySelectorAll<HTMLInputElement>('.input-cantidad-material').forEach(input => {
            const id = Number(input.dataset['materialId']);
            const nombre = input.dataset['materialNombre'] || '';
            const cantidad = Number(input.value) || 0;
            const id_tipo = Number(input.dataset['tipoId']);
            if (id && cantidad >= 0) {
              cantidadesGlobal.set(id, {
                id_material: id,
                nombre_de_material: nombre,
                cantidad,
                id_tipo_de_material: id_tipo
              });
            }
          });
        };
          const renderizarMateriales = (materiales: any[]) => {
            contenedor!.innerHTML = materiales.map(m => {
              const existe = cantidadesGlobal.get(m.id_material);
              const cantidadProduccionOriginal = m.cantidad_produccion ?? null;
              const cantidadUsada = this.calcularCantidadUsadaGlobal(m.id_material);
              const cantidadDisponible = cantidadProduccionOriginal !== null
                ? Math.max(cantidadProduccionOriginal - cantidadUsada, 0)
                : null;
              const valor = cantidadDisponible === null ? '' : (existe?.cantidad ?? 0);
              const max = cantidadDisponible === null ? 0 : cantidadDisponible;
              return `
                <div class="material-item" style="display: flex; align-items: center; justify-content: space-between; gap: 12px;">
                  <span style="flex: 1; font-weight: bold; font-size: 15px; color: black;">
                    ${m.nombre_de_material}
                  </span>
                  <span style="
                    min-width: 110px;
                    font-size: 13px;
                    font-weight: bold;
                    color: ${cantidadDisponible === null ? '#555' : '#333'};
                    background-color: ${cantidadDisponible === null ? '#e2e3e5' : '#fff3cd'};
                    padding: 4px 8px;
                    border-radius: 4px;
                    border: 1px solid #ccc;
                    text-align: center;
                  ">
                    ${
                      cantidadDisponible === null
                        ? 'Sin límite disponible'
                        : `Disponible: ${cantidadDisponible}`
                    }
                  </span>
                  <input
                    type="number"
                    min="0"
                    ${cantidadDisponible !== null ? `max="${cantidadDisponible}"` : 'max="0"'}
                    value="${valor}"
                    ${cantidadDisponible === null ? 'placeholder="0"' : ''}
                    data-material-id="${m.id_material}"
                    data-material-nombre="${m.nombre_de_material}"
                    data-tipo-id="${m.id_tipo_de_material}"
                    data-limite="${max}"
                    class="input-cantidad-material"
                    style="width: 60px; font-weight: bold; font-size: 15px; text-align: center;"
                  />
                </div>
              `;
            }).join('');
            const inputs = contenedor!.querySelectorAll<HTMLInputElement>('.input-cantidad-material');
            inputs.forEach(input => {
              input.addEventListener('input', () => {
                const max = Number(input.dataset['limite'] ?? 0);
                let val = Number(input.value);
                if (val > max) {
                  input.value = max.toString();
                }
                if (val < 0 || isNaN(val)) {
                  input.value = '0';
                }
              });
            });
          };
        const cargarMateriales = (ids: number[]) => {
          guardarCambiosActuales();
          if (!ids.length) {
            contenedor!.innerHTML = `<p style="color: #fff; margin: auto; font-weight: bold; font-size: 15px; background-color: #b5d3c0f6; padding: 12px 20px; border-radius: 8px; text-align: center; max-width: 300px;">Seleccione un tipo de material ...</p>`;
            return;
          }
          this.DespachoService.getMaterialesPorTipo(ids).subscribe({
            next: (materiales) => {
              materialesGlobal = materiales;
              renderizarMateriales(materiales);
            },
            error: () => {
              contenedor!.innerHTML = `<p style="color: red; margin: auto; font-weight: bold;">Error al cargar materiales.</p>`;
            }
          });
        };
        botones?.forEach(btn => {
          btn.addEventListener('click', () => {
            const id = Number(btn.dataset['id']);
            btn.classList.toggle('active');
            if (selectedTipos.has(id)) selectedTipos.delete(id);
            else selectedTipos.add(id);
            cargarMateriales([...selectedTipos]);
          });
        });
        buscador?.addEventListener('input', () => {
          guardarCambiosActuales();
          const texto = buscador.value.toLowerCase();
          const filtrados = materialesGlobal.filter(m =>
            m.nombre_de_material.toLowerCase().includes(texto)
          );
          renderizarMateriales(filtrados);
        });
      },
      preConfirm: () => {
          const container = Swal.getHtmlContainer();
          if (!container) return false;
          container.querySelectorAll<HTMLInputElement>('.input-cantidad-material').forEach(input => {
            const id = Number(input.dataset['materialId']);
            const nombre = input.dataset['materialNombre'] || '';
            const cantidad = Number(input.value) || 0;
            const id_tipo = Number(input.dataset['tipoId']);
            if (id && cantidad > 0) {
              cantidadesGlobal.set(id, {
                id_material: id,
                nombre_de_material: nombre,
                cantidad,
                id_tipo_de_material: id_tipo
              });
            }
          });
          const resultado = Array.from(cantidadesGlobal.values()).filter(m => m.cantidad > 0);
          return resultado.length ? resultado : false;
        }
      }).then(res => {
      if (res.isConfirmed && res.value) {
        const nuevos = res.value as { id_material: number, nombre_de_material: string, cantidad: number, id_tipo_de_material: number }[];
        nuevos.forEach(nuevo => {
          const existente = this.listaMateriales.find(m => m.id_material === nuevo.id_material);
          if (existente) {
            existente.cantidad += nuevo.cantidad;
          } else {
            this.listaMateriales.push({ ...nuevo });
          }
        });
        if (this.itemSeleccionado) {
          this.itemSeleccionado.materiales = [...this.listaMateriales];
        }
        Swal.fire('¡Éxito!', 'Materiales agregados correctamente.', 'success');
      }
    });
  }

  guardarCambiosMateriales() {
    if (!this.itemSeleccionado) return;
    this.itemSeleccionado.materiales = this.listaMateriales.map(m => ({
      id_material: m.id_material,
      nombre_de_material: m.nombre_de_material,
      cantidad: m.cantidad,
      id_tipo_de_material: m.id_tipo_de_material
    }));
  }

  guardarTodosLosMateriales(): void {
    for (const item of this.itemsGenerados) {
      if (item === this.itemSeleccionado) {
        item.materiales = this.listaMateriales.map(m => ({ ...m }));
      }
    }
  }

  getUserId(): number | null {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    return user?.id_usuario || null;
  }

armarPayloadDespacho() {
  this.guardarCambiosMateriales();
  const id_usuario = this.getUserId();
  if (!id_usuario) {
    Swal.fire('Error', 'Usuario no autenticado', 'error');
    return null;
  }
  if (!this.itemsGenerados.length) {
    Swal.fire('Error', 'No hay items generados para enviar.', 'error');
    return null;
  }
  const items: any[] = [];
  const mapMateriales = (materiales: any[], contexto: string) => {
    for (const mat of materiales) {
      if (mat.id_tipo_de_material === null || mat.id_tipo_de_material === undefined) {
        Swal.fire('Error', `Material "${mat.nombre_de_material || mat.id_material}" sin tipo asignado en ${contexto}.`, 'error');
        throw new Error('Material sin id_tipo_de_material');
      }
    }
    return materiales.map(mat => ({
      id_material: mat.id_material,
      id_tipo_de_material: mat.id_tipo_de_material,
      cantidad: mat.cantidad,
      estado: mat.estado || 'BUENO',
    }));
  };
  const armarPayloadItem = (item: any, contexto: string) => {
    const id_contenedor = this.getIdContenedorPorNombre(item.tipo);
    if (!id_contenedor) {
      throw new Error(`Tipo de contenedor inválido: ${item.tipo} en ${contexto}`);
    }
    const id_departamento = item.id_departamento
      ? item.id_departamento
      : this.departamentos.find(d => d.nombre_departamento === item.departamento)?.id_departamento;
    if (!id_departamento) {
      throw new Error(`Departamento inválido o no seleccionado en ${contexto}`);
    }
    if (!item.materiales || item.materiales.length === 0) {
      throw new Error(`No hay materiales cargados en ${contexto}`);
    }
    const tipoUpper = item.tipo.toUpperCase();
    if (['CENTRO_OPERATIVO', 'CAJA_EXTRA', 'CAJA_JEFE_AG'].includes(tipoUpper)) {
      if (!item.codigoSeleccionadoAG || item.codigoSeleccionadoAG.trim() === '') {
        item.codigoSeleccionadoAG = this.getCodigoFijo(item);
      }
    }
      const requiereCodigoUnico = ['CAJA', 'BOLSA', 'CAJA_EXTRA', 'CAJA_JEFE_AG', 'CENTRO_OPERATIVO'];
    if (requiereCodigoUnico.includes(tipoUpper)) {
      const codigoValido = (tipoUpper === 'BOLSA') ? item.codigoSeleccionadoAE : item.codigoSeleccionadoAG;
      if (!codigoValido || codigoValido.trim() === '') {
        throw new Error(`Debe seleccionar un código único para ${contexto}`);
      }
    }
    const requiereMunicipio = ['BOLSA', 'YUTE', 'SOBRE', 'CENTRO_OPERATIVO', 'CAJA_EXTRA', 'CAJA_JEFE_AG'];
    let id_municipio_final = null;
    if (requiereMunicipio.includes(tipoUpper)) {
      id_municipio_final = item.id_municipio
        ? item.id_municipio
        : this.municipios.find(m => m.nombre_municipio === item.municipio)?.id_municipio;
      if (!id_municipio_final) {
        throw new Error(`Municipio inválido o no seleccionado en ${contexto}`);
      }
    }
    const basePayload: any = {
      id_contenedor,
      id_departamento,
      materiales: mapMateriales(item.materiales, contexto),
    };
    if (requiereCodigoUnico.includes(tipoUpper)) {
      basePayload.codigo_unico = (tipoUpper === 'BOLSA') ? item.codigoSeleccionadoAE : item.codigoSeleccionadoAG;
    }
    if (id_municipio_final) {
      basePayload.id_municipio = id_municipio_final;
    }
    return basePayload;
  };
  try {
    for (let i = 0; i < this.itemsGenerados.length; i++) {
      const item = this.itemsGenerados[i];
      const contextoItem = `CAJA #${i + 1}`;
      items.push(armarPayloadItem(item, contextoItem));
      if (Array.isArray(item.bolsas)) {
        item.bolsas.forEach((bolsa: any, idx: number) => {
          const contextoBolsa = `BOLSA #${idx + 1} de ${contextoItem}`;
          items.push(armarPayloadItem(bolsa, contextoBolsa));
        });
      }
      if (Array.isArray(item.centro_operativo)) {
        item.centro_operativo.forEach((co: any, idx: number) => {
          const contextoCO = `CENTRO_OPERATIVO #${idx + 1} de ${contextoItem}`;
          items.push(armarPayloadItem(co, contextoCO));
        });
      }
      if (Array.isArray(item.caja_extra)) {
        item.caja_extra.forEach((ce: any, idx: number) => {
          const contextoCE = `CAJA_EXTRA #${idx + 1} de ${contextoItem}`;
          items.push(armarPayloadItem(ce, contextoCE));
        });
      }
      if (Array.isArray(item.caja_jefe_ag)) {
        item.caja_jefe_ag.forEach((cjag: any, idx: number) => {
          const contextoCJAG = `CAJA_JEFE_AG #${idx + 1} de ${contextoItem}`;
          items.push(armarPayloadItem(cjag, contextoCJAG));
        });
      }
    }
  } catch (error: unknown) {
    let mensajeError = 'Error desconocido';
    if (error instanceof Error) mensajeError = error.message;
    else if (typeof error === 'string') mensajeError = error;
    Swal.fire('Error', `Error inesperado al armar los items: ${mensajeError}`, 'error');
    return null;
  }
  const payloadFinal = {
    fecha_envio: this.fechaEnvio,
    id_usuario,
    items,
  };
  console.log('Payload a enviar:', payloadFinal);
  return payloadFinal;
}


  enviarDespacho() {
    const payload = this.armarPayloadDespacho();
    if (!payload) return;
    this.DespachoService.createItemContenedor(payload).subscribe({
      next: (res) => {
        Swal.fire('¡Éxito!', 'Despacho generado correctamente.', 'success');
        this.itemsGenerados.forEach(item => {
          item.codigoSeleccionadoAG = '';
          item.codigoSeleccionadoAE = '';
          if (Array.isArray(item.bolsas)) {
            item.bolsas.forEach((bolsa: any) => {
              bolsa.codigoSeleccionadoAG = '';
              bolsa.codigoSeleccionadoAE = '';
            });
          }
        });
        this.departamentoSeleccionado = null;
        this.municipioSeleccionado = '';
        this.itemsGenerados = [];
        this.listaMateriales = [];
        this.municipios = [];
        this.codigosAG = [];
        this.codigosAE = [];
      },
      error: (err) => {
        console.error('Error al enviar despacho:', err);
        Swal.fire('Error', 'No se pudo generar el despacho.', 'error');
      }
    });
  }

}
