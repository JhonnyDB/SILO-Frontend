import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { HashLocationStrategy, LocationStrategy } from '@angular/common';
import { AppRoutingModule } from './app-routing.module';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms'; // Asegúrate de importar esto
import { HttpClientModule } from '@angular/common/http'; // Importar esto
import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { AuthInterceptor } from './services/auth.interceptor';
import { AuthService } from './services/auth.service'; // Asegúrate de que la ruta sea correcta
import { NgxDatatableModule } from '@swimlane/ngx-datatable';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { ReactiveFormsModule } from '@angular/forms'; // Importa ReactiveFormsModule
import { DialogModule } from 'primeng/dialog';
import { NgxChartsModule } from '@swimlane/ngx-charts';
import { ZXingScannerModule } from '@zxing/ngx-scanner';
import { NgxGaugeModule } from 'ngx-gauge';
import { HighchartsChartModule } from 'highcharts-angular';
import { NgChartsModule } from 'ng2-charts';

import { AppComponent } from './app.component';
import { LoginComponent } from './login/login.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { FooterComponent } from './footer/footer.component';
import { TipoMaterialComponent } from './componentes/tipo-material/tipo-material.component';
import { MaterialesComponent } from './componentes/materiales/materiales.component';
import { IngresoMaterialComponent } from './componentes/ingreso-material/ingreso-material.component';
import { ClientesComponent } from './componentes/clientes/clientes.component';
import { EntradasSalidasComponent } from './componentes/entradas-salidas/entradas-salidas.component';
import { EntradaMaterialComponent } from './componentes/entrada-material/entrada-material.component';
import { SalidaMaterialComponent } from './componentes/salida-material/salida-material.component';
import { TransporteComponent } from './componentes/transporte/transporte.component';
import { VehiculosComponent } from './componentes/vehiculos/vehiculos.component';
import { ProduccionComponent } from './componentes/produccion/produccion.component';
import { BarraComponent } from './barra/barra.component';
import { NavegacionComponent } from './navegacion/navegacion.component';
import { LandingPageComponent } from './landing-page/landing-page.component';
import { VehiculosqrComponent } from './componentes/vehiculosqr/vehiculosqr.component';
import { GpsvehiculosComponent } from './componentes/gpsvehiculos/gpsvehiculos.component';
import { SolicitudComponent } from './componentes/solicitud/solicitud.component';
import { DespachoComponent } from './componentes/despacho/despacho.component';
import { GpstransportadoraComponent } from './componentes/gpstransportadora/gpstransportadora.component';
import { SeguimientoComponent } from './componentes/seguimiento/seguimiento.component';
import { BackgroundComponent } from './componentes/solicitud/background/background.component';
import { PdfComponent } from './pdf/pdf/pdf.component';

import { LoadingInterceptor } from './interceptors/loading.interceptor';
import { LoadingService } from './services/loading.service';
import { SessionExpiredComponent } from './session/session-expired/session-expired.component';
import { ListaDespachoComponent } from './componentes/despacho/lista-despacho/lista-despacho.component';
import { ListaEntradaComponent } from './componentes/entrada-material/lista-entrada/lista-entrada.component';
import { ListaSalidaComponent } from './componentes/salida-material/lista-salida/lista-salida.component';
import { AsignacionComponent } from './componentes/asignacion/asignacion.component';
import { QrLectorComponent } from './componentes/qr-lector/qr-lector.component';
import { RecepcionEnvioComponent } from './componentes/qr-lector/recepcion-envio/recepcion-envio.component';
import { ListaAsignacionComponent } from './componentes/asignacion/lista-asignacion/lista-asignacion.component';
import { ControlSeguimientoComponent } from './componentes/control-seguimiento/control-seguimiento.component';
import { IndicadoresComponent } from './componentes/indicadores/indicadores.component';
import { ModuloChoferVehiculoComponent } from './componentes/modulo-chofer-vehiculo/modulo-chofer-vehiculo.component';
import { SeguimientoViajesComponent } from './componentes/seguimiento-viajes/seguimiento-viajes.component';
import { ProgramarViajesComponent } from './componentes/programar-viajes/programar-viajes.component';
import { KardexComponent } from './componentes/kardex/kardex.component';
import { DistribucionComponent } from './componentes/distribucion/distribucion.component';
import { MarcoMultipleComponent } from './componentes/marco-multiple/marco-multiple.component';
import { MarcoMultipleOriginalComponent } from './componentes/marco-multiple-original/marco-multiple-original.component';
import { MapaIndicadorComponent } from './componentes/mapa-indicador/mapa-indicador.component';
import { GeoDepartamentosComponent } from './componentes/geo-departamentos/geo-departamentos.component';
import { RetornoComponent } from './componentes/retorno/retorno.component'; // Importar el servicio Loading


@NgModule({
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  declarations: [
    AppComponent,
    LoginComponent,
    DashboardComponent,
    FooterComponent,
    TipoMaterialComponent,
    MaterialesComponent,
    IngresoMaterialComponent,
    ClientesComponent,
    EntradasSalidasComponent,
    EntradaMaterialComponent,
    SalidaMaterialComponent,
    TransporteComponent,
    VehiculosComponent,
    ProduccionComponent,
    BarraComponent,
    NavegacionComponent,
    LandingPageComponent,
    VehiculosqrComponent,
    GpsvehiculosComponent,
    SolicitudComponent,
    DespachoComponent,
    GpstransportadoraComponent,
    SeguimientoComponent,
    BackgroundComponent,
    PdfComponent,
    SessionExpiredComponent,
    ListaDespachoComponent,
    ListaEntradaComponent,
    ListaSalidaComponent,
    AsignacionComponent,
    QrLectorComponent,
    RecepcionEnvioComponent,
    ListaAsignacionComponent,
    ControlSeguimientoComponent,
    IndicadoresComponent,
    ModuloChoferVehiculoComponent,
    SeguimientoViajesComponent,
    ProgramarViajesComponent,
    KardexComponent,
    DistribucionComponent,
    MarcoMultipleComponent,
    MarcoMultipleOriginalComponent,
    MapaIndicadorComponent,
    GeoDepartamentosComponent,
    RetornoComponent
  ],
  imports: [
    HighchartsChartModule,
    NgxGaugeModule,
    BrowserModule,
    AppRoutingModule,
    HttpClientModule,
    FormsModule,
    ZXingScannerModule,
    NgxDatatableModule,
    BrowserAnimationsModule,
    ReactiveFormsModule,
    NgxChartsModule,
    DialogModule,
    NgChartsModule,
  ],
  providers: [
    { provide: LocationStrategy, useClass: HashLocationStrategy },

    AuthService, // Proveer el servicio de autenticación
    { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true }, // Registrar el interceptor de autenticación
    LoadingService, // Proveer el servicio de carga
    { provide: HTTP_INTERCEPTORS, useClass: LoadingInterceptor, multi: true } // Registrar el interceptor de carga
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
