import { Component, OnInit } from '@angular/core';
import { IndicadoresService } from '../../services/indicadores.service';
import { MaterialService, Departamento } from '../../services/material.service';
import Swal from 'sweetalert2';
import * as L from 'leaflet';

@Component({
  selector: 'app-indicadores',
  templateUrl: './indicadores.component.html',
  styleUrls: ['./indicadores.component.css']
})
export class IndicadoresComponent implements OnInit {
  aeSeleccionado: string = '';
  listaAE: any[] = [];
  private map!: L.Map;
  private geojsonLayer!: L.GeoJSON;
  private mapInitialized = false;

  ngOnInit(): void {
    this.loadDepartamentos();
  }

  constructor(
    private indicadoresService: IndicadoresService,
    private materialService: MaterialService,
  ) {}

  selectedIndicator: any = null;
  filtro: string = '';
  mostrarIndicador = false;
  view: [number, number] = [550, 350];
  cajasCompletas: number | null = null;
  gaugeData : any[] = [];
  gaugeDataNoAsignadas : any[] = [];
  gaugeDataNoDevueltas : any[] = [];
  departamentoSalidaData: any[] = [];
  customColors: { name: string; value: string }[] = [];
  gaugeDataNoUsado : any[] = [];
  customColorsNoUsado: { name: string; value: string }[] = [];
  gaugeDataAlm : any[] = [];
  customColorsAlm: { name: string; value: string }[] = [];
  detalleDepartamental: any[] = [];
  dataResumen: any[] = [];
  cajasPorDepartamento: any[] = [];
  cajasPorDepartamentoNac: any[] = [];
  cajasPorDepartamentoLog: any[] = [];
  cajasPorDepartamentoUtca: any[] = [];
  cajasPorDepartamentoJag: any[] = [];
  cajasPorDepartamentoEmp: any[] = [];
  cajasPorDepartamentoJefeag: any[] = [];
  cajasPorDepartamentoCo: any[] = [];
  departamentosDetalle: Array<{
    departamento: string;
    deben_retornar: number;
    retornaron: number;
    devueltas: Array<{ codigo_unico_ag: string; registros: number; estado_final: string; faltantes: number; }>;
    pendientes: Array<{ codigo_unico_ag: string; registros: number; estado_final: string; faltantes: number; }>;
  }> = [];
  colorScheme = {
    domain: [
      '#9EB89E', 'rgb(251, 87, 87)', 'rgb(87, 133, 251)', 'rgb(181, 144, 216)', 'rgb(251, 232, 87)',
      '#FF9671', 'rgb(98, 77, 77)',  'rgb(217, 142, 222)'
    ]
  };

  getGradientColor(pct: number): string {
    if (pct <= 20) return '#b71c1c';
    else if (pct <= 40) return '#e57373';
    else if (pct <= 60) return '#fff176';
    else if (pct <= 80) return '#aed581';
    else return '#2e7d32';
  }

  indicators = [
    {
      id: 1,
      title: '% Pendiente por recepcionar en Produccion para el armado de cajas',
      image: 'https://images.homify.com/v1530021217/p/photo/image/2614289/verde_salvia.jpg',
      isNight: true,
      description: ' <br>Material pendiente por recepcionar para el armado de cajas hace referencia a la cantidad de insumos o componentes que aún no han sido entregados o ingresados al almacén y que son esenciales para completar el proceso de armado de cajas.  <br> <br>Este indicador permite monitorear en tiempo real el estado de los materiales requeridos, identificando posibles demoras o cuellos de botella en la cadena de suministro. Su análisis es clave para asegurar la continuidad operativa, evitar retrasos en la producción y garantizar una planificación eficiente de los recursos logísticos.',
      ecuation_image: 'assets/ecuaciones/indicador_1.png',
      data: null
    },
    {
      id: 8,
      title: 'Relación de Material Utilizado Para el armado de Cajas',
      image: 'https://images.homify.com/v1530021217/p/photo/image/2614289/verde_salvia.jpg',
      isNight: true,
      description: '<br> Relación de Material Utilizado representa la proporción de materiales efectivamente empleados en el proceso de armado de cajas respecto al total de materiales recepcionados. <br><br>Este indicador permite medir el grado de aprovechamiento de los insumos, identificando el nivel de eficiencia en su uso y ayudando a detectar posibles desperdicios o sobreconsumos. Un valor óptimo refleja una gestión logística eficiente y un buen control operativo, contribuyendo a la reducción de costos y a la mejora continua de los procesos productivos.',
      ecuation_image: 'assets/ecuaciones/indicador_4.png',
      data: null
    },
    {
      id: 15,
      title: 'Armado, envío y retorno de cajas (AG) por Departamento',
      image: 'https://images.homify.com/v1530021217/p/photo/image/2614289/verde_salvia.jpg',
      isNight: true,
      description: '<br> Armado, envío y retorno de cajas por Departamento es un indicador integral que permite visualizar y analizar el estado completo del proceso logístico en diferentes niveles geográficos y funcionales.<br> <br>  Este reporte muestra la cantidad planificada, las cajas armadas, enviadas, recepcionadas y retornadas, junto con sus porcentajes respectivos, así como las cantidades pendientes en cada etapa. Su seguimiento detallado facilita la identificación de avances, cuellos de botella y desviaciones en el flujo de materiales, optimizando la toma de decisiones para mejorar la eficiencia operativa y garantizar la entrega oportuna y correcta de los insumos a cada destino.',
      ecuation_image: 'assets/ecuaciones/indicador_4.png',
      data: null
    },
    //{
    //  id: 16,
    //  title: 'Armado de cajas (planificado vs real)',
    //  image: 'https://images.homify.com/v1530021217/p/photo/image/2614289/verde_salvia.jpg',
    //  isNight: true,
    //  description: '<br> Armado de cajas (planificado vs real) es un indicador que compara la cantidad de cajas que se tenían programadas para armar con la cantidad efectivamente ensamblada en un periodo determinado. Este análisis permite evaluar la precisión en la planificación y la eficiencia del proceso productivo, identificando desviaciones que pueden deberse a retrasos, falta de materiales o problemas operativos. <br> <br> Su monitoreo es fundamental para ajustar recursos, mejorar la gestión logística y asegurar que los objetivos de producción se cumplan de manera oportuna y efectiva. ',
    //  ecuation_image: 'assets/ecuaciones/indicador_4.png',
    //  data: null
    //},
    {
      id: 17,
      title: 'Armado, envío y retorno de Bolsas (AE) por Departamento',
      image: 'https://images.homify.com/v1530021217/p/photo/image/2614289/verde_salvia.jpg',
      isNight: true,
      description: '<br> Armado, envío y retorno de Bolsas por Departamento es un indicador integral que permite visualizar y analizar el estado completo del proceso logístico en diferentes niveles geográficos y funcionales.<br> <br>  Este reporte muestra la cantidad planificada, las cajas armadas, enviadas, recepcionadas y retornadas, junto con sus porcentajes respectivos, así como las cantidades pendientes en cada etapa. Su seguimiento detallado facilita la identificación de avances, cuellos de botella y desviaciones en el flujo de materiales, optimizando la toma de decisiones para mejorar la eficiencia operativa y garantizar la entrega oportuna y correcta de los insumos a cada destino.',
      ecuation_image: 'assets/ecuaciones/indicador_4.png',
      data: null
    },
    // {
    //   id: 2,
    //   title: 'Cajas pendientes por armar',
    //   image: 'https://images.homify.com/v1530021217/p/photo/image/2614289/verde_salvia.jpg',
    //   isNight: true,
    //   description: ' <br>Cajas pendientes por armar se refiere al número de unidades que aún no han sido ensambladas dentro del proceso logístico, a pesar de contar con parte o la totalidad de los materiales necesarios. Este indicador permite identificar el volumen de trabajo acumulado en la etapa de armado, ayudando a medir la eficiencia operativa y la capacidad de respuesta del equipo logístico.  <br> <br>Su seguimiento facilita una mejor programación de tareas, distribución del personal y cumplimiento de los tiempos de entrega establecidos.',
    //   ecuation_image: 'assets/ecuaciones/indicador_2.png',
    //   data: null
    // },
    // {
    //   id: 3,
    //   title: 'Materiales recepcionados para el armado de cajas',
    //   image: 'https://images.homify.com/v1530021217/p/photo/image/2614289/verde_salvia.jpg',
    //   isNight: true,
    //   description: ' <br>Materiales recepcionados para el armado de cajas representa la cantidad de insumos o componentes que ya han sido recibidos y registrados en el almacén, listos para ser utilizados en el proceso de ensamblaje de cajas.  <br> <br>Este indicador es fundamental para verificar la disponibilidad de materiales, asegurar la continuidad en la producción y evitar interrupciones por falta de insumos. Además, permite controlar la eficiencia en la gestión de inventarios y optimizar la planificación logística para cumplir con los tiempos de entrega.',
    //   ecuation_image: 'assets/ecuaciones/indicador_3.png',
    //   data: null
    // },
    // {
    //   id: 4,
    //   title: 'Porcentaje de Cajas armadas',
    //   image: 'https://images.homify.com/v1530021217/p/photo/image/2614289/verde_salvia.jpg',
    //   isNight: true,
    //   description: ' <br>Porcentaje de Cajas armadas mide la proporción de cajas que han sido completamente ensambladas respecto al total planificado o requerido en un periodo determinado. <br> <br> Este indicador refleja la productividad y el avance del proceso logístico, permitiendo evaluar el cumplimiento de metas y detectar posibles retrasos. Su análisis es clave para optimizar recursos, mejorar la eficiencia operativa y garantizar que los productos estén listos para su distribución en tiempo y forma.',
    //   ecuation_image: 'assets/ecuaciones/indicador_4.png',
    //   data: null
    // },
    {
      id: 18,
      title: 'Cajas Planificadas / Cajas Armadas',
      image: 'https://images.homify.com/v1530021217/p/photo/image/2614289/verde_salvia.jpg',
      isNight: true,
      description: '<br> Este indicador muestra el progreso del armado de cajas por departamento, permitiendo visualizar la cantidad planificada, las cajas efectivamente armadas y las pendientes.<br><br> El reporte ofrece un seguimiento detallado del estado de armado de cajas en cada departamento, mostrando los totales y porcentajes de cumplimiento. Esto facilita la identificación de áreas con retrasos o pendientes, optimizando la gestión logística y la planificación de recursos para asegurar que todas las cajas planificadas se completen a tiempo.',
      ecuation_image: 'assets/ecuaciones/indicador_4.png',
      data: null
    },
    {
      id: 5,
      title: 'Porcentaje de Cajas enviadas por el Logistico Nacional',
      image: 'https://images.homify.com/v1530021217/p/photo/image/2614289/verde_salvia.jpg',
      isNight: true,
      description: '<br>Porcentaje de Cajas enviadas indica la relación entre la cantidad de cajas que han sido despachadas y el total planificado para ser entregado en un periodo específico. Este indicador permite evaluar el cumplimiento del cronograma de distribución, así como la eficiencia en los procesos de despacho y transporte.  <br> <br>Un alto porcentaje refleja una gestión logística eficaz y una adecuada coordinación entre las áreas de armado, almacenamiento y distribución, asegurando que los productos lleguen a su destino final en tiempo y forma.',
      ecuation_image: 'assets/ecuaciones/indicador_4.png',
      data: null
    },
    {
      id: 6,
      title: 'Porcentaje de Cajas recepcionadas por el Logistico Departamental',
      image: 'https://images.homify.com/v1530021217/p/photo/image/2614289/verde_salvia.jpg',
      isNight: true,
      description: '<br>Porcentaje de Cajas recepcionadas representa la proporción de cajas que han sido recibidas satisfactoriamente en su destino final, en relación con el total de cajas enviadas o planificadas para la entrega. <br><br>Este indicador permite medir la efectividad del proceso logístico de transporte y recepción, así como identificar posibles incidencias durante el traslado, como demoras, pérdidas o daños. Un porcentaje alto refleja una operación logística confiable y coordinada, asegurando que los productos lleguen en buen estado y en los tiempos establecidos.',
      ecuation_image: 'assets/ecuaciones/indicador_4.png',
      data: null
    },
    {
      id: 31,
      title: 'Porcentaje de Cajas recepcionadas por el UTCA',
      image: 'https://images.homify.com/v1530021217/p/photo/image/2614289/verde_salvia.jpg',
      isNight: true,
      description: '<br>Porcentaje de Cajas recepcionadas representa la proporción de cajas que han sido recibidas satisfactoriamente en su destino final, en relación con el total de cajas enviadas o planificadas para la entrega. <br><br>Este indicador permite medir la efectividad del proceso logístico de transporte y recepción, así como identificar posibles incidencias durante el traslado, como demoras, pérdidas o daños. Un porcentaje alto refleja una operación logística confiable y coordinada, asegurando que los productos lleguen en buen estado y en los tiempos establecidos.',
      ecuation_image: 'assets/ecuaciones/indicador_4.png',
      data: null
    },
    {
      id: 12,
      title: 'Cajas recepcionadas por el Jefe de Area Agropecuaria',
      image: 'https://images.homify.com/v1530021217/p/photo/image/2614289/verde_salvia.jpg',
      isNight: true,
      description: '<br> Cajas recepcionadas por el Jefe de Área Agropecuaria hace referencia al número de cajas que han sido entregadas y formalmente recibidas por el responsable de la unidad agropecuaria en una zona determinada. Este indicador permite verificar el cumplimiento del proceso de distribución y la correcta recepción de insumos por parte de la autoridad designada. <br> <br> Su monitoreo garantiza la trazabilidad del material entregado, fortalece la transparencia en la gestión logística y permite identificar posibles inconsistencias o retrasos en la recepción a nivel operativo.',
      ecuation_image: 'assets/ecuaciones/indicador_4.png',
      data: null
    },
    {
      id: 32,
      title: 'Bolsas del Centro Operativo recepcionadas por el Jefe AG',
      image: 'https://images.homify.com/v1530021217/p/photo/image/2614289/verde_salvia.jpg',
      isNight: true,
      description: '<br> Bolsas del centro operativo recepcionadas por el Jefe AG se refiere a la cantidad de bolsas que han sido entregadas y confirmadas como recibidas por cada empadronador dentro del proceso logístico. Este indicador permite llevar un control detallado de la distribución de materiales a nivel individual, asegurando que cada empadronador cuente con los insumos necesarios para el desarrollo de sus funciones. <br> <br> Su seguimiento es esencial para garantizar la trazabilidad, la eficiencia en la entrega de recursos y el cumplimiento del cronograma operativo establecido.',
      ecuation_image: 'assets/ecuaciones/indicador_4.png',
      data: null
    },
    {
      id: 33,
      title: 'Bolsas del Jefe AG recepcionadas por el Jefe AG',
      image: 'https://images.homify.com/v1530021217/p/photo/image/2614289/verde_salvia.jpg',
      isNight: true,
      description: '<br> Bolsas recepcionadas por el Jefe ag se refiere a la cantidad de bolsas que han sido entregadas y confirmadas como recibidas por cada jefe agropecuario dentro del proceso logístico. Este indicador permite llevar un control detallado de la distribución de materiales a nivel individual, asegurando que cada empadronador cuente con los insumos necesarios para el desarrollo de sus funciones. <br> <br> Su seguimiento es esencial para garantizar la trazabilidad, la eficiencia en la entrega de recursos y el cumplimiento del cronograma operativo establecido.',
      ecuation_image: 'assets/ecuaciones/indicador_4.png',
      data: null
    },
    {
      id: 13,
      title: 'Bolsas recepcionadas por el Empadronador',
      image: 'https://images.homify.com/v1530021217/p/photo/image/2614289/verde_salvia.jpg',
      isNight: true,
      description: '<br> Bolsas recepcionadas por el Empadronador se refiere a la cantidad de bolsas que han sido entregadas y confirmadas como recibidas por cada empadronador dentro del proceso logístico. Este indicador permite llevar un control detallado de la distribución de materiales a nivel individual, asegurando que cada empadronador cuente con los insumos necesarios para el desarrollo de sus funciones. <br> <br> Su seguimiento es esencial para garantizar la trazabilidad, la eficiencia en la entrega de recursos y el cumplimiento del cronograma operativo establecido.',
      ecuation_image: 'assets/ecuaciones/indicador_4.png',
      data: null
    },
    // {
    //   id: 19,
    //   title: 'Cajas Enviadas / Cajas Recepcionadas',
    //   image: 'https://images.homify.com/v1530021217/p/photo/image/2614289/verde_salvia.jpg',
    //   isNight: true,
    //   description: '<br> Este indicador permite visualizar el estado del envío y recepción de cajas por departamento, mostrando la cantidad de cajas enviadas, recepcionadas y pendientes por recepcionar.<br><br> Proporciona un seguimiento detallado del flujo logístico de cajas, permitiendo identificar retrasos o pendientes, así como medir el cumplimiento de envíos y recepciones. Los porcentajes reflejan el avance respecto a lo planificado y lo efectivamente enviado, facilitando la toma de decisiones para garantizar la entrega oportuna y correcta de los insumos a cada destino.',
    //   ecuation_image: 'assets/ecuaciones/indicador_4.png',
    //   data: null
    // },
    {
      id: 7,
      title: 'Porcentaje de Cajas Retornadas',
      image: 'https://images.homify.com/v1530021217/p/photo/image/2614289/verde_salvia.jpg',
      isNight: true,
      description: '<br> Relación de Material Devuelto hace referencia al porcentaje o proporción de materiales que, tras ser recepcionados o utilizados parcialmente, deben ser devueltos al punto de partida que es el Logitico Nacional. <br><br> Este indicador es fundamental para evaluar la eficiencia en la gestión de insumos y el control de calidad dentro del proceso logístico. Un valor elevado puede evidenciar fallas en la adquisición, problemas con proveedores o errores en la planificación, por lo que su monitoreo permite tomar acciones correctivas y mejorar la precisión en la cadena de suministro.',
      ecuation_image: 'assets/ecuaciones/indicador_4.png',
      data: null
    },
    {
      id: 11,
      title: 'Cajas recepcionadas por Municipio',
      image: 'https://images.homify.com/v1530021217/p/photo/image/2614289/verde_salvia.jpg',
      isNight: true,
      description: '<br> Cajas recepcionadas por Municipio se refiere a la cantidad de cajas que han sido entregadas y registradas como recibidas en cada uno de los municipios establecidos como destino. <br> <br> Este indicador permite desglosar y analizar la distribución logística territorial, facilitando el seguimiento del avance por zonas geográficas. Su evaluación ayuda a identificar municipios con entregas completas, parciales o pendientes, optimizando la toma de decisiones para mejorar la cobertura, eficiencia de entrega y cumplimiento de los cronogramas establecidos en la distribución general.',
      ecuation_image: 'assets/ecuaciones/indicador_4.png',
      data: null
    },
    // {
    //   id: 14,
    //   title: '% Cajas retornadas',
    //   image: 'https://images.homify.com/v1530021217/p/photo/image/2614289/verde_salvia.jpg',
    //   isNight: true,
    //   description: '<br> % Cajas retornadas representa el porcentaje de cajas que, tras haber sido enviadas a su destino, han sido devueltas por distintas razones, como exceso de material, errores en la entrega, daños o no conformidad con lo requerido. Este indicador es clave para evaluar la eficiencia y precisión del proceso logístico, así como la calidad en la planificación y ejecución de las entregas. <br> <br> Un porcentaje elevado puede señalar fallas en la coordinación, mientras que un bajo porcentaje refleja una distribución eficaz y alineada con las necesidades del destino.',
    //   ecuation_image: 'assets/ecuaciones/indicador_4.png',
    //   data: null
    // },
    {
      id: 22,
      title: 'Envio / Recepcion % Entrega Material de Tabletas',
      image: 'https://images.homify.com/v1530021217/p/photo/image/2614289/verde_salvia.jpg',
      isNight: true,
      description: '<br>Este indicador permite visualizar el estado de envío y recepción de materiales de capacitacion por departamento, mostrando la cantidad total de ítems enviados, los pendientes de recepción y el porcentaje de cumplimiento.<br><br>Además, incorpora las últimas fechas de envío y recepción registradas para cada material, lo que facilita un seguimiento temporal del flujo logístico.<br><br>De esta manera, se puede identificar retrasos en la recepción, medir el avance respecto a lo efectivamente entregado y contar con información clave para la toma de decisiones en la distribución oportuna de los insumos.',
      ecuation_image: 'assets/ecuaciones/indicador_4.png',
      data: null
    },
    {
      id: 9,
      title: 'Porcentaje de DMC Asignadas',
      image: 'https://images.homify.com/v1530021217/p/photo/image/2614289/verde_salvia.jpg',
      isNight: true,
      description: '<br> Relación de DMC Asignadas indica el porcentaje de dispositivos móviles (DMC) que han sido correctamente asignados a los destinatarios o puntos correspondientes, en relación con el total planificado o disponible para asignación. <br> <br> Este indicador permite evaluar la efectividad en la distribución y trazabilidad de los dispositivos dentro del sistema logístico. Un alto porcentaje refleja una gestión eficiente, con adecuada coordinación entre el inventario, el control de stock y el destino final de los dispositivos, garantizando que cada unidad llegue a quien le corresponde según lo planificado.',
      ecuation_image: 'assets/ecuaciones/indicador_4.png',
      data: null
    },
    // {
    //   id: 10,
    //   title: 'Porcentaje de DMC Devueltas',
    //   image: 'https://images.homify.com/v1530021217/p/photo/image/2614289/verde_salvia.jpg',
    //   isNight: true,
    //   description: '<br> Relación de DMC No Devueltas representa el porcentaje de dispositivos móviles (DMC) que aún no han sido distribuidos o asignados a sus respectivos destinos o usuarios, en comparación con el total disponible. <br> <br>  Este indicador es clave para identificar posibles retrasos, problemas de planificación o gestión en la asignación de recursos tecnológicos. Un valor elevado puede evidenciar cuellos de botella en el proceso logístico o falta de coordinación, mientras que su seguimiento permite tomar acciones correctivas para asegurar que los dispositivos lleguen de manera oportuna y eficiente a quienes los requieren.',
    //   ecuation_image: 'assets/ecuaciones/indicador_4.png',
    //   data: null
    // },
    {
      id: 20,
      title: 'Envio / Recepcion % Entrega Indumentaria',
      image: 'https://images.homify.com/v1530021217/p/photo/image/2614289/verde_salvia.jpg',
      isNight: true,
      description: '<br>Este indicador permite visualizar el estado de envío y recepción de materiales operativos de campo por departamento, mostrando la cantidad total de ítems enviados, los pendientes de recepción y el porcentaje de cumplimiento.<br><br>Además, incorpora las últimas fechas de envío y recepción registradas para cada material, lo que facilita un seguimiento temporal del flujo logístico.<br><br>De esta manera, se puede identificar retrasos en la recepción, medir el avance respecto a lo efectivamente entregado y contar con información clave para la toma de decisiones en la distribución oportuna de los insumos.',
      ecuation_image: 'assets/ecuaciones/indicador_4.png',
      data: null
    },
    {
      id: 21,
      title: 'Envio / Recepcion % Entrega Material de Capacitacion',
      image: 'https://images.homify.com/v1530021217/p/photo/image/2614289/verde_salvia.jpg',
      isNight: true,
      description: '<br>Este indicador permite visualizar el estado de envío y recepción de materiales de capacitacion por departamento, mostrando la cantidad total de ítems enviados, los pendientes de recepción y el porcentaje de cumplimiento.<br><br>Además, incorpora las últimas fechas de envío y recepción registradas para cada material, lo que facilita un seguimiento temporal del flujo logístico.<br><br>De esta manera, se puede identificar retrasos en la recepción, medir el avance respecto a lo efectivamente entregado y contar con información clave para la toma de decisiones en la distribución oportuna de los insumos.',
      ecuation_image: 'assets/ecuaciones/indicador_4.png',
      data: null
    },
    {
      id: 23,
      title: 'Envio / Recepcion % Entrega Material GPS',
      image: 'https://images.homify.com/v1530021217/p/photo/image/2614289/verde_salvia.jpg',
      isNight: true,
      description: '<br>Este indicador permite visualizar el estado de envío y recepción de materiales de capacitacion por departamento, mostrando la cantidad total de ítems enviados, los pendientes de recepción y el porcentaje de cumplimiento.<br><br>Además, incorpora las últimas fechas de envío y recepción registradas para cada material, lo que facilita un seguimiento temporal del flujo logístico.<br><br>De esta manera, se puede identificar retrasos en la recepción, medir el avance respecto a lo efectivamente entregado y contar con información clave para la toma de decisiones en la distribución oportuna de los insumos.',
      ecuation_image: 'assets/ecuaciones/indicador_4.png',
      data: null
    },
    {
      id: 24,
      title: 'Envio / Recepcion % Entrega Material de Difusion y Comunicacion',
      image: 'https://images.homify.com/v1530021217/p/photo/image/2614289/verde_salvia.jpg',
      isNight: true,
      description: '<br>Este indicador permite visualizar el estado de envío y recepción de materiales de capacitacion por departamento, mostrando la cantidad total de ítems enviados, los pendientes de recepción y el porcentaje de cumplimiento.<br><br>Además, incorpora las últimas fechas de envío y recepción registradas para cada material, lo que facilita un seguimiento temporal del flujo logístico.<br><br>De esta manera, se puede identificar retrasos en la recepción, medir el avance respecto a lo efectivamente entregado y contar con información clave para la toma de decisiones en la distribución oportuna de los insumos.',
      ecuation_image: 'assets/ecuaciones/indicador_4.png',
      data: null
    },
    // {
    //   id: 25,
    //   title: 'Envio / Recepcion % Entrega Material Logistico',
    //   image: 'https://images.homify.com/v1530021217/p/photo/image/2614289/verde_salvia.jpg',
    //   isNight: true,
    //   description: '<br>Este indicador permite visualizar el estado de envío y recepción de materiales de capacitacion por departamento, mostrando la cantidad total de ítems enviados, los pendientes de recepción y el porcentaje de cumplimiento.<br><br>Además, incorpora las últimas fechas de envío y recepción registradas para cada material, lo que facilita un seguimiento temporal del flujo logístico.<br><br>De esta manera, se puede identificar retrasos en la recepción, medir el avance respecto a lo efectivamente entregado y contar con información clave para la toma de decisiones en la distribución oportuna de los insumos.',
    //   ecuation_image: 'assets/ecuaciones/indicador_4.png',
    //   data: null
    // },
    {
      id: 26,
      title: 'Envio / Recepcion % Entrega Material de Cartografia',
      image: 'https://images.homify.com/v1530021217/p/photo/image/2614289/verde_salvia.jpg',
      isNight: true,
      description: '<br>Este indicador permite visualizar el estado de envío y recepción de materiales de capacitacion por departamento, mostrando la cantidad total de ítems enviados, los pendientes de recepción y el porcentaje de cumplimiento.<br><br>Además, incorpora las últimas fechas de envío y recepción registradas para cada material, lo que facilita un seguimiento temporal del flujo logístico.<br><br>De esta manera, se puede identificar retrasos en la recepción, medir el avance respecto a lo efectivamente entregado y contar con información clave para la toma de decisiones en la distribución oportuna de los insumos.',
      ecuation_image: 'assets/ecuaciones/indicador_4.png',
      data: null
    },
    {
      id: 27,
      title: 'Envio / Recepcion % Entrega Material de Informatica',
      image: 'https://images.homify.com/v1530021217/p/photo/image/2614289/verde_salvia.jpg',
      isNight: true,
      description: '<br>Este indicador permite visualizar el estado de envío y recepción de materiales de Informatica por departamento, mostrando la cantidad total de ítems enviados, los pendientes de recepción y el porcentaje de cumplimiento.<br><br>Además, incorpora las últimas fechas de envío y recepción registradas para cada material, lo que facilita un seguimiento temporal del flujo logístico.<br><br>De esta manera, se puede identificar retrasos en la recepción, medir el avance respecto a lo efectivamente entregado y contar con información clave para la toma de decisiones en la distribución oportuna de los insumos.',
      ecuation_image: 'assets/ecuaciones/indicador_4.png',
      data: null
    },
    // {
    //   id: 28,
    //   title: 'Envio / Recepcion % Entrega Material de Tematica',
    //   image: 'https://images.homify.com/v1530021217/p/photo/image/2614289/verde_salvia.jpg',
    //   isNight: true,
    //   description: '<br>Este indicador permite visualizar el estado de envío y recepción de materiales de capacitacion por departamento, mostrando la cantidad total de ítems enviados, los pendientes de recepción y el porcentaje de cumplimiento.<br><br>Además, incorpora las últimas fechas de envío y recepción registradas para cada material, lo que facilita un seguimiento temporal del flujo logístico.<br><br>De esta manera, se puede identificar retrasos en la recepción, medir el avance respecto a lo efectivamente entregado y contar con información clave para la toma de decisiones en la distribución oportuna de los insumos.',
    //   ecuation_image: 'assets/ecuaciones/indicador_4.png',
    //   data: null
    // },
    // {
    //   id: 29,
    //   title: 'Envio / Recepcion % Entrega Material de Operativo de Campo',
    //   image: 'https://images.homify.com/v1530021217/p/photo/image/2614289/verde_salvia.jpg',
    //   isNight: true,
    //   description: '<br>Este indicador permite visualizar el estado de envío y recepción de materiales de operativo de campo por departamento, mostrando la cantidad total de ítems enviados, los pendientes de recepción y el porcentaje de cumplimiento.<br><br>Además, incorpora las últimas fechas de envío y recepción registradas para cada material, lo que facilita un seguimiento temporal del flujo logístico.<br><br>De esta manera, se puede identificar retrasos en la recepción, medir el avance respecto a lo efectivamente entregado y contar con información clave para la toma de decisiones en la distribución oportuna de los insumos.',
    //   ecuation_image: 'assets/ecuaciones/indicador_4.png',
    //   data: null
    // },
  ];

