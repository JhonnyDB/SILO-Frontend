import { Component, Input, OnInit,Renderer2  } from '@angular/core';
import { MaterialService } from '../../services/material.service'; // Servicio de materiales
import { Material } from '../../models/material.model'; // Modelo de material
import * as html2pdf from 'html2pdf.js';


@Component({
  selector: 'app-pdf',
  templateUrl: './pdf.component.html',
  styleUrls: ['./pdf.component.css'],
})
export class PdfComponent implements OnInit {
  
  constructor(private renderer: Renderer2) {}

  @Input() materialesConAlertas: Material[] = []; // Materiales que serán renderizados
  @Input() currentDate: string = ''; // Fecha actual para el pie de página

  ngOnInit() {
    if (!this.currentDate) {
      this.currentDate = new Date().toLocaleDateString(); // Establecer fecha actual si no se pasa
    }
  }

  generatePDF() {
    const element = document.getElementById('pdf-content');
    const options = {
      margin: [10, 10, 10, 10],
      filename: 'materiales_bajo_stock.pdf',
      html2canvas: { scale: 2 },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    html2pdf().from(element).set(options).save();
  }

  
}
