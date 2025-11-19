// src/app/app-routing.module.ts
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MatSelectModule } from '@angular/material/select';

import { LoginComponent } from './login/login.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { IndicadoresComponent} from './componentes/indicadores/indicadores.component';
import { AuthGuard } from './auth.guard';
import { MaterialesComponent } from './componentes/materiales/materiales.component';
import { TipoMaterialComponent } from './componentes/tipo-material/tipo-material.component';
import { IngresoMaterialComponent } from './componentes/ingreso-material/ingreso-material.component';
import { ClientesComponent } from './componentes/clientes/clientes.component';
import { EntradasSalidasComponent } from './componentes/entradas-salidas/entradas-salidas.component';
import { EntradaMaterialComponent } from './componentes/entrada-material/entrada-material.component';
import { SalidaMaterialComponent } from './componentes/salida-material/salida-material.component';
import { TransporteComponent } from './componentes/transporte/transporte.component';
import { VehiculosComponent } from './componentes/vehiculos/vehiculos.component';
import { ProduccionComponent } from './componentes/produccion/produccion.component';
import { VehiculosqrComponent } from './componentes/vehiculosqr/vehiculosqr.component';
import { GpsvehiculosComponent } from './componentes/gpsvehiculos/gpsvehiculos.component';
import { SolicitudComponent} from './componentes/solicitud/solicitud.component';
import { DespachoComponent} from './componentes/despacho/despacho.component';
import { GpstransportadoraComponent} from './componentes/gpstransportadora/gpstransportadora.component';
import { SeguimientoComponent} from './componentes/seguimiento/seguimiento.component';
import { AsignacionComponent} from './componentes/asignacion/asignacion.component';
import { QrLectorComponent } from './componentes/qr-lector/qr-lector.component';
import { RecepcionEnvioComponent } from './componentes/qr-lector/recepcion-envio/recepcion-envio.component';
import { ControlSeguimientoComponent} from './componentes/control-seguimiento/control-seguimiento.component';
import { ProgramarViajesComponent} from './componentes/programar-viajes/programar-viajes.component';
import { SeguimientoViajesComponent} from './componentes/seguimiento-viajes/seguimiento-viajes.component';
import { ModuloChoferVehiculoComponent} from './componentes/modulo-chofer-vehiculo/modulo-chofer-vehiculo.component';
import { KardexComponent} from './componentes/kardex/kardex.component';
import { DistribucionComponent } from './componentes/distribucion/distribucion.component';
import { MarcoMultipleOriginalComponent } from './componentes/marco-multiple-original/marco-multiple-original.component';
import { MarcoMultipleComponent } from './componentes/marco-multiple/marco-multiple.component';
import { MapaIndicadorComponent } from './componentes/mapa-indicador/mapa-indicador.component';
import { GeoDepartamentosComponent } from './componentes/geo-departamentos/geo-departamentos.component';
import { RetornoComponent } from './componentes/retorno/retorno.component';

const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'dashboard', component: DashboardComponent, canActivate: [AuthGuard] },

  { path: 'dashboard/mapas', component: MapaIndicadorComponent, canActivate: [AuthGuard] },
  { path: 'dashboard/geoDepartamento', component: GeoDepartamentosComponent, canActivate: [AuthGuard] },

  { path: 'dashboard/indicadores', component: IndicadoresComponent, canActivate: [AuthGuard] },

  { path: 'pro_segui_viajes/pro_viajes', component: ProgramarViajesComponent, canActivate: [AuthGuard] },
  { path: 'pro_segui_viajes/segui_viajes', component: SeguimientoViajesComponent, canActivate: [AuthGuard] },
  { path: 'pro_segui_viajes/vehiculos', component: ModuloChoferVehiculoComponent, canActivate: [AuthGuard] },

  { path: 'materiales', component: MaterialesComponent, canActivate: [AuthGuard] },
  { path: 'materiales/tipo', component: TipoMaterialComponent, canActivate: [AuthGuard] },
  { path: 'materiales/ingreso', component: IngresoMaterialComponent, canActivate: [AuthGuard] },
  { path: 'materiales/kardex', component: KardexComponent, canActivate: [AuthGuard] },
  { path: 'materiales/distribucion', component: DistribucionComponent, canActivate: [AuthGuard] },
  { path: 'materiales/marco', component: MarcoMultipleComponent, canActivate: [AuthGuard] },
  { path: 'materiales/marco_realizado', component: MarcoMultipleOriginalComponent, canActivate: [AuthGuard] },

  { path: 'clientes', component: ClientesComponent, canActivate: [AuthGuard] },

  { path: 'movimientos', component: EntradasSalidasComponent, canActivate: [AuthGuard] },
  { path: 'movimientos/entrada', component: EntradaMaterialComponent, canActivate: [AuthGuard] },
  { path: 'movimientos/salida', component: SalidaMaterialComponent, canActivate: [AuthGuard] },

  { path: 'transporte', component: TransporteComponent, canActivate: [AuthGuard] },
  { path: 'gpstransportadora', component: GpstransportadoraComponent, canActivate: [AuthGuard] },
  { path: 'seguimiento', component: SeguimientoComponent, canActivate: [AuthGuard] },

  { path: 'vehiculos', component: VehiculosComponent, canActivate: [AuthGuard] },
  { path: 'vehiculosqr', component: VehiculosqrComponent, canActivate: [AuthGuard] },
  { path: 'gpsvehiculos', component: GpsvehiculosComponent, canActivate: [AuthGuard] },

  { path: 'produccion', component: ProduccionComponent, canActivate: [AuthGuard] },
  { path: 'solicitud', component: SolicitudComponent, canActivate: [AuthGuard] },
  { path: 'despacho', component: DespachoComponent, canActivate: [AuthGuard] },

  { path: 'asignar_reasignar', component: AsignacionComponent, canActivate: [AuthGuard] },

  { path: 'qr_lector', component: QrLectorComponent, canActivate: [AuthGuard] },
  { path: 'seguimiento/control', component: ControlSeguimientoComponent, canActivate: [AuthGuard] },
  { path: 'seguimiento/recepcion_envio', component: RecepcionEnvioComponent, canActivate: [AuthGuard] },
  { path: 'seguimiento/retorno', component: RetornoComponent, canActivate: [AuthGuard] },

  { path: '**', redirectTo: '/login' }
];

@NgModule({
  imports: [MatSelectModule, RouterModule.forRoot(routes)],
  exports: [RouterModule]
})

export class AppRoutingModule { }