  getCantidadAG(nombre: string): number {
    const item = this.dataResumen?.find(i => i.nombre_de_material === nombre);
    return item ? item.cantidad_ag : 0;
  }

  getCantidadAE(nombre: string): number {
    const item = this.dataResumen?.find(i => i.nombre_de_material === nombre);
    return item ? item.cantidad_ae : 0;
  }

  get indicadoresFiltrados() {
      const filtroNormalizado = this.filtro.toLowerCase();
      return this.indicators.filter(ind =>
        ind.title.toLowerCase().includes(filtroNormalizado)
      );
  }

  tabletsPorPersona: any[] = [];
  departamentoData: any[] = [];
  tabletsPorDepto : any[] = [];
  cantidad_cajas_devueltas: number = 0;
  cantidad_cajas_faltantes: number = 0;
  cajasDetalle: any[] = [];
  cajasArmadas: any[] = [];
  cajasPlanificadas: any[] = [];
  cajasRecepcionadas: any[] = [];
  cajasEnviadas: any[] = [];
  cajasPendientesPorRecepcionar: any[] = [];
  cajasPendientesPorArmar: any[] = [];
  detalleMateriales: any[] = [];
  cajas: any[] = [];
  cajasPendientes: any[] = [];
  maxFilas: any[] = [];
  resumen: any;
  resumen_material: any;

  selectIndicator(indicator: any) {
    this.selectedIndicator = indicator;
    this.mostrarIndicador = true;
    this.gaugeData  = [];
    this.customColors = [];
    this.cajasCompletas = null;

    switch (indicator.id) {
    case 1:
      this.indicadoresService.getIndicador1().subscribe((data: any) => {
        this.cajasCompletas = data.totalMaterialesUnicos;
        this.gaugeData = [
          {
            name: '% UTILIZADO PARA EL ARMADO DE CAJAS',
            value: data.resumenGeneral.porcentaje_usado
          }
        ];
        this.customColors = [
          {
            name: '% UTILIZADO PARA EL ARMADO DE CAJAS',
            value: '#28a745'
          }
        ];
        this.gaugeDataNoUsado = [
          {
            name: '% PENDIENTE POR UTILIZAR PARA EL ARMADO DE CAJAS',
            value: data.resumenGeneral.porcentaje_no_usado
          }
        ];
        this.customColorsNoUsado = [
          {
            name: '% PENDIENTE POR UTILIZAR PARA EL ARMADO DE CAJAS',
            value: '#dc3545'
          }
        ];
        this.gaugeDataAlm = [
          {
            name: '% RECEPCIONADO EN EL ALMACEN NACIONAL',
            value: data.resumenGeneral.suma_porcentajes
          }
        ];
        this.customColorsAlm = [
          {
            name: '% RECEPCIONADO EN EL ALMACEN NACIONAL',
            value: '#3c60badd'
          }
        ];
        this.resumenGeneral = data.resumenGeneral;
        this.resumenPorContenedor = data.resumenPorContenedor;
        this.materialesDetalle = [];
        Object.keys(data.resumenPorContenedor).forEach((key: any) => {
          const contenedor: any = data.resumenPorContenedor[key];
          contenedor.materiales.forEach((mat: any) => {
            this.materialesDetalle.push({
              ...mat,
              contenedor: key,
              porcentaje_usado: contenedor.porcentaje_usado,
              porcentaje_no_usado: contenedor.porcentaje_no_usado
            });
          });
        });
        this.resumenContenedoresKeys = Object.keys(data.resumenPorContenedor);
      });
    break;

    case 2:
        this.indicadoresService.getIndicador2().subscribe(data => {
          this.cajas = data.cajas.filter((c: any) => c.estado_caja === 'ARMADA');
          this.cajasPendientes = data.cajas.filter((c: any) => c.estado_caja === 'PENDIENTE');
          this.maxFilas = Array(Math.max(this.cajas.length, this.cajasPendientes.length));
          this.cajasCompletas = data.cantidad_cajas_pendientes;
          this.gaugeData = [{
            name: data.nombre_indicador || 'Porcentaje general de Cajas pendientes por armar',
            value: data.porcentaje_general_pendientes
          }];
          this.customColors = this.gaugeData.map((item: any, index: number) => ({
            name: item.name,
            value: this.colorScheme.domain[index % this.colorScheme.domain.length],
          }));
          this.departamentoData = data.porcentaje_pendientes_departamento.map((item: any) => ({
              name: item.nombre_departamento,
              value: parseFloat(item.porcentaje_pendientes),
            }));
          });
      break;

      case 3:
        this.indicadoresService.getIndicador3().subscribe(data => {
          this.cajasCompletas = data.total_general;
          this.materialesRecepcionados = data.materiales.filter((m: any) => m.estado === "RECEPCIONADO");
          this.materialesPendientes = data.materiales.filter((m: any) => m.estado === "PENDIENTE");
          this.maxFilas = Array(Math.max(this.materialesRecepcionados.length, this.materialesPendientes.length)).fill(0);
          this.gaugeData = [{
            name: data.nombre_indicador || 'Porcentaje general de materiales recepcionados',
            value: data.porcentaje_general_avance
          }];
          this.customColors = [{
            name: data.nombre_indicador || 'Porcentaje general de materiales recepcionados',
            value: this.getGradientColor(data.porcentaje_general_avance),
          }];
        });
      break;

      case 4:
        this.indicadoresService.getIndicador4().subscribe(data => {
          const resumen = data.resumen;
          this.resumen = resumen;
          this.cajasCompletas = resumen.cajas_planificadas ?? 0;
          this.gaugeData = [{
            name: resumen.nombre,
            value: resumen.porcentaje_armadas,
          }];
          this.customColors = [{
            name: resumen.nombre,
            value: this.getGradientColor(resumen.porcentaje_armadas),
          }];
          this.departamentoData = data.detalle_departamental.map((d: any) => ({
            name: d.nombre_departamento,
            value: parseFloat(d.porcentaje_armadas),
          }));
        });
      break;

    case 5:
      this.indicadoresService.getIndicador5().subscribe(data => {
        const resumen = data.resumen;
        this.resumen = resumen;
        this.cajasCompletas = resumen.cajas_planificadas ?? 0;
        this.gaugeData = [{
          name: resumen.nombre,
          value: resumen.porcentaje_enviadas,
        }];
        this.customColors = [{
          name: resumen.nombre,
          value: this.getGradientColor(resumen.porcentaje_enviadas),
        }];
        this.departamentoData = data.detalle_departamental.map((d: any) => ({
          name: d.nombre_departamento,
          value: parseFloat(d.porcentaje_enviadas),
        }));
          this.cajasPorDepartamentoNac = data.detalle_departamental.map((d: any) => ({
            nombre_departamento: d.nombre_departamento,
            enviadas: d.enviadas.map((c: string) => ({ ag_unico: c })),
            pendientes: d.no_enviadas.map((c: string) => ({ ag_unico: c })),
          }));
      });
    break;

    case 6:
      this.indicadoresService.getIndicador6().subscribe(data => {
        this.resumenGeneral = data.resumen;
        this.cajasCompletas = data.resumen.cajas_recepcionadas;
        this.gaugeData = [
          {
            name: `${data.resumen.nombre} (${data.resumen.porcentaje_avance.toFixed(2)}%)`,
            value: data.resumen.porcentaje_avance,
          }
        ];
        this.customColors = [
          {
            name: `${data.resumen.nombre} (${data.resumen.porcentaje_avance.toFixed(2)}%)`,
            value: this.getGradientColor(data.resumen.porcentaje_avance),
          }
        ];
        this.departamentoData = data.detalle_departamental.map((item: any) => ({
          name: `${item.nombre_departamento} (${item.porcentaje_avance.toFixed(2)}%)`,
          value: item.porcentaje_avance,
        }));
        this.cajasPorDepartamentoLog = data.detalle_departamental.map((item: any) => ({
          nombre_departamento: item.nombre_departamento,
          recepcionadas: item.recepcionadas.map((c: string) => ({ ag_unico: c })),
          pendientes: item.no_recepcionadas.map((c: string) => ({ ag_unico: c })),
        }));
      });
    break;

    case 31:
      this.indicadoresService.getIndicador31().subscribe(data => {
        this.resumenGeneral = data.resumen;
        this.cajasCompletas = data.resumen.cajas_recepcionadas;
        this.gaugeData = [
          {
            name: `${data.resumen.nombre} (${data.resumen.porcentaje_avance.toFixed(2)}%)`,
            value: data.resumen.porcentaje_avance,
          }
        ];
        this.customColors = [
          {
            name: `${data.resumen.nombre} (${data.resumen.porcentaje_avance.toFixed(2)}%)`,
            value: this.getGradientColor(data.resumen.porcentaje_avance),
          }
        ];
        this.departamentoData = data.detalle_departamental.map((item: any) => ({
          name: `${item.nombre_departamento} (${item.porcentaje_avance.toFixed(2)}%)`,
          value: item.porcentaje_avance,
        }));
        this.cajasPorDepartamentoUtca = data.detalle_departamental.map((item: any) => ({
          nombre_departamento: item.nombre_departamento,
          recepcionadas: item.recepcionadas.map((c: string) => ({ ag_unico: c })),
          pendientes: item.no_recepcionadas.map((c: string) => ({ ag_unico: c })),
        }));
      });
    break;

    case 32:
      this.indicadoresService.getIndicador32().subscribe(data => {
        this.resumenGeneral = data.resumen;
        this.cajasCompletas = data.resumen.cajas_recepcionadas;
        this.gaugeData = [
          {
            name: `${data.resumen.nombre} (${data.resumen.porcentaje_avance.toFixed(2)}%)`,
            value: data.resumen.porcentaje_avance,
          }
        ];
        this.customColors = [
          {
            name: `${data.resumen.nombre} (${data.resumen.porcentaje_avance.toFixed(2)}%)`,
            value: this.getGradientColor(data.resumen.porcentaje_avance),
          }
        ];
        this.departamentoData = data.detalle_departamental.map((item: any) => ({
          name: `${item.nombre_departamento} (${item.porcentaje_avance.toFixed(2)}%)`,
          value: item.porcentaje_avance,
        }));
        this.cajasPorDepartamentoCo = data.detalle_departamental.map((item: any) => ({
          nombre_departamento: item.nombre_departamento,
          recepcionadas: item.recepcionadas.map((c: string) => ({ ag_unico: c })),
          pendientes: item.no_recepcionadas.map((c: string) => ({ ag_unico: c })),
        }));
      });
    break;

    case 33:
      this.indicadoresService.getIndicador33().subscribe(data => {
        this.resumenGeneral = data.resumen;
        this.cajasCompletas = data.resumen.cajas_recepcionadas;
        this.gaugeData = [
          {
            name: `${data.resumen.nombre} (${data.resumen.porcentaje_avance.toFixed(2)}%)`,
            value: data.resumen.porcentaje_avance,
          }
        ];
        this.customColors = [
          {
            name: `${data.resumen.nombre} (${data.resumen.porcentaje_avance.toFixed(2)}%)`,
            value: this.getGradientColor(data.resumen.porcentaje_avance),
          }
        ];
        this.departamentoData = data.detalle_departamental.map((item: any) => ({
          name: `${item.nombre_departamento} (${item.porcentaje_avance.toFixed(2)}%)`,
          value: item.porcentaje_avance,
        }));
        this.cajasPorDepartamentoJefeag = data.detalle_departamental.map((item: any) => ({
          nombre_departamento: item.nombre_departamento,
          recepcionadas: item.recepcionadas.map((c: string) => ({ ag_unico: c })),
          pendientes: item.no_recepcionadas.map((c: string) => ({ ag_unico: c })),
        }));
      });
    break;

    case 7:
      this.indicadoresService.getIndicador7().subscribe(data => {
        const resumen = data.resumen as Array<{
          nombre: string;
          cantidad_cajas_devueltas?: number;
          cantidad_cajas_faltantes?: number;
          porcentaje: number;
        }>;
        const detalle = data.detalle as Array<{
          codigo_unico_ag: string;
          registros: number;
          estado_final: string;
          faltantes: number;
          departamento: string;
        }>;
        this.cajasCompletas = detalle.length;
        const devueltas = resumen.find(item => item.nombre === 'Cajas Devueltas');
        const faltantes = resumen.find(item => item.nombre === 'Cajas Faltantes');
        this.cantidad_cajas_devueltas = devueltas?.cantidad_cajas_devueltas ?? 0;
        this.cantidad_cajas_faltantes = faltantes?.cantidad_cajas_faltantes ?? 0;
        if (devueltas) {
          this.gaugeData = [{
            name: `${devueltas.nombre} (${devueltas.porcentaje.toFixed(2)}%)`,
            value: devueltas.porcentaje,
          }];
          this.customColors = [{
            name: `${devueltas.nombre} (${devueltas.porcentaje.toFixed(2)}%)`,
            value: this.colorScheme.domain[0],
          }];
        }
        if (faltantes) {
          this.gaugeDataNoDevueltas = [{
            name: `${faltantes.nombre} (${faltantes.porcentaje.toFixed(2)}%)`,
            value: faltantes.porcentaje,
          }];
          this.customColorsNoUsado = [{
            name: `${faltantes.nombre} (${faltantes.porcentaje.toFixed(2)}%)`,
            value: this.colorScheme.domain[1],
          }];
        }
        this.departamentoData = (data.porcentaje_por_departamento || []).map((dep: any) => ({
          name: dep.departamento,
          value: dep.porcentaje_devueltas
        }));
        this.departamentosDetalle = (data.retorno_por_departamento || []).map((dep: any) => {
          const cajasDepartamento = detalle.filter(c => c.departamento === dep.departamento);
          return {
            departamento: dep.departamento,
            deben_retornar: dep.deben_retornar,
            retornaron: dep.retornaron,
            devueltas: cajasDepartamento.filter(c => c.faltantes === 0),
            pendientes: cajasDepartamento.filter(c => c.faltantes > 0)
          };
        });
      });
    break;

      case 8:
        this.indicadoresService.getIndicador8().subscribe(data => {
          this.cajasCompletas = (data.AG?.length || 0) + (data.AE?.length || 0);
          this.resumen = data;
          const materialesMap: any = {};
          (data.AG || []).forEach((mat: any) => {
            materialesMap[mat.id_material] = {
              nombre_de_material: mat.nombre_de_material,
              cantidad_ag: mat.cantidad_usada,
              cantidad_ae: 0
            };
          });
          (data.AE || []).forEach((mat: any) => {
            if (materialesMap[mat.id_material]) {
              materialesMap[mat.id_material].cantidad_ae = mat.cantidad_usada;
            } else {
              materialesMap[mat.id_material] = {
                nombre_de_material: mat.nombre_de_material,
                cantidad_ag: 0,
                cantidad_ae: mat.cantidad_usada
              };
            }
          });
          this.resumen_material = Object.values(materialesMap);
          const gaugeValue = data.gauge && data.gauge.length > 0 ? data.gauge[0].value : 0;
          this.gaugeData = [
            {
              name: `${data.nombre_indicador} (${gaugeValue.toFixed(2)}%)`,
              value: gaugeValue
            }
          ];
          this.customColors = [
            {
              name: `${data.nombre_indicador} (${gaugeValue.toFixed(2)}%)`,
              value: this.getGradientColor(gaugeValue),
            }
          ];
          this.departamentoData = Object.keys(data.por_departamento).map(depto => ({
            name: depto,
            value: data.por_departamento[depto].porcentaje
          }));
        });
      break;

      case 9:
        this.indicadoresService.getIndicador9().subscribe(data => {
          this.cajasCompletas      = data.totales.tablets_registradas;
          this.tablets_registradas = data.totales.tablets_registradas;
          this.tablets_asignadas   = data.totales.tablets_asignadas;
          this.tablets_utilizadas  = data.totales.tablets_utilizadas;
          this.tablets_devueltas   = data.totales.tablets_devueltas;
          this.tablets_disponibles = data.totales.tablets_disponibles;
          this.listadoAsignadas    = data.listado_tablets_asignadas;
          this.listadoNoAsignadas  = data.listado_tablets_no_asignadas;
          this.listadoDevueltas    = data.listado_tablets_devueltas;
          this.listadoTotal = [
            ...data.listado_tablets_asignadas.map((t: any) => ({ ...t, asignado: true })),
            ...data.listado_tablets_no_asignadas.map((t: any) => ({ ...t, asignado: false })),
            ...data.listado_tablets_devueltas.map((t: any) => ({ ...t, asignado: true }))
          ];
          this.maxLength = Math.max(this.listadoAsignadas.length, this.listadoNoAsignadas.length);
          this.gaugeData = [{
            name: data.totales.nombre,
            value: parseFloat(data.totales.porcentaje_asignadas)
          }];
          this.customColors = [{
            name: data.totales.nombre,
            value: this.getGradientColor(data.totales.porcentaje_asignadas)
          }];
          this.gaugeDataNoAsignadas = [{
            name: 'Porcentaje no asignadas',
            value: parseFloat(data.totales.porcentaje_no_asignadas)
          }];
          this.customColorsNoUsado = [{
            name: 'Porcentaje no asignadas',
            value: this.getGradientColor(data.totales.porcentaje_no_asignadas)
          }];
          this.departamentoData = data.tablets_por_departamento.map((d: any) => ({
            name: d.departamento,
            value: parseFloat(d.porcentaje_asignadas)
          }));
          this.tabletsPorPersona = data.tablets_por_persona;
          this.tabletsPorDepto = this.tabletsPorPersona.reduce((acc: any, persona: any) => {
            const depto = persona.departamento || 'SIN DEPARTAMENTO';
            if (!acc[depto]) {
              acc[depto] = { personas: [], total: 0 };
            }
            const cantidad = Number(persona.cantidad_tablets_asignadas) || 0;
            acc[depto].personas.push(persona);
            acc[depto].total += cantidad;
            return acc;
          }, {});
          this.departamentoSalidaData = data.reporte_asignacion_vs_salida.map((dep: any) => {
            const totalSalidas = parseInt(dep.total_salidas, 10);
            const totalAsignadas = parseInt(dep.total_asignadas, 10);
            const porcentaje = totalSalidas > 0 ? (totalAsignadas / totalSalidas) * 100 : 0;
            return {
              name: dep.departamento,
              value: parseFloat(porcentaje.toFixed(2))
            };
          });
        });
      break;

      case 10:
        this.indicadoresService.getIndicador10().subscribe(data => {
          this.total_asignadas = data.totales.total_asignadas;
          this.devueltas = data.totales.devueltas;
          this.pendientes = data.totales.pendientes;
          this.listadoPendientes = data.listado_pendientes;
          this.listadoDevueltas = data.listado_devueltas;
          this.listadoTotal = [
            ...data.listado_pendientes.map((t: any) => ({ ...t, asignado: true })),
            ...data.listado_devueltas.map((t: any) => ({ ...t, asignado: false }))
          ];
          this.maxLength = Math.max(this.listadoPendientes.length, this.listadoDevueltas.length);
          this.gaugeData = [{
            name: data.totales.nombre,
            value: parseFloat(data.totales.porcentaje_devueltas)
          }];
          this.customColors = [{
            name: data.totales.nombre,
            value: this.getGradientColor(data.totales.porcentaje_devueltas)
          }];
        });
      break;

        case 11:
          this.indicadoresService.getIndicador11().subscribe(data => {
            this.cajas_planificadas = data.cajas_planificadas;
            this.cajas_recepcionadas = data.cajas_recepcionadas;
            this.cajas_pendientes = data.cajas_pendientes;
            this.cajasCompletas = data.cajas_recepcionadas;
            this.gaugeData = [
              {
                name: `${data.resumen} (${data.porcentaje_general_municipio.toFixed(2)}%)`,
                value: data.porcentaje_general_municipio
              }
            ];
            this.customColors = [
              {
                name: `${data.resumen} (${data.porcentaje_general_municipio.toFixed(2)}%)`,
                value: this.getGradientColor(data.porcentaje_general_municipio)
              }
            ];
            this.departamentoData = data.datos.map((item: any) => ({
              name: `${item.municipio} (${item.porcentaje_avance.toFixed(2)}%)`,
              value: item.porcentaje_avance
            }));
          });
        break;

        case 12:
            this.indicadoresService.getIndicador12().subscribe(data => {
            this.resumenGeneral = data.resumen;
            this.cajasCompletas = data.resumen.cajas_recepcionadas;
            this.gaugeData = [
              {
                name: `${data.resumen.nombre} (${data.resumen.porcentaje_avance.toFixed(2)}%)`,
                value: data.resumen.porcentaje_avance,
              }
            ];
            this.customColors = [
              {
                name: `${data.resumen.nombre} (${data.resumen.porcentaje_avance.toFixed(2)}%)`,
                value: this.getGradientColor(data.resumen.porcentaje_avance),
              }
            ];
            this.departamentoData = data.detalle_departamental.map((item: any) => ({
              name: `${item.nombre_departamento} (${item.porcentaje_avance.toFixed(2)}%)`,
              value: item.porcentaje_avance,
            }));
            this.cajasPorDepartamentoJag = data.detalle_departamental.map((item: any) => ({
              nombre_departamento: item.nombre_departamento,
              recepcionadas: item.recepcionadas.map((c: string) => ({ ag_unico: c })),
              pendientes: item.no_recepcionadas.map((c: string) => ({ ag_unico: c })),
            }));
          });
          break;

        case 13:
          this.indicadoresService.getIndicador13().subscribe(data => {
            this.resumenGeneral = data.resumen;
            this.cajasCompletas = data.resumen.bolsas_recepcionadas;
            this.gaugeData = [
              {
                name: `${data.resumen.nombre} (${data.resumen.porcentaje_avance.toFixed(2)}%)`,
                value: data.resumen.porcentaje_avance,
              }
            ];
            this.customColors = [
              {
                name: `${data.resumen.nombre} (${data.resumen.porcentaje_avance.toFixed(2)}%)`,
                value: this.getGradientColor(data.resumen.porcentaje_avance),
              }
            ];
            this.departamentoData = data.detalle_departamental.map((item: any) => ({
              name: `${item.nombre_departamento} (${item.porcentaje_avance.toFixed(2)}%)`,
              value: item.porcentaje_avance,
            }));
            this.cajasPorDepartamentoEmp= data.detalle_departamental.map((item: any) => ({
              nombre_departamento: item.nombre_departamento,
              recepcionadas: item.recepcionadas.map((c: string) => ({ ae_unico: c })),
              pendientes: item.no_recepcionadas.map((c: string) => ({ ae_unico: c })),
            }));
          });
        break;

        case 14:
          this.indicadoresService.getIndicador14().subscribe(data => {
            const retorno = data.resumen.find((r: any) => r.nombre === 'Cajas Retornadas')!;
            this.cajasCompletas = retorno.cantidad;
            this.gaugeData = [
              {
                name: `${retorno.nombre} (${retorno.porcentaje.toFixed(2)}%)`,
                value: retorno.porcentaje
              }
            ];
            this.customColors = [
              {
                name: `${retorno.nombre} (${retorno.porcentaje.toFixed(2)}%)`,
                value: this.getGradientColor(retorno.porcentaje)
              }
            ];
            this.departamentoData = data.detalle_departamental.map((item: any) => ({
              name: `${item.departamento} (${item.porcentaje_retorno.toFixed(2)}%)`,
              value: item.porcentaje_retorno
            }));
          });
        break;

        case 15:
          this.indicadoresService.getIndicador15().subscribe(data => {
            if (!data?.detalle_departamental) {
              console.error('No se recibió detalle_departamental en el Indicador 15:', data);
              return;
            }
            this.detalleDepartamental = data.detalle_departamental;
            this.totalesIndicador15 = data.totales;
          });
          this.indicadoresService.getIndicador30().subscribe(data => {
            if (!data?.datos) {
              console.error('No se recibió datos en el Indicador 30:', data);
              return;
            }
            this.planificacionArmado = data.datos;
            this.planificacionArmado.sort((a, b) => new Date(a.fecha).getTime() - new Date(b.fecha).getTime());
            this.lineChartData = [
              {
                name: '% Cajas Armadas',
                series: this.planificacionArmado.map(item => ({
                  name: new Date(item.fecha).toLocaleDateString(), // eje X
                  value: item.porcentaje_armado ?? 0              // eje Y
                }))
              }
            ];
          });
        break;

        case 17:
          this.indicadoresService.getIndicador17().subscribe(data => {
            if (!data?.detalle_departamental_ae) {
              console.error('No se recibió detalle_departamental en el Indicador 17:', data);
              return;
            }
            this.detalleDepartamentalae = data.detalle_departamental_ae;
            this.totalesIndicador17 = data.totales_ae;
          });
        break;

        case 18:
          this.indicadoresService.getIndicador18().subscribe((data: any) => {
            const resumen = data?.totales ?? {};
            this.resumen = resumen;
            this.cajasCompletas = resumen?.cajas_planificadas ?? 0;
            this.cajasPlanificadas = resumen?.cajas_planificadas ?? 0;
            this.cajasArmadas = resumen?.cajas_armadas ?? 0;
            this.cajasPendientesPorArmar = resumen?.cajas_pendientes ?? 0;
            const pctTotal = Number(resumen?.porcentaje_armadas ?? 0);
            this.gaugeData = [{
              name: data?.nombre ?? '',
              value: pctTotal,
            }];
            this.customColors = [{
              name: data?.nombre ?? '',
              value: this.getGradientColor(pctTotal),
            }];
            this.departamentoData = (data?.detalle_departamental ?? []).map((d: any) => ({
              name: d.nombre_departamento,
              value: Number(d.porcentaje_armadas ?? 0),
            }));
            const pctPendientes = Number(resumen?.porcentaje_pendientes ?? 0);
            this.gaugeDataPendientes = [{
              name: 'Porcentaje de Cajas Pendientes',
              value: pctPendientes
            }];
            this.customColorsPendientes = [{
              name: 'Porcentaje de Cajas Pendientes',
              value: this.getGradientColor(pctPendientes)
            }];
            this.indicadoresService.getIndicador2().subscribe((data2: any) => {
              const agrupado = data2.cajas.reduce((acc: any, caja: any) => {
                const depto = caja.nombre_departamento;
                if (!acc[depto]) {
                  acc[depto] = {
                    nombre_departamento: depto,
                    armadas: [],
                    pendientes: []
                  };
                }
                if (caja.estado_caja === 'ARMADA') {
                  acc[depto].armadas.push(caja);
                } else {
                  acc[depto].pendientes.push(caja);
                }
                return acc;
              }, {});
              this.cajasPorDepartamento = Object.values(agrupado).map((d: any) => ({
                ...d,
                maxFilas: Array(Math.max(d.armadas.length, d.pendientes.length))
              }));
            });
          });
        break;

      case 19:
        this.indicadoresService.getIndicador19().subscribe((data: any) => {
          const resumen = data?.totales ?? {};
          this.resumen = resumen;
          this.cajasCompletas = resumen?.cajas_enviadas ?? 0;
          this.cajasRecepcionadas = resumen?.cajas_recepcionadas ?? 0;
          this.cajasEnviadas = resumen?.cajas_enviadas ?? 0;
          this.cajasPendientesPorRecepcionar = resumen?.cajas_pendientes_recepcionar ?? 0;
          const pctTotal = Number(resumen?.porcentaje_recepcionadas ?? 0);
          this.gaugeData = [{
            name: data?.nombre ?? '',
            value: pctTotal,
          }];
          this.customColors = [{
            name: data?.nombre ?? '',
            value: this.getGradientColor(pctTotal),
          }];
          this.departamentoData = (data?.detalle_departamental ?? []).map((d: any) => ({
            name: d.nombre_departamento,
            value: Number(d.porcentaje_recepcionadas ?? 0),
          }));
        });
      break;

    case 20:
      this.cargarIndicador20();
    break;

    case 21:
      this.cargarIndicador21();
    break;

    case 22:
      this.cargarIndicador22();
    break;

    case 23:
      this.cargarIndicador23();
    break;

    case 24:
      this.cargarIndicador24();
    break;

    case 25:
      this.cargarIndicador25();
    break;

    case 26:
      this.cargarIndicador26();
    break;

    case 27:
      this.cargarIndicador27();
    break;

    case 28:
      this.cargarIndicador28();
    break;

    case 29:
      this.cargarIndicador29();
    break;

      default:
        this.gaugeData  = [];
        this.customColors = [];
        this.cajasCompletas = null;
        break;
    }
  }

  lineChartData: any[] = [];
  lineChartView: [number, number] = [900, 400];
  gaugeDataPendientes: any[] = [];
  customColorsPendientes: any[] = [];
  listadoTotal: Array<{ nombre_de_material: string; asignado: boolean }> = [];
  maxLength: number = 0;
  detalleDepartamentalae: any[] = [];
  resumenGeneral: any;
  totalesIndicador15: any;
  totalesIndicador17: any;
  materialesDetalle: any[] = [];
  cajas_planificadas: number = 0;
  cajas_recepcionadas: number = 0;
  cajas_pendientes: number = 0;
  cajas_escaneadas: number = 0;
  bolsas_planificadas: number = 0;
  bolsas_escaneadas: number = 0;
  bolsas_pendientes: number = 0;
  nombreIndicador: string = '';
  porcentajeAvanceGeneral: number = 0;
  materialesRecepcionados: any[] = [];
  materialesPendientes: any[] = [];
  resumenContenedoresKeys: any[] = [];
  resumenPorContenedor: any = {};
  tablets_registradas: number = 0;
  tablets_asignadas: number = 0;
  tablets_utilizadas: number = 0;
  tablets_devueltas: number = 0;
  tablets_disponibles: number = 0;
  total_asignadas: number = 0;
  devueltas: number = 0;
  pendientes: number = 0;
  listadoAsignadas: any[] = [];
  listadoNoAsignadas: any[] = [];
  totalAsignadas: number = 0;
  tablets_Devueltas: number = 0;
  tablets_Pendientes: number = 0;
  listadoPendientes: any[] = [];
  listadoDevueltas: any[] = [];
  planificacionArmado: any[] = [];

  getDetalleMaterial(nombre: string): any {
    return this.materialesDetalle?.find((m: any) => m.nombre_de_material === nombre);
  }


  departamentos: Departamento[] = [];
  departamentoSeleccionado: number = 0;
  selectedDepartamentoId?: number;

  loadDepartamentos(): void {
    this.materialService.getDepartamentos().subscribe(
      (data) => {
        console.log('Departamentos recibidos:', data);
        this.departamentos = data;
        this.departamentoSeleccionado = 0;
      },
      (error) => console.error('Error al cargar departamentos:', error)
    );
  }

  cargarIndicador20(): void {
    let params: any = {};
    if (this.departamentoSeleccionado && this.departamentoSeleccionado !== 0) {
      params.id_departamento = this.departamentoSeleccionado.toString();
    }
    this.indicadoresService.getIndicador20(params).subscribe((data: any) => {
      const resumen = data?.totales ?? {};
      this.resumen = resumen;
      this.cajasCompletas = resumen?.envio_total ?? 0;
      this.detalleMateriales = (data?.detalle ?? []).map((mat: any) => ({
        ...mat,
        cantidad_recepcionada: mat.cantidad_recepcionada ?? (mat.envio - mat.recepcion)
      }));
      const pctTotal = Number(resumen?.porcentaje_promedio ?? 0);
      this.gaugeData = [{
        name: resumen?.departamento ?? 'GENERAL',
        value: pctTotal,
      }];
      this.customColors = [{
        name: resumen?.departamento ?? 'GENERAL',
        value: this.getGradientColor(pctTotal),
      }];
      this.departamentoData = (data?.desglose_departamentos ?? []).map((d: any) => ({
        name: d.departamento,
        value: Number(d.porcentaje_entregado_general ?? 0),
      }));
    });
  }

  cargarIndicador21(): void {
    let params: any = {};
    if (this.departamentoSeleccionado && this.departamentoSeleccionado !== 0) {
      params.id_departamento = this.departamentoSeleccionado.toString();
    }
    this.indicadoresService.getIndicador21(params).subscribe((data: any) => {
      const resumen = data?.totales ?? {};
      this.resumen = resumen;
      this.cajasCompletas = resumen?.envio_total ?? 0;
      this.detalleMateriales = (data?.detalle ?? []).map((mat: any) => ({
        ...mat,
        cantidad_recepcionada: mat.cantidad_recepcionada ?? (mat.envio - mat.recepcion)
      }));
      const pctTotal = Number(resumen?.porcentaje_promedio ?? 0);
      this.gaugeData = [{
        name: resumen?.departamento ?? 'GENERAL',
        value: pctTotal,
      }];
      this.customColors = [{
        name: resumen?.departamento ?? 'GENERAL',
        value: this.getGradientColor(pctTotal),
      }];
      this.departamentoData = (data?.desglose_departamentos ?? []).map((d: any) => ({
        name: d.departamento,
        value: Number(d.porcentaje_entregado_general ?? 0),
      }));
    });
  }

  cargarIndicador22(): void {
    let params: any = {};
    if (this.departamentoSeleccionado && this.departamentoSeleccionado !== 0) {
      params.id_departamento = this.departamentoSeleccionado.toString();
    }
    this.indicadoresService.getIndicador22(params).subscribe((data: any) => {
      const resumen = data?.totales ?? {};
      this.resumen = resumen;
      this.cajasCompletas = resumen?.envio_total ?? 0;
      this.detalleMateriales = (data?.detalle ?? []).map((mat: any) => ({
        ...mat,
        cantidad_recepcionada: mat.cantidad_recepcionada ?? (mat.envio - mat.recepcion)
      }));
      const pctTotal = Number(resumen?.porcentaje_promedio ?? 0);
      this.gaugeData = [{
        name: resumen?.departamento ?? 'GENERAL',
        value: pctTotal,
      }];
      this.customColors = [{
        name: resumen?.departamento ?? 'GENERAL',
        value: this.getGradientColor(pctTotal),
      }];
      this.departamentoData = (data?.desglose_departamentos ?? []).map((d: any) => ({
        name: d.departamento,
        value: Number(d.porcentaje_entregado_general ?? 0),
      }));
    });
  }

  cargarIndicador23(): void {
    let params: any = {};
    if (this.departamentoSeleccionado && this.departamentoSeleccionado !== 0) {
      params.id_departamento = this.departamentoSeleccionado.toString();
    }
    this.indicadoresService.getIndicador23(params).subscribe((data: any) => {
      const resumen = data?.totales ?? {};
      this.resumen = resumen;
      this.cajasCompletas = resumen?.envio_total ?? 0;
      this.detalleMateriales = (data?.detalle ?? []).map((mat: any) => ({
        ...mat,
        cantidad_recepcionada: mat.cantidad_recepcionada ?? (mat.envio - mat.recepcion)
      }));
      const pctTotal = Number(resumen?.porcentaje_promedio ?? 0);
      this.gaugeData = [{
        name: resumen?.departamento ?? 'GENERAL',
        value: pctTotal,
      }];
      this.customColors = [{
        name: resumen?.departamento ?? 'GENERAL',
        value: this.getGradientColor(pctTotal),
      }];
      this.departamentoData = (data?.desglose_departamentos ?? []).map((d: any) => ({
        name: d.departamento,
        value: Number(d.porcentaje_entregado_general ?? 0),
      }));
    });
  }

  cargarIndicador24(): void {
    let params: any = {};
    if (this.departamentoSeleccionado && this.departamentoSeleccionado !== 0) {
      params.id_departamento = this.departamentoSeleccionado.toString();
    }
    this.indicadoresService.getIndicador24(params).subscribe((data: any) => {
      const resumen = data?.totales ?? {};
      this.resumen = resumen;
      this.cajasCompletas = resumen?.envio_total ?? 0;
      this.detalleMateriales = (data?.detalle ?? []).map((mat: any) => ({
        ...mat,
        cantidad_recepcionada: mat.cantidad_recepcionada ?? (mat.envio - mat.recepcion)
      }));
      const pctTotal = Number(resumen?.porcentaje_promedio ?? 0);
      this.gaugeData = [{
        name: resumen?.departamento ?? 'GENERAL',
        value: pctTotal,
      }];
      this.customColors = [{
        name: resumen?.departamento ?? 'GENERAL',
        value: this.getGradientColor(pctTotal),
      }];
      this.departamentoData = (data?.desglose_departamentos ?? []).map((d: any) => ({
        name: d.departamento,
        value: Number(d.porcentaje_entregado_general ?? 0),
      }));
    });
  }

  cargarIndicador25(): void {
    let params: any = {};
    if (this.departamentoSeleccionado && this.departamentoSeleccionado !== 0) {
      params.id_departamento = this.departamentoSeleccionado.toString();
    }
    this.indicadoresService.getIndicador25(params).subscribe((data: any) => {
      const resumen = data?.totales ?? {};
      this.resumen = resumen;
      this.cajasCompletas = resumen?.envio_total ?? 0;
      this.detalleMateriales = (data?.detalle ?? []).map((mat: any) => ({
        ...mat,
        cantidad_recepcionada: mat.cantidad_recepcionada ?? (mat.envio - mat.recepcion)
      }));
      const pctTotal = Number(resumen?.porcentaje_promedio ?? 0);
      this.gaugeData = [{
        name: resumen?.departamento ?? 'GENERAL',
        value: pctTotal,
      }];
      this.customColors = [{
        name: resumen?.departamento ?? 'GENERAL',
        value: this.getGradientColor(pctTotal),
      }];
      this.departamentoData = (data?.desglose_departamentos ?? []).map((d: any) => ({
        name: d.departamento,
        value: Number(d.porcentaje_entregado_general ?? 0),
      }));
    });
  }

  cargarIndicador26(): void {
    let params: any = {};
    if (this.departamentoSeleccionado && this.departamentoSeleccionado !== 0) {
      params.id_departamento = this.departamentoSeleccionado.toString();
    }
    this.indicadoresService.getIndicador26(params).subscribe((data: any) => {
      const resumen = data?.totales ?? {};
      this.resumen = resumen;
      this.cajasCompletas = resumen?.envio_total ?? 0;
      this.detalleMateriales = (data?.detalle ?? []).map((mat: any) => ({
        ...mat,
        cantidad_recepcionada: mat.cantidad_recepcionada ?? (mat.envio - mat.recepcion)
      }));
      const pctTotal = Number(resumen?.porcentaje_promedio ?? 0);
      this.gaugeData = [{
        name: resumen?.departamento ?? 'GENERAL',
        value: pctTotal,
      }];
      this.customColors = [{
        name: resumen?.departamento ?? 'GENERAL',
        value: this.getGradientColor(pctTotal),
      }];
      this.departamentoData = (data?.desglose_departamentos ?? []).map((d: any) => ({
        name: d.departamento,
        value: Number(d.porcentaje_entregado_general ?? 0),
      }));
    });
  }

  cargarIndicador27(): void {
    let params: any = {};
    if (this.departamentoSeleccionado && this.departamentoSeleccionado !== 0) {
      params.id_departamento = this.departamentoSeleccionado.toString();
    }
    this.indicadoresService.getIndicador27(params).subscribe((data: any) => {
      const resumen = data?.totales ?? {};
      this.resumen = resumen;
      this.cajasCompletas = resumen?.envio_total ?? 0;
      this.detalleMateriales = (data?.detalle ?? []).map((mat: any) => ({
        ...mat,
        cantidad_recepcionada: mat.cantidad_recepcionada ?? (mat.envio - mat.recepcion)
      }));
      const pctTotal = Number(resumen?.porcentaje_promedio ?? 0);
      this.gaugeData = [{
        name: resumen?.departamento ?? 'GENERAL',
        value: pctTotal,
      }];
      this.customColors = [{
        name: resumen?.departamento ?? 'GENERAL',
        value: this.getGradientColor(pctTotal),
      }];
      this.departamentoData = (data?.desglose_departamentos ?? []).map((d: any) => ({
        name: d.departamento,
        value: Number(d.porcentaje_entregado_general ?? 0),
      }));
    });
  }

  cargarIndicador28(): void {
    let params: any = {};
    if (this.departamentoSeleccionado && this.departamentoSeleccionado !== 0) {
      params.id_departamento = this.departamentoSeleccionado.toString();
    }
    this.indicadoresService.getIndicador28(params).subscribe((data: any) => {
      const resumen = data?.totales ?? {};
      this.resumen = resumen;
      this.cajasCompletas = resumen?.envio_total ?? 0;
      this.detalleMateriales = (data?.detalle ?? []).map((mat: any) => ({
        ...mat,
        cantidad_recepcionada: mat.cantidad_recepcionada ?? (mat.envio - mat.recepcion)
      }));
      const pctTotal = Number(resumen?.porcentaje_promedio ?? 0);
      this.gaugeData = [{
        name: resumen?.departamento ?? 'GENERAL',
        value: pctTotal,
      }];
      this.customColors = [{
        name: resumen?.departamento ?? 'GENERAL',
        value: this.getGradientColor(pctTotal),
      }];
      this.departamentoData = (data?.desglose_departamentos ?? []).map((d: any) => ({
        name: d.departamento,
        value: Number(d.porcentaje_entregado_general ?? 0),
      }));
    });
  }

  cargarIndicador29(): void {
    let params: any = {};
    if (this.departamentoSeleccionado && this.departamentoSeleccionado !== 0) {
      params.id_departamento = this.departamentoSeleccionado.toString();
    }
    this.indicadoresService.getIndicador29(params).subscribe((data: any) => {
      const resumen = data?.totales ?? {};
      this.resumen = resumen;
      this.cajasCompletas = resumen?.envio_total ?? 0;
      this.detalleMateriales = (data?.detalle ?? []).map((mat: any) => ({
        ...mat,
        cantidad_recepcionada: mat.cantidad_recepcionada ?? (mat.envio - mat.recepcion)
      }));
      const pctTotal = Number(resumen?.porcentaje_promedio ?? 0);
      this.gaugeData = [{
        name: resumen?.departamento ?? 'GENERAL',
        value: pctTotal,
      }];
      this.customColors = [{
        name: resumen?.departamento ?? 'GENERAL',
        value: this.getGradientColor(pctTotal),
      }];
      this.departamentoData = (data?.desglose_departamentos ?? []).map((d: any) => ({
        name: d.departamento,
        value: Number(d.porcentaje_entregado_general ?? 0),
      }));
    });
  }

mostrarDesglose(material: any) {
  if (material.detalle_por_departamento && material.detalle_por_departamento.length > 0) {
    const totalUsado = material.detalle_por_departamento.reduce(
      (a: number, b: { Departamento: string, cantidad: number }) => a + b.cantidad,
      0
    );
    let tabla = `
      <div style="
        background-color: #FFFFFF;
        border-radius: 10px;
        padding: 16px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.08);
        font-family: Arial, sans-serif;
        font-size: 15px;
      ">
      <h3 style="
        text-align: center;
        font-weight: bold;
        font-size: 18px;
        color: #000000a9;
        background-color: #ffeaa0;
        display: inline-block;
        padding: 4px 10px;
        border-radius: 4px;
        text-transform: uppercase;
        margin-bottom: 20px;
      ">
        ${material.nombre_de_material}
      </h3>
        <div style="
          display: flex;
          justify-content: space-around;
          margin-bottom: 16px;
          font-weight: bold;
          color: #040404de;
        ">
          <div>PLANIFICADO: ${material.cantidad_planificada}</div>
          <div>USADO: ${totalUsado}</div>
          <div>PENDIENTE: ${material.cantidad_pendiente}</div>
        </div>
        <table style="
          width: 100%;
          border-collapse: collapse;
        ">
          <thead>
            <tr style="
              background-color: #E6F6E9;
              color: #3c3c3cff;
              text-transform: uppercase;
              font-weight: bold;
              text-align: center;
            ">
              <th style="padding:10px; border-bottom:2px solid #C8E6C9;">DEPARTAMENTO</th>
              <th style="padding:10px; border-bottom:2px solid #C8E6C9;">CANTIDAD USADA</th>
            </tr>
          </thead>
          <tbody>
    `;
    const colores = ['#F9FFF9', '#FFFFFF'];
    let colorIndex = 0;
    material.detalle_por_departamento.forEach((d: { Departamento: string, cantidad: number }) => {
      tabla += `
        <tr style="background-color:${colores[colorIndex]}; text-align:center;">
          <td style="padding:8px; border-bottom:1px solid #E0E0E0; font-weight:bold;">${d.Departamento}</td>
          <td style="padding:8px; border-bottom:1px solid #E0E0E0; font-weight:bold;">${d.cantidad}</td>
        </tr>
      `;
      colorIndex = (colorIndex + 1) % colores.length;
    });
    tabla += '</tbody></table></div>';
    Swal.fire({
      html: tabla,
      icon: 'info',
      width: '650px',
      confirmButtonColor: '#3B7D44',
      showCloseButton: true,
    });
  } else {
    Swal.fire({
      title: `DESGLOSE DE ${material.nombre_de_material}`,
      text: 'AÚN NO HAY DESGLOSE POR DEPARTAMENTO.',
      icon: 'info',
      confirmButtonColor: '#3B7D44',
    });
  }
}

editarItem(item: any) {
  alert(`Editar item: ${item.departamento} - ${item.municipio}`);
}

verDetalleCajaAG(codigo_ag: string): void {
  this.indicadoresService.getUsuarioPorAG(codigo_ag).subscribe((data) => {
    let usuarios = `
      <div style="margin-bottom:12px; font-weight:bold; display:flex; flex-direction:column; gap:24px;">
        <!-- Usuario CA Designado -->
        <div style="border-radius:8px; overflow:hidden; box-shadow:0 2px 8px rgba(0,0,0,0.08);">
          <div style="background:#8B2D2D; color:white; padding:8px 12px; font-weight:bold; text-transform:uppercase; font-size:15px;">
            Usuario Designado en Vendimia
          </div>
          <div style="padding:4px 12px; font-weight:bold; font-size:15px; color:black;">
            Información registrada desde el sistema Vendimia
          </div>
          <div style="background:white; padding:12px; border:1px solid #8B2D2D; color:black; font-weight:bold; display:flex; flex-direction:column; gap:6px;">
            ${data.usuarioCA
              ? `
                <div>Nombre: ${data.usuarioCA.nombre_completo}</div>
                <div>CI: ${data.usuarioCA.aut_us_ci}</div>
                <div>Celular: ${data.usuarioCA.aut_us_celular}</div>
                <div>Cargo: ${data.usuarioCA.car_descripcion}</div>
              `
              : `
                <div style="
                  background:#FFEEBD;
                  border:1px solid #8B2D2D;
                  border-radius:6px;
                  padding:10px;
                  display:flex;
                  align-items:center;
                  gap:10px;
                  font-weight:bold;
                  color:#5A4634;
                  font-size:15px;
                ">
                  <i class="fa fa-question-circle" style="color:#C9302C; font-size:18px;"></i>
                  No se encontró usuario designado
                </div>
              `}
          </div>
        </div>
        <hr>
        <!-- Usuario de Recepción -->
        <div style="border-radius:8px; overflow:hidden; box-shadow:0 2px 8px rgba(0,0,0,0.08);">
          <div style="background:#507D4F; color:white; padding:8px 12px; font-weight:bold; text-transform:uppercase; font-size:15px;">
            Usuario Registrado en APK SILO
          </div>
          <div style="padding:4px 12px; font-weight:bold; font-size:15px; color:black;">
            Información registrada desde el aplicativo móvil SILO
          </div>
          <div style="background:white; padding:12px; border:1px solid #507D4F; color:black; font-weight:bold; display:flex; flex-direction:column; gap:6px;">
            ${data.usuarioRecepcion.length > 0
              ? data.usuarioRecepcion.map((u: any) => `
                  <div>Nombre: ${u.nombre_completo}</div>
                  <div>CI: ${u.ci}</div>
                  <div>Cel: ${u.celular}</div>
                  <div>Estado: ${u.estado_caratula}</div>
                `).join('<hr style="border:0.5px solid #ddd; margin:6px 0;">')
              : `
                <div style="
                  background:#FFEEBD;
                  border:1px solid #507D4F;
                  border-radius:6px;
                  padding:10px;
                  display:flex;
                  align-items:center;
                  gap:10px;
                  font-weight:bold;
                  color:#5A4634;
                  font-size:15px;
                ">
                  <i class="fa fa-question-circle" style="color:#C9302C; font-size:18px;"></i>
                  No se encontró usuario de Recepcion
                </div>
              `}
          </div>
        </div>
      </div>
    `;
    let materiales = data.materiales.length > 0
      ? `
        <table style="width:100%; border-collapse:collapse; font-size:15px; font-weight:bold; border-radius:8px; overflow:hidden;">
          <thead style="background:#D5F5E3; color:black; text-transform:uppercase;">
            <tr>
              <th style="padding:10px; text-align:left; border-bottom:2px solid #507D4F;">Material</th>
              <th style="padding:10px; text-align:center; border-bottom:2px solid #507D4F;">Cantidad</th>
            </tr>
          </thead>
          <tbody>
            ${data.materiales.map((m: any, idx: number) => `
              <tr style="background:${idx % 2 === 0 ? '#F9FFF9' : '#FFFFFF'}; color:black; text-align:left;">
                <td style="padding:10px; border-bottom:1px solid #ccc;">${m.nombre_de_material}</td>
                <td style="padding:10px; text-align:center; border-bottom:1px solid #ccc;">${m.cantidad}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      ` : '<i>No hay materiales</i>';
    let historial = data.historial && data.historial.length > 0
        ? `
          <div style="max-height:480px; overflow-y:auto; border-radius:8px; border:1px solid #ccc;">
            ${data.historial.map((h: any, idx: number) => {
              const fecha = new Date(h.fecha_evento);
              return `
                <div style="display:grid; grid-template-columns:2fr 1.5fr 1.5fr 1fr 1fr; gap:10px; padding:10px; background:${idx % 2 === 0 ? '#F4F9F4' : '#FFFFFF'}; border-bottom:1px solid #ccc; color:black; align-items:center;">
                  <div>${h.nombre_completo}</div>
                  <div>${h.cargo_silo}</div>
                  <div>${h.estado_caratula}</div>
                  <div>${fecha.toLocaleDateString()}</div>
                  <div>${fecha.toLocaleTimeString()}</div>
                </div>
              `;
            }).join('')}
          </div>
        `
        : `
          <div style="
            background:#FFEEBD;
            border:1px solid #E0C97F;
            border-radius:8px;
            padding:12px;
            display:flex;
            align-items:center;
            gap:10px;
            color:#5A4634;
            font-weight:bold;
          ">
            <i class="fa fa-question-circle" style="color:#C9302C; font-size:18px;"></i>
            No hay historial
          </div>
        `;
    Swal.fire({
      html: `
        <div style="
          font-weight:bold;
          font-size:22px;
          background:#FFEEBD;
          color:#555555;
          padding:10px 16px;
          border-radius:8px;
          text-align:center;
          margin-bottom:20px;
          text-transform:uppercase;
        ">
          Detalle de Caja: ${codigo_ag}
        </div>
        <div style="display:grid; grid-template-columns:2fr 1.2fr 3fr; gap:20px; font-size:15px; font-weight:bold;">
          <div style="background:#ffffff; border-radius:10px; padding:15px; box-shadow:0 4px 12px rgba(0,0,0,0.08);">
            <h3 style="margin:0 0 12px; font-weight:bold; color:white; background:#507D4F; padding:6px 12px; border-radius:8px; text-transform:uppercase;">Materiales</h3>
            ${materiales}
          </div>
          <div style="background:#ffffff; border-radius:10px; padding:15px; box-shadow:0 4px 12px rgba(0,0,0,0.08);">
            ${usuarios}
          </div>
          <div style="background:#ffffff; border-radius:10px; padding:15px; box-shadow:0 4px 12px rgba(0,0,0,0.08); max-height:500px; overflow-y:auto;">
            <h3 style="margin:0 0 12px; font-weight:bold; color:white; background:#507D4F; padding:6px 12px; border-radius:8px; text-transform:uppercase;">Seguimiento de la Caja</h3>
            ${historial}
          </div>
        </div>
      `,
      width: 1850,
      confirmButtonText: 'Cerrar',
      confirmButtonColor: '#507D4F'
    });
  }, (error) => {
    console.error("Error al obtener datos:", error);
    Swal.fire("Error", "No se pudo cargar la información de la caja", "error");
  });
}

verDetalleCajaLogNac(codigo_ag: string): void {
  this.indicadoresService.getUsuarioPorLog_Nac(codigo_ag).subscribe((data) => {
    let usuarios = `
      <div style="margin-bottom:12px; font-weight:bold; display:flex; flex-direction:column; gap:24px;">

        <!-- Usuario de Recepción -->
        <div style="border-radius:8px; overflow:hidden; box-shadow:0 2px 8px rgba(0,0,0,0.08);">
          <div style="background:#507D4F; color:white; padding:8px 12px; font-weight:bold; text-transform:uppercase; font-size:15px;">
            Usuario Registrado en APK SILO
          </div>
          <div style="padding:4px 12px; font-weight:bold; font-size:15px; color:black;">
            Información registrada desde el aplicativo móvil SILO
          </div>
          <div style="background:white; padding:12px; border:1px solid #507D4F; color:black; font-weight:bold; display:flex; flex-direction:column; gap:6px;">
            ${data.usuarioRecepcion.length > 0
              ? data.usuarioRecepcion.map((u: any) => `
                  <div>Nombre: ${u.nombre_completo}</div>
                  <div>CI: ${u.ci}</div>
                  <div>Cel: ${u.celular}</div>
                  <div>Estado: ${u.estado_caratula}</div>
                `).join('<hr style="border:0.5px solid #ddd; margin:6px 0;">')
              : `
                <div style="
                  background:#FFEEBD;
                  border:1px solid #507D4F;
                  border-radius:6px;
                  padding:10px;
                  display:flex;
                  align-items:center;
                  gap:10px;
                  font-weight:bold;
                  color:#5A4634;
                  font-size:15px;
                ">
                  <i class="fa fa-question-circle" style="color:#C9302C; font-size:18px;"></i>
                  No se encontró usuario de Recepcion
                </div>
              `}
          </div>
        </div>
      </div>
    `;
    let materiales = data.materiales.length > 0
      ? `
        <table style="width:100%; border-collapse:collapse; font-size:15px; font-weight:bold; border-radius:8px; overflow:hidden;">
          <thead style="background:#D5F5E3; color:black; text-transform:uppercase;">
            <tr>
              <th style="padding:10px; text-align:left; border-bottom:2px solid #507D4F;">Material</th>
              <th style="padding:10px; text-align:center; border-bottom:2px solid #507D4F;">Cantidad</th>
            </tr>
          </thead>
          <tbody>
            ${data.materiales.map((m: any, idx: number) => `
              <tr style="background:${idx % 2 === 0 ? '#F9FFF9' : '#FFFFFF'}; color:black; text-align:left;">
                <td style="padding:10px; border-bottom:1px solid #ccc;">${m.nombre_de_material}</td>
                <td style="padding:10px; text-align:center; border-bottom:1px solid #ccc;">${m.cantidad}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      ` : '<i>No hay materiales</i>';
    let historial = data.historial && data.historial.length > 0
        ? `
          <div style="max-height:480px; overflow-y:auto; border-radius:8px; border:1px solid #ccc;">
            ${data.historial.map((h: any, idx: number) => {
              const fecha = new Date(h.fecha_evento);
              return `
                <div style="display:grid; grid-template-columns:2fr 1.5fr 1.5fr 1fr 1fr; gap:10px; padding:10px; background:${idx % 2 === 0 ? '#F4F9F4' : '#FFFFFF'}; border-bottom:1px solid #ccc; color:black; align-items:center;">
                  <div>${h.nombre_completo}</div>
                  <div>${h.cargo_silo}</div>
                  <div>${h.estado_caratula}</div>
                  <div>${fecha.toLocaleDateString()}</div>
                  <div>${fecha.toLocaleTimeString()}</div>
                </div>
              `;
            }).join('')}
          </div>
        `
        : `
          <div style="
            background:#FFEEBD;
            border:1px solid #E0C97F;
            border-radius:8px;
            padding:12px;
            display:flex;
            align-items:center;
            gap:10px;
            color:#5A4634;
            font-weight:bold;
          ">
            <i class="fa fa-question-circle" style="color:#C9302C; font-size:18px;"></i>
            No hay historial
          </div>
        `;
    Swal.fire({
      html: `
        <div style="
          font-weight:bold;
          font-size:22px;
          background:#FFEEBD;
          color:#555555;
          padding:10px 16px;
          border-radius:8px;
          text-align:center;
          margin-bottom:20px;
          text-transform:uppercase;
        ">
          Detalle de Caja: ${codigo_ag}
        </div>
        <div style="display:grid; grid-template-columns:2fr 1.2fr 3fr; gap:20px; font-size:15px; font-weight:bold;">
          <div style="background:#ffffff; border-radius:10px; padding:15px; box-shadow:0 4px 12px rgba(0,0,0,0.08);">
            <h3 style="margin:0 0 12px; font-weight:bold; color:white; background:#507D4F; padding:6px 12px; border-radius:8px; text-transform:uppercase;">Materiales</h3>
            ${materiales}
          </div>
          <div style="background:#ffffff; border-radius:10px; padding:15px; box-shadow:0 4px 12px rgba(0,0,0,0.08);">
            ${usuarios}
          </div>
          <div style="background:#ffffff; border-radius:10px; padding:15px; box-shadow:0 4px 12px rgba(0,0,0,0.08); max-height:500px; overflow-y:auto;">
            <h3 style="margin:0 0 12px; font-weight:bold; color:white; background:#507D4F; padding:6px 12px; border-radius:8px; text-transform:uppercase;">Seguimiento de la Caja</h3>
            ${historial}
          </div>
        </div>
      `,
      width: 1850,
      confirmButtonText: 'Cerrar',
      confirmButtonColor: '#507D4F'
    });
  }, (error) => {
    console.error("Error al obtener datos:", error);
    Swal.fire("Error", "No se pudo cargar la información de la caja", "error");
  });
}

verDetalleCajaLogDep(codigo_ag: string): void {
  this.indicadoresService.getUsuarioPorLog_Dep(codigo_ag).subscribe((data) => {
    let usuarios = `
      <div style="margin-bottom:12px; font-weight:bold; display:flex; flex-direction:column; gap:24px;">

        <!-- Usuario de Recepción -->
        <div style="border-radius:8px; overflow:hidden; box-shadow:0 2px 8px rgba(0,0,0,0.08);">
          <div style="background:#507D4F; color:white; padding:8px 12px; font-weight:bold; text-transform:uppercase; font-size:15px;">
            Usuario Registrado en APK SILO
          </div>
          <div style="padding:4px 12px; font-weight:bold; font-size:15px; color:black;">
            Información registrada desde el aplicativo móvil SILO
          </div>
          <div style="background:white; padding:12px; border:1px solid #507D4F; color:black; font-weight:bold; display:flex; flex-direction:column; gap:6px;">
            ${data.usuarioRecepcion.length > 0
              ? data.usuarioRecepcion.map((u: any) => `
                  <div>Nombre: ${u.nombre_completo}</div>
                  <div>CI: ${u.ci}</div>
                  <div>Cel: ${u.celular}</div>
                  <div>Estado: ${u.estado_caratula}</div>
                `).join('<hr style="border:0.5px solid #ddd; margin:6px 0;">')
              : `
                <div style="
                  background:#FFEEBD;
                  border:1px solid #507D4F;
                  border-radius:6px;
                  padding:10px;
                  display:flex;
                  align-items:center;
                  gap:10px;
                  font-weight:bold;
                  color:#5A4634;
                  font-size:15px;
                ">
                  <i class="fa fa-question-circle" style="color:#C9302C; font-size:18px;"></i>
                  No se encontró usuario de Recepcion
                </div>
              `}
          </div>
        </div>
      </div>
    `;
    let materiales = data.materiales.length > 0
      ? `
        <table style="width:100%; border-collapse:collapse; font-size:15px; font-weight:bold; border-radius:8px; overflow:hidden;">
          <thead style="background:#D5F5E3; color:black; text-transform:uppercase;">
            <tr>
              <th style="padding:10px; text-align:left; border-bottom:2px solid #507D4F;">Material</th>
              <th style="padding:10px; text-align:center; border-bottom:2px solid #507D4F;">Cantidad</th>
            </tr>
          </thead>
          <tbody>
            ${data.materiales.map((m: any, idx: number) => `
              <tr style="background:${idx % 2 === 0 ? '#F9FFF9' : '#FFFFFF'}; color:black; text-align:left;">
                <td style="padding:10px; border-bottom:1px solid #ccc;">${m.nombre_de_material}</td>
                <td style="padding:10px; text-align:center; border-bottom:1px solid #ccc;">${m.cantidad}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      ` : '<i>No hay materiales</i>';
    let historial = data.historial && data.historial.length > 0
        ? `
          <div style="max-height:480px; overflow-y:auto; border-radius:8px; border:1px solid #ccc;">
            ${data.historial.map((h: any, idx: number) => {
              const fecha = new Date(h.fecha_evento);
              return `
                <div style="display:grid; grid-template-columns:2fr 1.5fr 1.5fr 1fr 1fr; gap:10px; padding:10px; background:${idx % 2 === 0 ? '#F4F9F4' : '#FFFFFF'}; border-bottom:1px solid #ccc; color:black; align-items:center;">
                  <div>${h.nombre_completo}</div>
                  <div>${h.cargo_silo}</div>
                  <div>${h.estado_caratula}</div>
                  <div>${fecha.toLocaleDateString()}</div>
                  <div>${fecha.toLocaleTimeString()}</div>
                </div>
              `;
            }).join('')}
          </div>
        `
        : `
          <div style="
            background:#FFEEBD;
            border:1px solid #E0C97F;
            border-radius:8px;
            padding:12px;
            display:flex;
            align-items:center;
            gap:10px;
            color:#5A4634;
            font-weight:bold;
          ">
            <i class="fa fa-question-circle" style="color:#C9302C; font-size:18px;"></i>
            No hay historial
          </div>
        `;
    Swal.fire({
      html: `
        <div style="
          font-weight:bold;
          font-size:22px;
          background:#FFEEBD;
          color:#555555;
          padding:10px 16px;
          border-radius:8px;
          text-align:center;
          margin-bottom:20px;
          text-transform:uppercase;
        ">
          Detalle de Caja: ${codigo_ag}
        </div>
        <div style="display:grid; grid-template-columns:2fr 1.2fr 3fr; gap:20px; font-size:15px; font-weight:bold;">
          <div style="background:#ffffff; border-radius:10px; padding:15px; box-shadow:0 4px 12px rgba(0,0,0,0.08);">
            <h3 style="margin:0 0 12px; font-weight:bold; color:white; background:#507D4F; padding:6px 12px; border-radius:8px; text-transform:uppercase;">Materiales</h3>
            ${materiales}
          </div>
          <div style="background:#ffffff; border-radius:10px; padding:15px; box-shadow:0 4px 12px rgba(0,0,0,0.08);">
            ${usuarios}
          </div>
          <div style="background:#ffffff; border-radius:10px; padding:15px; box-shadow:0 4px 12px rgba(0,0,0,0.08); max-height:500px; overflow-y:auto;">
            <h3 style="margin:0 0 12px; font-weight:bold; color:white; background:#507D4F; padding:6px 12px; border-radius:8px; text-transform:uppercase;">Seguimiento de la Caja</h3>
            ${historial}
          </div>
        </div>
      `,
      width: 1850,
      confirmButtonText: 'Cerrar',
      confirmButtonColor: '#507D4F'
    });
  }, (error) => {
    console.error("Error al obtener datos:", error);
    Swal.fire("Error", "No se pudo cargar la información de la caja", "error");
  });
}


verDetalleCajaUtca(codigo_ag: string): void {
  this.indicadoresService.getUsuarioPorUtca(codigo_ag).subscribe((data) => {
    let usuarios = `
      <div style="margin-bottom:12px; font-weight:bold; display:flex; flex-direction:column; gap:24px;">

        <!-- Usuario de Recepción -->
        <div style="border-radius:8px; overflow:hidden; box-shadow:0 2px 8px rgba(0,0,0,0.08);">
          <div style="background:#507D4F; color:white; padding:8px 12px; font-weight:bold; text-transform:uppercase; font-size:15px;">
            Usuario Registrado en APK SILO
          </div>
          <div style="padding:4px 12px; font-weight:bold; font-size:15px; color:black;">
            Información registrada desde el aplicativo móvil SILO
          </div>
          <div style="background:white; padding:12px; border:1px solid #507D4F; color:black; font-weight:bold; display:flex; flex-direction:column; gap:6px;">
            ${data.usuarioRecepcion.length > 0
              ? data.usuarioRecepcion.map((u: any) => `
                  <div>Nombre: ${u.nombre_completo}</div>
                  <div>CI: ${u.ci}</div>
                  <div>Cel: ${u.celular}</div>
                  <div>Estado: ${u.estado_caratula}</div>
                `).join('<hr style="border:0.5px solid #ddd; margin:6px 0;">')
              : `
                <div style="
                  background:#FFEEBD;
                  border:1px solid #507D4F;
                  border-radius:6px;
                  padding:10px;
                  display:flex;
                  align-items:center;
                  gap:10px;
                  font-weight:bold;
                  color:#5A4634;
                  font-size:15px;
                ">
                  <i class="fa fa-question-circle" style="color:#C9302C; font-size:18px;"></i>
                  No se encontró usuario de Recepcion
                </div>
              `}
          </div>
        </div>
      </div>
    `;
    let materiales = data.materiales.length > 0
      ? `
        <table style="width:100%; border-collapse:collapse; font-size:15px; font-weight:bold; border-radius:8px; overflow:hidden;">
          <thead style="background:#D5F5E3; color:black; text-transform:uppercase;">
            <tr>
              <th style="padding:10px; text-align:left; border-bottom:2px solid #507D4F;">Material</th>
              <th style="padding:10px; text-align:center; border-bottom:2px solid #507D4F;">Cantidad</th>
            </tr>
          </thead>
          <tbody>
            ${data.materiales.map((m: any, idx: number) => `
              <tr style="background:${idx % 2 === 0 ? '#F9FFF9' : '#FFFFFF'}; color:black; text-align:left;">
                <td style="padding:10px; border-bottom:1px solid #ccc;">${m.nombre_de_material}</td>
                <td style="padding:10px; text-align:center; border-bottom:1px solid #ccc;">${m.cantidad}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      ` : '<i>No hay materiales</i>';
    let historial = data.historial && data.historial.length > 0
        ? `
          <div style="max-height:480px; overflow-y:auto; border-radius:8px; border:1px solid #ccc;">
            ${data.historial.map((h: any, idx: number) => {
              const fecha = new Date(h.fecha_evento);
              return `
                <div style="display:grid; grid-template-columns:2fr 1.5fr 1.5fr 1fr 1fr; gap:10px; padding:10px; background:${idx % 2 === 0 ? '#F4F9F4' : '#FFFFFF'}; border-bottom:1px solid #ccc; color:black; align-items:center;">
                  <div>${h.nombre_completo}</div>
                  <div>${h.cargo_silo}</div>
                  <div>${h.estado_caratula}</div>
                  <div>${fecha.toLocaleDateString()}</div>
                  <div>${fecha.toLocaleTimeString()}</div>
                </div>
              `;
            }).join('')}
          </div>
        `
        : `
          <div style="
            background:#FFEEBD;
            border:1px solid #E0C97F;
            border-radius:8px;
            padding:12px;
            display:flex;
            align-items:center;
            gap:10px;
            color:#5A4634;
            font-weight:bold;
          ">
            <i class="fa fa-question-circle" style="color:#C9302C; font-size:18px;"></i>
            No hay historial
          </div>
        `;
    Swal.fire({
      html: `
        <div style="
          font-weight:bold;
          font-size:22px;
          background:#FFEEBD;
          color:#555555;
          padding:10px 16px;
          border-radius:8px;
          text-align:center;
          margin-bottom:20px;
          text-transform:uppercase;
        ">
          Detalle de Caja: ${codigo_ag}
        </div>
        <div style="display:grid; grid-template-columns:2fr 1.2fr 3fr; gap:20px; font-size:15px; font-weight:bold;">
          <div style="background:#ffffff; border-radius:10px; padding:15px; box-shadow:0 4px 12px rgba(0,0,0,0.08);">
            <h3 style="margin:0 0 12px; font-weight:bold; color:white; background:#507D4F; padding:6px 12px; border-radius:8px; text-transform:uppercase;">Materiales</h3>
            ${materiales}
          </div>
          <div style="background:#ffffff; border-radius:10px; padding:15px; box-shadow:0 4px 12px rgba(0,0,0,0.08);">
            ${usuarios}
          </div>
          <div style="background:#ffffff; border-radius:10px; padding:15px; box-shadow:0 4px 12px rgba(0,0,0,0.08); max-height:500px; overflow-y:auto;">
            <h3 style="margin:0 0 12px; font-weight:bold; color:white; background:#507D4F; padding:6px 12px; border-radius:8px; text-transform:uppercase;">Seguimiento de la Caja</h3>
            ${historial}
          </div>
        </div>
      `,
      width: 1850,
      confirmButtonText: 'Cerrar',
      confirmButtonColor: '#507D4F'
    });
  }, (error) => {
    console.error("Error al obtener datos:", error);
    Swal.fire("Error", "No se pudo cargar la información de la caja", "error");
  });
}

verDetalleCajaAE(codigo_ae: string): void {
  this.indicadoresService.getUsuarioPorAE(codigo_ae).subscribe((data) => {
    let usuarios = `
      <div style="margin-bottom:12px; font-weight:bold; display:flex; flex-direction:column; gap:24px;">
        <!-- Usuario CA Designado -->
        <div style="border-radius:8px; overflow:hidden; box-shadow:0 2px 8px rgba(0,0,0,0.08);">
          <div style="background:#8B2D2D; color:white; padding:8px 12px; font-weight:bold; text-transform:uppercase; font-size:15px;">
            Usuario Designado en Vendimia
          </div>
          <div style="padding:4px 12px; font-weight:bold; font-size:15px; color:black;">
            Información registrada desde el sistema Vendimia
          </div>
          <div style="background:white; padding:12px; border:1px solid #8B2D2D; color:black; font-weight:bold; display:flex; flex-direction:column; gap:6px;">
            ${data.usuarioCA
              ? `
                <div>Nombre: ${data.usuarioCA.nombre_completo}</div>
                <div>CI: ${data.usuarioCA.aut_us_ci}</div>
                <div>Celular: ${data.usuarioCA.aut_us_celular}</div>
                <div>Cargo: ${data.usuarioCA.car_descripcion}</div>
              ` : `
                <div style="
                  background:#FFEEBD;
                  border:1px solid #8B2D2D;
                  border-radius:6px;
                  padding:10px;
                  display:flex;
                  align-items:center;
                  gap:10px;
                  font-weight:bold;
                  color:#5A4634;
                  font-size:15px;
                ">
                  <i class="fa fa-question-circle" style="color:#C9302C; font-size:18px;"></i>
                  No se encontró usuario Designado
                </div>
              `}
          </div>
        </div>
        <hr>
        <!-- Usuario de Recepción -->
        <div style="border-radius:8px; overflow:hidden; box-shadow:0 2px 8px rgba(0,0,0,0.08);">
          <div style="background:#507D4F; color:white; padding:8px 12px; font-weight:bold; text-transform:uppercase; font-size:15px;">
            Usuario Registrado en APK SILO
          </div>
          <div style="padding:4px 12px; font-weight:bold; font-size:15px; color:black;">
            Información registrada desde el aplicativo móvil SILO
          </div>
          <div style="background:white; padding:12px; border:1px solid #507D4F; color:black; font-weight:bold; display:flex; flex-direction:column; gap:6px;">
            ${data.usuarioRecepcion.length > 0
              ? data.usuarioRecepcion.map((u: any) => `
                  <div>Nombre: ${u.nombre_completo}</div>
                  <div>CI: ${u.ci}</div>
                  <div>Cel: ${u.celular}</div>
                  <div>Estado: ${u.estado_caratula}</div>
                `).join('<hr style="border:0.5px solid #ddd; margin:6px 0;">')
              : `
                <div style="
                  background:#FFEEBD;
                  border:1px solid #507D4F;
                  border-radius:6px;
                  padding:10px;
                  display:flex;
                  align-items:center;
                  gap:10px;
                  font-weight:bold;
                  color:#5A4634;
                  font-size:15px;
                ">
                  <i class="fa fa-question-circle" style="color:#C9302C; font-size:18px;"></i>
                  No se encontró usuario de Recepcion
                </div>
              `}
          </div>
        </div>
      </div>
    `;
    let materiales = data.materiales.length > 0
      ? `
        <table style="width:100%; border-collapse:collapse; font-size:15px; font-weight:bold; border-radius:8px; overflow:hidden;">
          <thead style="background:#D5F5E3; color:black; text-transform:uppercase;">
            <tr>
              <th style="padding:10px; text-align:left; border-bottom:2px solid #507D4F;">Material</th>
              <th style="padding:10px; text-align:center; border-bottom:2px solid #507D4F;">Cantidad</th>
            </tr>
          </thead>
          <tbody>
            ${data.materiales.map((m: any, idx: number) => `
              <tr style="background:${idx % 2 === 0 ? '#F9FFF9' : '#FFFFFF'}; color:black; text-align:left;">
                <td style="padding:10px; border-bottom:1px solid #ccc;">${m.nombre_de_material}</td>
                <td style="padding:10px; text-align:center; border-bottom:1px solid #ccc;">${m.cantidad}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      ` : '<i>No hay materiales</i>';
      let historial = data.historial && data.historial.length > 0
        ? `
          <div style="max-height:480px; overflow-y:auto; border-radius:8px; border:1px solid #ccc;">
            ${data.historial.map((h: any, idx: number) => {
              const fecha = new Date(h.fecha_evento);
              return `
                <div style="display:grid; grid-template-columns:2fr 1.5fr 1.5fr 1fr 1fr; gap:10px; padding:10px; background:${idx % 2 === 0 ? '#F4F9F4' : '#FFFFFF'}; border-bottom:1px solid #ccc; color:black; align-items:center;">
                  <div>${h.nombre_completo}</div>
                  <div>${h.cargo_silo}</div>
                  <div>${h.estado_caratula}</div>
                  <div>${fecha.toLocaleDateString()}</div>
                  <div>${fecha.toLocaleTimeString()}</div>
                </div>
              `;
            }).join('')}
          </div>
        `
        : `
          <div style="
            background:#FFEEBD;
            border:1px solid #E0C97F;
            border-radius:8px;
            padding:12px;
            display:flex;
            align-items:center;
            gap:10px;
            color:#5A4634;
            font-weight:bold;
          ">
            <i class="fa fa-question-circle" style="color:#C9302C; font-size:18px;"></i>
            No hay historial
          </div>
        `;
    Swal.fire({
      html: `
        <div style="
          font-weight:bold;
          font-size:22px;
          background:#FFEEBD;
          color:#555555;
          padding:10px 16px;
          border-radius:8px;
          text-align:center;
          margin-bottom:20px;
          text-transform:uppercase;
        ">
          Detalle de Bolsa: ${codigo_ae}
        </div>
        <div style="display:grid; grid-template-columns:2fr 1.2fr 3fr; gap:20px; font-size:15px; font-weight:bold;">
          <div style="background:#ffffff; border-radius:10px; padding:15px; box-shadow:0 4px 12px rgba(0,0,0,0.08);">
            <h3 style="margin:0 0 12px; font-weight:bold; color:white; background:#507D4F; padding:6px 12px; border-radius:8px; text-transform:uppercase;">Materiales</h3>
            ${materiales}
          </div>
          <div style="background:#ffffff; border-radius:10px; padding:15px; box-shadow:0 4px 12px rgba(0,0,0,0.08);">
            ${usuarios}
          </div>
          <div style="background:#ffffff; border-radius:10px; padding:15px; box-shadow:0 4px 12px rgba(0,0,0,0.08); max-height:500px; overflow-y:auto;">
            <h3 style="margin:0 0 12px; font-weight:bold; color:white; background:#507D4F; padding:6px 12px; border-radius:8px; text-transform:uppercase;">Seguimiento de la Caja</h3>
            ${historial}
          </div>
        </div>
      `,
      width: 1850,
      confirmButtonText: 'Cerrar',
      confirmButtonColor: '#507D4F'
    });
  }, (error) => {
    console.error("Error al obtener datos:", error);
    Swal.fire("Error", "No se pudo cargar la información de la caja", "error");
  });
}

verDetalleCajaCO(codigo_ag: string): void {
  this.indicadoresService.getUsuarioPorCO(codigo_ag).subscribe((data) => {
    let usuarios = `
      <div style="margin-bottom:12px; font-weight:bold; display:flex; flex-direction:column; gap:24px;">
        <!-- Usuario CA Designado -->
        <div style="border-radius:8px; overflow:hidden; box-shadow:0 2px 8px rgba(0,0,0,0.08);">
          <div style="background:#8B2D2D; color:white; padding:8px 12px; font-weight:bold; text-transform:uppercase; font-size:15px;">
            Usuario Designado en Vendimia
          </div>
          <div style="padding:4px 12px; font-weight:bold; font-size:15px; color:black;">
            Información registrada desde el sistema Vendimia
          </div>
          <div style="background:white; padding:12px; border:1px solid #8B2D2D; color:black; font-weight:bold; display:flex; flex-direction:column; gap:6px;">
            ${data.usuarioCA
              ? `
                <div>Nombre: ${data.usuarioCA.nombre_completo}</div>
                <div>CI: ${data.usuarioCA.aut_us_ci}</div>
                <div>Celular: ${data.usuarioCA.aut_us_celular}</div>
                <div>Cargo: ${data.usuarioCA.car_descripcion}</div>
              `
              : `
                <div style="
                  background:#FFEEBD;
                  border:1px solid #8B2D2D;
                  border-radius:6px;
                  padding:10px;
                  display:flex;
                  align-items:center;
                  gap:10px;
                  font-weight:bold;
                  color:#5A4634;
                  font-size:15px;
                ">
                  <i class="fa fa-question-circle" style="color:#C9302C; font-size:18px;"></i>
                  No se encontró usuario designado
                </div>
              `}
          </div>
        </div>
        <hr>
        <!-- Usuario de Recepción -->
        <div style="border-radius:8px; overflow:hidden; box-shadow:0 2px 8px rgba(0,0,0,0.08);">
          <div style="background:#507D4F; color:white; padding:8px 12px; font-weight:bold; text-transform:uppercase; font-size:15px;">
            Usuario Registrado en APK SILO
          </div>
          <div style="padding:4px 12px; font-weight:bold; font-size:15px; color:black;">
            Información registrada desde el aplicativo móvil SILO
          </div>
          <div style="background:white; padding:12px; border:1px solid #507D4F; color:black; font-weight:bold; display:flex; flex-direction:column; gap:6px;">
            ${data.usuarioRecepcion.length > 0
              ? data.usuarioRecepcion.map((u: any) => `
                  <div>Nombre: ${u.nombre_completo}</div>
                  <div>CI: ${u.ci}</div>
                  <div>Cel: ${u.celular}</div>
                  <div>Estado: ${u.estado_caratula}</div>
                `).join('<hr style="border:0.5px solid #ddd; margin:6px 0;">')
              : `
                <div style="
                  background:#FFEEBD;
                  border:1px solid #507D4F;
                  border-radius:6px;
                  padding:10px;
                  display:flex;
                  align-items:center;
                  gap:10px;
                  font-weight:bold;
                  color:#5A4634;
                  font-size:15px;
                ">
                  <i class="fa fa-question-circle" style="color:#C9302C; font-size:18px;"></i>
                  No se encontró usuario de Recepcion
                </div>
              `}
          </div>
        </div>
      </div>
    `;
    let materiales = data.materiales.length > 0
      ? `
        <table style="width:100%; border-collapse:collapse; font-size:15px; font-weight:bold; border-radius:8px; overflow:hidden;">
          <thead style="background:#D5F5E3; color:black; text-transform:uppercase;">
            <tr>
              <th style="padding:10px; text-align:left; border-bottom:2px solid #507D4F;">Material</th>
              <th style="padding:10px; text-align:center; border-bottom:2px solid #507D4F;">Cantidad</th>
            </tr>
          </thead>
          <tbody>
            ${data.materiales.map((m: any, idx: number) => `
              <tr style="background:${idx % 2 === 0 ? '#F9FFF9' : '#FFFFFF'}; color:black; text-align:left;">
                <td style="padding:10px; border-bottom:1px solid #ccc;">${m.nombre_de_material}</td>
                <td style="padding:10px; text-align:center; border-bottom:1px solid #ccc;">${m.cantidad}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      ` : '<i>No hay materiales</i>';
    let historial = data.historial && data.historial.length > 0
        ? `
          <div style="max-height:480px; overflow-y:auto; border-radius:8px; border:1px solid #ccc;">
            ${data.historial.map((h: any, idx: number) => {
              const fecha = new Date(h.fecha_evento);
              return `
                <div style="display:grid; grid-template-columns:2fr 1.5fr 1.5fr 1fr 1fr; gap:10px; padding:10px; background:${idx % 2 === 0 ? '#F4F9F4' : '#FFFFFF'}; border-bottom:1px solid #ccc; color:black; align-items:center;">
                  <div>${h.nombre_completo}</div>
                  <div>${h.cargo_silo}</div>
                  <div>${h.estado_caratula}</div>
                  <div>${fecha.toLocaleDateString()}</div>
                  <div>${fecha.toLocaleTimeString()}</div>
                </div>
              `;
            }).join('')}
          </div>
        `
        : `
          <div style="
            background:#FFEEBD;
            border:1px solid #E0C97F;
            border-radius:8px;
            padding:12px;
            display:flex;
            align-items:center;
            gap:10px;
            color:#5A4634;
            font-weight:bold;
          ">
            <i class="fa fa-question-circle" style="color:#C9302C; font-size:18px;"></i>
            No hay historial
          </div>
        `;
    Swal.fire({
      html: `
        <div style="
          font-weight:bold;
          font-size:22px;
          background:#FFEEBD;
          color:#555555;
          padding:10px 16px;
          border-radius:8px;
          text-align:center;
          margin-bottom:20px;
          text-transform:uppercase;
        ">
          Detalle de Caja: ${codigo_ag}
        </div>
        <div style="display:grid; grid-template-columns:2fr 1.2fr 3fr; gap:20px; font-size:15px; font-weight:bold;">
          <div style="background:#ffffff; border-radius:10px; padding:15px; box-shadow:0 4px 12px rgba(0,0,0,0.08);">
            <h3 style="margin:0 0 12px; font-weight:bold; color:white; background:#507D4F; padding:6px 12px; border-radius:8px; text-transform:uppercase;">Materiales</h3>
            ${materiales}
          </div>
          <div style="background:#ffffff; border-radius:10px; padding:15px; box-shadow:0 4px 12px rgba(0,0,0,0.08);">
            ${usuarios}
          </div>
          <div style="background:#ffffff; border-radius:10px; padding:15px; box-shadow:0 4px 12px rgba(0,0,0,0.08); max-height:500px; overflow-y:auto;">
            <h3 style="margin:0 0 12px; font-weight:bold; color:white; background:#507D4F; padding:6px 12px; border-radius:8px; text-transform:uppercase;">Seguimiento de la Caja</h3>
            ${historial}
          </div>
        </div>
      `,
      width: 1850,
      confirmButtonText: 'Cerrar',
      confirmButtonColor: '#507D4F'
    });
  }, (error) => {
    console.error("Error al obtener datos:", error);
    Swal.fire("Error", "No se pudo cargar la información de la caja", "error");
  });
}

verDetalleCajaJAG(codigo_ag: string): void {
  this.indicadoresService.getUsuarioPorJAG(codigo_ag).subscribe((data) => {
    let usuarios = `
      <div style="margin-bottom:12px; font-weight:bold; display:flex; flex-direction:column; gap:24px;">
        <!-- Usuario CA Designado -->
        <div style="border-radius:8px; overflow:hidden; box-shadow:0 2px 8px rgba(0,0,0,0.08);">
          <div style="background:#8B2D2D; color:white; padding:8px 12px; font-weight:bold; text-transform:uppercase; font-size:15px;">
            Usuario Designado en Vendimia
          </div>
          <div style="padding:4px 12px; font-weight:bold; font-size:15px; color:black;">
            Información registrada desde el sistema Vendimia
          </div>
          <div style="background:white; padding:12px; border:1px solid #8B2D2D; color:black; font-weight:bold; display:flex; flex-direction:column; gap:6px;">
            ${data.usuarioCA
              ? `
                <div>Nombre: ${data.usuarioCA.nombre_completo}</div>
                <div>CI: ${data.usuarioCA.aut_us_ci}</div>
                <div>Celular: ${data.usuarioCA.aut_us_celular}</div>
                <div>Cargo: ${data.usuarioCA.car_descripcion}</div>
              `
              : `
                <div style="
                  background:#FFEEBD;
                  border:1px solid #8B2D2D;
                  border-radius:6px;
                  padding:10px;
                  display:flex;
                  align-items:center;
                  gap:10px;
                  font-weight:bold;
                  color:#5A4634;
                  font-size:15px;
                ">
                  <i class="fa fa-question-circle" style="color:#C9302C; font-size:18px;"></i>
                  No se encontró usuario designado
                </div>
              `}
          </div>
        </div>
        <hr>
        <!-- Usuario de Recepción -->
        <div style="border-radius:8px; overflow:hidden; box-shadow:0 2px 8px rgba(0,0,0,0.08);">
          <div style="background:#507D4F; color:white; padding:8px 12px; font-weight:bold; text-transform:uppercase; font-size:15px;">
            Usuario Registrado en APK SILO
          </div>
          <div style="padding:4px 12px; font-weight:bold; font-size:15px; color:black;">
            Información registrada desde el aplicativo móvil SILO
          </div>
          <div style="background:white; padding:12px; border:1px solid #507D4F; color:black; font-weight:bold; display:flex; flex-direction:column; gap:6px;">
            ${data.usuarioRecepcion.length > 0
              ? data.usuarioRecepcion.map((u: any) => `
                  <div>Nombre: ${u.nombre_completo}</div>
                  <div>CI: ${u.ci}</div>
                  <div>Cel: ${u.celular}</div>
                  <div>Estado: ${u.estado_caratula}</div>
                `).join('<hr style="border:0.5px solid #ddd; margin:6px 0;">')
              : `
                <div style="
                  background:#FFEEBD;
                  border:1px solid #507D4F;
                  border-radius:6px;
                  padding:10px;
                  display:flex;
                  align-items:center;
                  gap:10px;
                  font-weight:bold;
                  color:#5A4634;
                  font-size:15px;
                ">
                  <i class="fa fa-question-circle" style="color:#C9302C; font-size:18px;"></i>
                  No se encontró usuario de Recepcion
                </div>
              `}
          </div>
        </div>
      </div>
    `;
    let materiales = data.materiales.length > 0
      ? `
        <table style="width:100%; border-collapse:collapse; font-size:15px; font-weight:bold; border-radius:8px; overflow:hidden;">
          <thead style="background:#D5F5E3; color:black; text-transform:uppercase;">
            <tr>
              <th style="padding:10px; text-align:left; border-bottom:2px solid #507D4F;">Material</th>
              <th style="padding:10px; text-align:center; border-bottom:2px solid #507D4F;">Cantidad</th>
            </tr>
          </thead>
          <tbody>
            ${data.materiales.map((m: any, idx: number) => `
              <tr style="background:${idx % 2 === 0 ? '#F9FFF9' : '#FFFFFF'}; color:black; text-align:left;">
                <td style="padding:10px; border-bottom:1px solid #ccc;">${m.nombre_de_material}</td>
                <td style="padding:10px; text-align:center; border-bottom:1px solid #ccc;">${m.cantidad}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      ` : '<i>No hay materiales</i>';
    let historial = data.historial && data.historial.length > 0
        ? `
          <div style="max-height:480px; overflow-y:auto; border-radius:8px; border:1px solid #ccc;">
            ${data.historial.map((h: any, idx: number) => {
              const fecha = new Date(h.fecha_evento);
              return `
                <div style="display:grid; grid-template-columns:2fr 1.5fr 1.5fr 1fr 1fr; gap:10px; padding:10px; background:${idx % 2 === 0 ? '#F4F9F4' : '#FFFFFF'}; border-bottom:1px solid #ccc; color:black; align-items:center;">
                  <div>${h.nombre_completo}</div>
                  <div>${h.cargo_silo}</div>
                  <div>${h.estado_caratula}</div>
                  <div>${fecha.toLocaleDateString()}</div>
                  <div>${fecha.toLocaleTimeString()}</div>
                </div>
              `;
            }).join('')}
          </div>
        `
        : `
          <div style="
            background:#FFEEBD;
            border:1px solid #E0C97F;
            border-radius:8px;
            padding:12px;
            display:flex;
            align-items:center;
            gap:10px;
            color:#5A4634;
            font-weight:bold;
          ">
            <i class="fa fa-question-circle" style="color:#C9302C; font-size:18px;"></i>
            No hay historial
          </div>
        `;
    Swal.fire({
      html: `
        <div style="
          font-weight:bold;
          font-size:22px;
          background:#FFEEBD;
          color:#555555;
          padding:10px 16px;
          border-radius:8px;
          text-align:center;
          margin-bottom:20px;
          text-transform:uppercase;
        ">
          Detalle de Bolsa AG: ${codigo_ag}
        </div>
        <div style="display:grid; grid-template-columns:2fr 1.2fr 3fr; gap:20px; font-size:15px; font-weight:bold;">
          <div style="background:#ffffff; border-radius:10px; padding:15px; box-shadow:0 4px 12px rgba(0,0,0,0.08);">
            <h3 style="margin:0 0 12px; font-weight:bold; color:white; background:#507D4F; padding:6px 12px; border-radius:8px; text-transform:uppercase;">Materiales</h3>
            ${materiales}
          </div>
          <div style="background:#ffffff; border-radius:10px; padding:15px; box-shadow:0 4px 12px rgba(0,0,0,0.08);">
            ${usuarios}
          </div>
          <div style="background:#ffffff; border-radius:10px; padding:15px; box-shadow:0 4px 12px rgba(0,0,0,0.08); max-height:500px; overflow-y:auto;">
            <h3 style="margin:0 0 12px; font-weight:bold; color:white; background:#507D4F; padding:6px 12px; border-radius:8px; text-transform:uppercase;">Seguimiento de la Caja</h3>
            ${historial}
          </div>
        </div>
      `,
      width: 1850,
      confirmButtonText: 'Cerrar',
      confirmButtonColor: '#507D4F'
    });
  }, (error) => {
    console.error("Error al obtener datos:", error);
    Swal.fire("Error", "No se pudo cargar la información de la caja", "error");
  });
}

  mostrarDetalleFlujo(caja: any) {
    const rolesIda = ['LOGISTICO_NACIONAL','LOGISTICO_DEPARTAMENTAL','UTCA','JEFE_DE_AREA_AGROPECUARIA'];
    const rolesRetorno = ['JEFE_DE_AREA_AGROPECUARIA','UTCA','LOGISTICO_DEPARTAMENTAL','LOGISTICO_NACIONAL'];
    const flujoIdaHTML = rolesIda.map(rol => {
      const recepcion = caja.flujo_ida?.[rol]?.recepcion;
      const envio = caja.flujo_ida?.[rol]?.envio;
      const recIcon = recepcion === 1 ? '✅' : '❌';
      const envIcon = envio === 1 ? '✅' : '❌';
      if (rol === 'JEFE_DE_AREA_AGROPECUARIA') {
        return `<tr>
          <td class="role-cell" data-role="${rol}" data-side="ida" style="padding:8px;border:1px solid #d1d5da;font-weight:bold;font-size:15px;cursor:pointer;background:#fbfffb;">${rol.replace(/_/g,' ')}</td>
          <td style="padding:8px;text-align:center;border:1px solid #d1d5da;font-weight:bold;font-size:15px;color:#2b2b2b;">${recIcon}</td>
          <td style="padding:8px;text-align:center;border:1px solid #d1d5da;font-weight:bold;font-size:15px;color:#8a8a8a;">---</td>
        </tr>`;
      }
      return `<tr>
        <td class="role-cell" data-role="${rol}" data-side="ida" style="padding:8px;border:1px solid #d1d5da;font-weight:bold;font-size:15px;cursor:pointer;background:#fbfffb;">${rol.replace(/_/g,' ')}</td>
        <td style="padding:8px;text-align:center;border:1px solid #d1d5da;font-weight:bold;font-size:15px;color:#2b2b2b;">${recIcon}</td>
        <td style="padding:8px;text-align:center;border:1px solid #d1d5da;font-weight:bold;font-size:15px;color:#2b2b2b;">${envIcon}</td>
      </tr>`;
    }).join('');
    const flujoRetornoHTML = rolesRetorno.map(rol => {
      const recepcion = caja.flujo_retorno?.[rol]?.recepcion;
      const envio = caja.flujo_retorno?.[rol]?.envio;
      const recIcon = recepcion === 1 ? '✅' : '❌';
      const envIcon = envio === 1 ? '✅' : '❌';
      if (rol === 'JEFE_DE_AREA_AGROPECUARIA') {
        return `<tr>
          <td class="role-cell" data-role="${rol}" data-side="retorno" style="padding:8px;border:1px solid #f1dede;font-weight:bold;font-size:15px;cursor:pointer;background:#fff6f6;">${rol.replace(/_/g,' ')}</td>
          <td style="padding:8px;text-align:center;border:1px solid #f1dede;font-weight:bold;font-size:15px;color:#8a8a8a;">---</td>
          <td style="padding:8px;text-align:center;border:1px solid #f1dede;font-weight:bold;font-size:15px;color:#7a2b2b;">${envIcon}</td>
        </tr>`;
      }
      if (rol === 'LOGISTICO_NACIONAL') {
        return `<tr>
          <td class="role-cell" data-role="${rol}" data-side="retorno" style="padding:8px;border:1px solid #e6eef6;font-weight:bold;font-size:15px;cursor:pointer;background:#f6fbff;">${rol.replace(/_/g,' ')}</td>
          <td style="padding:8px;text-align:center;border:1px solid #e6eef6;font-weight:bold;font-size:15px;color:#24476a;">${recIcon}</td>
          <td style="padding:8px;text-align:center;border:1px solid #e6eef6;font-weight:bold;font-size:15px;color:#8a8a8a;">---</td>
        </tr>`;
      }
      return `<tr>
        <td class="role-cell" data-role="${rol}" data-side="retorno" style="padding:8px;border:1px solid #f0e8df;font-weight:bold;font-size:15px;cursor:pointer;background:#fffaf5;">${rol.replace(/_/g,' ')}</td>
        <td style="padding:8px;text-align:center;border:1px solid #f0e8df;font-weight:bold;font-size:15px;color:#3b3126;">${recIcon}</td>
        <td style="padding:8px;text-align:center;border:1px solid #f0e8df;font-weight:bold;font-size:15px;color:#3b3126;">${envIcon}</td>
      </tr>`;
    }).join('');
    Swal.fire({
      title: `FLUJO DE RETORNO: ${caja.codigo_unico_ag}`,
      html: `
        <div style="display:grid;grid-template-columns:1fr 1fr 340px;gap:14px;text-align:left;font-family:Inter, Arial, sans-serif;">
          <div style="background:#f7fff7;padding:12px;border-radius:10px;box-shadow:0 6px 18px rgba(79,93,74,0.06);border:1px solid #ecf3ea;">
            <h4 style="text-align:center;margin:0 0 10px 0;color:#507D4F;font-size:17px;font-weight:bold;">FLUJO DE IDA</h4>
            <table style="width:100%;border-collapse:collapse;font-size:15px;">
              <thead>
                <tr style="background:#eaf6ea;">
                  <th style="padding:8px;border:1px solid #dfe8df;font-weight:bold;color:#2d4d32;">ROL</th>
                  <th style="padding:8px;border:1px solid #dfe8df;font-weight:bold;color:#2d4d32;">RECEPCIÓN</th>
                  <th style="padding:8px;border:1px solid #dfe8df;font-weight:bold;color:#2d4d32;">ENVÍO</th>
                </tr>
              </thead>
              <tbody>${flujoIdaHTML}</tbody>
            </table>
          </div>
          <div style="background:#fff6f6;padding:12px;border-radius:10px;box-shadow:0 6px 18px rgba(192,57,43,0.05);border:1px solid #f6e5e5;">
            <h4 style="text-align:center;margin:0 0 10px 0;color:#c0392b;font-size:17px;font-weight:bold;">FLUJO DE RETORNO</h4>
            <table style="width:100%;border-collapse:collapse;font-size:15px;">
              <thead>
                <tr style="background:#fdecea;">
                  <th style="padding:8px;border:1px solid #f5dcd8;font-weight:bold;color:#7a2b2b;">ROL</th>
                  <th style="padding:8px;border:1px solid #f5dcd8;font-weight:bold;color:#7a2b2b;">RECEPCIÓN</th>
                  <th style="padding:8px;border:1px solid #f5dcd8;font-weight:bold;color:#7a2b2b;">ENVÍO</th>
                </tr>
              </thead>
              <tbody>${flujoRetornoHTML}</tbody>
            </table>
          </div>
          <div id="users-panel" style="background:#f7fff7;padding:12px;border-radius:10px;border:1px solid #ecf3ea;min-height:160px;box-shadow:0 6px 18px rgba(79,93,74,0.06);font-family:Inter,Arial,sans-serif;">
            <div id="users-content" style="font-size:15px;font-weight:bold;color:#333;line-height:1.4;max-height:240px;overflow:auto;padding-right:6px;">
              <div style="color:#6b6b6b;font-weight:bold;">Presione un ROL para ver responsable(s)</div>
            </div>
          </div>
        <br>
        <div style="margin-top:14px;text-align:center;font-size:15px;color:#444;font-weight:bold;">
          TOTAL MOVIMIENTOS: ${caja.total_movimientos} &nbsp; | &nbsp; FALTANTES: ${caja.faltantes}
        </div>
      `,
      width: 1550,
      didOpen: () => {
        const container = Swal.getHtmlContainer ? Swal.getHtmlContainer() : document;
        const panelEl = document.getElementById('users-content');
        if (!panelEl) return;
        const firstMatch = (obj:any, keys:string[]) => {
          if (!obj) return null;
          for (const k of keys) {
            if (Object.prototype.hasOwnProperty.call(obj, k) && obj[k]) return obj[k];
          }
          return null;
        };
        const asText = (v:any) => {
          if (!v && v !== 0) return 'Sin registro';
          if (Array.isArray(v)) return v.join(', ');
          if (typeof v === 'object') {
            return (v.nombre_completo||v.nombre||v.name||v.fullname||v.usuario||v.user||v.username) ?? JSON.stringify(v);
          }
          return String(v);
        };
        const recepKeys = ['recepcion_usuario','recepcion_user','recepcionUsuario','recepcion_nombre','usuario_recepcion','nombre_recepcion','usuario_recepcion_nombre','nombre_completo'];
        const envKeys = ['envio_usuario','envio_user','envioUsuario','envio_nombre','usuario_envio','nombre_envio','usuario_envio_nombre','nombre_completo'];
        const cells = (container as HTMLElement).querySelectorAll('.role-cell');
        cells.forEach((cell:Element) => {
          const el = cell as HTMLElement;
          const newEl = el.cloneNode(true) as HTMLElement;
          el.parentNode?.replaceChild(newEl, el);
        });
        const freshCells = (container as HTMLElement).querySelectorAll('.role-cell');
        freshCells.forEach((cell:Element) => {
          cell.addEventListener('click', () => {
            const td = cell as HTMLElement;
            const role = (td.dataset as DOMStringMap)['role']!;
            const side = (td.dataset as DOMStringMap)['side'] as 'ida'|'retorno';
            let html = `
              <div style="text-align:center;background:#ffffff;border-radius:6px;padding:6px 0;margin-bottom:10px;
                          color:#333;font-size:15px;font-weight:bold;letter-spacing:0.5px;">
                ${role.replace(/_/g,' ')}
              </div>
            `;
            const block = (titulo: string, valor: string, colorFondo: string, colorTexto: string) => `
              <div style="background:${colorFondo};padding:6px 10px;border-radius:6px;margin-bottom:6px;">
                <div style="font-weight:bold;color:${colorTexto};margin-bottom:4px;">${titulo}</div>
                <div style="color:#333;">${valor}</div>
              </div>
            `;
            if (side === 'ida') {
              const obj = caja.flujo_ida?.[role];
              const rRaw = firstMatch(obj, recepKeys);
              const eRaw = firstMatch(obj, envKeys);
              const rUser = asText(rRaw);
              const eUser = asText(eRaw);
              if (role === 'JEFE_DE_AREA_AGROPECUARIA') {
                html += block('Recepción', rUser, '#f9fbffbd', '#406e9cff');
              } else {
                html += block('Recepción', rUser, '#f9fbffbd', '#406e9cff');
                html += block('Envío', eUser, '#ffecec', '#7a2b2b');
              }
            } else {
              const obj = caja.flujo_retorno?.[role];
              const rRaw = firstMatch(obj, recepKeys);
              const eRaw = firstMatch(obj, envKeys);
              const rUser = asText(rRaw);
              const eUser = asText(eRaw);
              if (role === 'JEFE_DE_AREA_AGROPECUARIA') {
                html += block('Envío', eUser, '#ffecec', '#7a2b2b');
              } else if (role === 'LOGISTICO_NACIONAL') {
                html += block('Recepción', rUser, '#f9fbffbd', '#406e9cff');
              } else {
                html += block('Recepción', rUser, '#f9fbffbd', '#406e9cff');
                html += block('Envío', eUser, '#ffecec', '#7a2b2b');
              }
            }
            panelEl.innerHTML = html;
          });
        });
      },
      confirmButtonText: 'CERRAR',
      confirmButtonColor: '#507D4Fcc'
    });
  }


}
