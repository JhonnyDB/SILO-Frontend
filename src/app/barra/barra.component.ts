import { Component } from '@angular/core';
import { AuthService } from '../services/auth.service'; // Servicio de autenticación
import { MenuService } from '../services/menu.service'; // Servicio de autenticación
import Swal from 'sweetalert2'; // Importa SweetAlert2
import { MaterialService } from '../services/material.service'; // Servicio de materiales
import { Material } from '../models/material.model'; // Modelo de material
import { SalidaMaterialService } from '../services/salida-material.service'; // Servicio de materiales
import { jsPDF } from 'jspdf'; // Importar jsPDF
import 'jspdf-autotable'; // Asegúrate de importar autoTable
import * as html2pdf from 'html2pdf.js';
import { DespachoService } from '../services/despachos.service'; // Servicio de materiales

@Component({
  selector: 'app-barra',
  templateUrl: './barra.component.html',
  styleUrls: ['./barra.component.css']
})

export class BarraComponent {
  constructor(
    private authService: AuthService,
    private materialService: MaterialService,
    private salidaMaterialService: SalidaMaterialService,
    private confirmarSalidasService: MenuService,
    private despachoService: DespachoService
  ){}

  currentPassword: string = '';
  newPassword: string = '';
  confirmPassword: string = '';
  materialesConAlertas: Material[] = [];
  showNewPassword: boolean = false;
  showConfirmPassword: boolean = false;
  menuAbierto = false;
  formularioVisible = false;

  toggleNewPasswordVisibility() {
    this.showNewPassword = !this.showNewPassword;
  }

  toggleConfirmPasswordVisibility() {
    this.showConfirmPassword = !this.showConfirmPassword;
  }


  ngOnInit(): void {
    this.obtenerMaterialesConAlertas();
    this.calcularTotalEntradas();
  }

  obtenerMaterialesConAlertas() {
    this.materialService.getMaterialsAlert().subscribe(
      (data) => {
        this.materialesConAlertas = data;
      },
      (error) => {
        console.error('Error al obtener los materiales con alertas:', error);
      }
    );
  }

  toggleMenu() {
    this.menuAbierto = !this.menuAbierto;
  }

  mostrarFormularioActualizar() {
    this.formularioVisible = true;
    this.menuAbierto = false;
  }

  cerrarFormulario() {
    const overlay = document.querySelector('.overlay');
    if (overlay) {
      overlay.classList.add('closing');
    }
    setTimeout(() => {
      this.formularioVisible = false;
    }, 500);
    this.currentPassword = '';
    this.newPassword = '';
    this.confirmPassword = '';
  }


  getUserName(): string | null {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    return `${user?.nombres || ''} ${user?.ap_paterno || ''} ${user?.ap_materno || ''}`.trim();
  }

  updatePassword() {
    if (!this.currentPassword || !this.newPassword || !this.confirmPassword) {
      Swal.fire('Error', 'Todos los campos son obligatorios. Por favor, complete todos los campos.', 'error');
      return;
    }
    if (this.newPassword !== this.confirmPassword) {
      Swal.fire('Error', 'Las nuevas contraseñas no coinciden, verifique', 'error');
      return;
    }
    if (this.currentPassword === this.newPassword) {
      Swal.fire('Error', 'La nueva contraseña no puede ser la misma que la actual.', 'error');
      return;
    }
    Swal.fire({
      title: '¿Estás seguro?',
      text: '¿Deseas actualizar tu contraseña?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, actualizar',
      cancelButtonText: 'Cancelar',
      didOpen: () => {
        const swalContainer = document.querySelector('.swal2-container');
        if (swalContainer) {
          swalContainer.setAttribute('style', 'z-index: 999999 !important;');
        }
      }
    }).then((result) => {
      if (result.isConfirmed) {
        this.authService.updatePassword(this.currentPassword, this.newPassword, this.confirmPassword).subscribe({
          next: (response) => {
            Swal.fire('Éxito', response.message, 'success');
            this.currentPassword = '';
            this.newPassword = '';
            this.confirmPassword = '';
          },
          error: (error) => {
            Swal.fire('Error', error.error.message, 'error');
          }
        });
      }
    });
  }

  cerrarSesion() {
    Swal.fire({
      title: '¿Estás seguro de que deseas cerrar sesión?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, cerrar sesión',
      cancelButtonText: 'No',
      reverseButtons: true,
    }).then((result) => {
      if (result.isConfirmed) {
        this.authService.logout();
        Swal.fire({
          icon: 'success',
          title: 'Sesión cerrada',
          showConfirmButton: false,
          timer: 1500
        });
      } else if (result.dismiss === Swal.DismissReason.cancel) {
        Swal.fire({
          icon: 'info',
          title: 'Operación cancelada',
          showConfirmButton: false,
          timer: 1000
        });
      }
    });
    const cancelButton = Swal.getCancelButton();
    const confirmButton = Swal.getConfirmButton();
    if (cancelButton) {
      cancelButton.style.backgroundColor = '#d33';
      cancelButton.style.color = 'white';
      cancelButton.style.border = 'none';
    }
    if (confirmButton) {
      confirmButton.style.backgroundColor = '#5F8665';
      confirmButton.style.color = 'white';
      confirmButton.style.border = 'none';
    }
  }

  currentDate: string = new Date().toLocaleDateString();

  mostrarAlertas() {
    Swal.fire({
      title: '¡Alerta! - Stock bajo de Materiales',
      html: `
        <div style="font-size: 16px; color: #333; text-align: left; max-height: 400px; overflow-y: auto;">
          <p><strong>Total de materiales: ${this.materialesConAlertas.length}</strong></p>
          <hr>
          <ul style="list-style-type: none; padding-left: 0;">
            ${this.materialesConAlertas.map(material =>
              `<li style="padding: 10px; background-color: #f8f9fa; margin-bottom: 5px; border-radius: 5px; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);">
                <strong>${material.nombre_de_material}</strong> -
                <span style="color: ${material.stock <= 100 ? '#dc3545' : '#F1E3A4'};">Stock: ${material.stock}</span>
              </li>`
            ).join('')}
          </ul>
        </div>
      `,
      confirmButtonText: `<i class="fas fa-download" style="margin-right: 10px;"></i> Descargar PDF`,
      confirmButtonColor: '#28a745',
      customClass: {
        confirmButton: 'btn-download-pdf'
      },
      preConfirm: () => this.descargarPDF(),
      didOpen: () => {
        const confirmButton = Swal.getConfirmButton();
        if (confirmButton) {
          confirmButton.style.display = 'inline-flex';
          confirmButton.style.alignItems = 'center';
          confirmButton.style.backgroundColor = '#577C5B';
          confirmButton.style.color = 'white';
          confirmButton.style.fontSize = '16px';
          confirmButton.style.padding = '12px 24px';
          confirmButton.style.border = 'none';
          confirmButton.style.borderRadius = '8px';
          confirmButton.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
          confirmButton.style.fontWeight = 'bold';
          confirmButton.style.transition = 'all 0.3s ease';
          confirmButton.style.cursor = 'pointer';
          confirmButton.style.textAlign = 'center';
          confirmButton.addEventListener('mouseenter', () => {
            confirmButton.style.backgroundColor = '#568d68';
            confirmButton.style.transform = 'scale(1.05)';
            confirmButton.style.boxShadow = '0 6px 8px rgba(0, 0, 0, 0)';
          });
          confirmButton.addEventListener('mouseleave', () => {
            confirmButton.style.backgroundColor = '#577C5B';
            confirmButton.style.transform = 'scale(1)';
            confirmButton.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
          });
          confirmButton.addEventListener('mousedown', () => {
            confirmButton.style.backgroundColor = '#1e7e34';
          });
          confirmButton.addEventListener('mouseup', () => {
            confirmButton.style.backgroundColor = '#28a745';
          });
        }
      }
    });
  }

mostrarPDF: boolean = false;
cargandoPDF: boolean = false;

descargarPDF() {
  this.cargandoPDF = true;
  const doc = new jsPDF();
  const margin = 20; // Márgenes
  const logoWidth = 40;
  const logoHeight = 40;
  const logoUrl = 'assets/logo_censo_ine.jfif';
  const fecha = new Date().toLocaleDateString();
  doc.addImage(logoUrl, 'JPEG', margin, margin, logoWidth, logoHeight);
  doc.setFont('Segoe UI', 'normal');
  doc.setFontSize(12);
  doc.setTextColor(44, 62, 80);
  doc.text('Lista de Materiales con Stock Bajo o Igual a 100', margin + logoWidth + 10, margin + 10);
  doc.setFontSize(12);
  doc.setTextColor(127, 140, 141);
  doc.text('Estos son los materiales con bajo stock. Por favor, considere realizar nuevas órdenes.', margin + logoWidth + 10, margin + 20);
  const tableStartY = margin + logoHeight + 30;
  const pageHeight = doc.internal.pageSize.height - margin;
  const maxTableHeight = pageHeight - tableStartY - 30;
  const headers = ['Código', 'Nombre', 'Stock', 'Color', 'Descripción'];
  const rows = this.materialesConAlertas.map(material => [
    material.codigo_de_material || '',
    material.nombre_de_material || '',
    material.stock || '',
    material.color || '',
    material.detalle_de_material || ''
  ]);
  (doc as any).autoTable({
    head: [headers],
    body: rows,
    startY: tableStartY,
    theme: 'grid',
    headStyles: {
      fillColor: [39, 174, 96],
      textColor: [255, 255, 255],
      fontSize: 10,
      fontStyle: 'bold'
    },
    bodyStyles: {
      fontSize: 10,
      textColor: [44, 62, 80],
    },
    columnStyles: {
      0: { halign: 'center' },
      2: { halign: 'center', fontStyle: 'bold', textColor: [231, 76, 60] },
      3: { halign: 'center', textColor: [52, 152, 219] },
    },
    margin: { top: 10 },
    maxHeight: maxTableHeight,
  });
  const footerY = doc.internal.pageSize.height - margin - 10;
  doc.setTextColor(127, 140, 141);
  doc.text(`Generado el: ${fecha}`, margin, footerY);
  const nombrePDF = `Materiales_Alerta_${fecha.replace(/\//g, '-')}.pdf`;
  doc.save(nombrePDF);
  this.cargandoPDF = false;
}

totalMaterialesPendientes: number = 0;


  getUserId(): number | null {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    return user?.id_usuario || null;
  }

  calcularTotalEntradas() {
    const id_usuario = this.getUserId();
    if (!id_usuario) {
      this.totalMaterialesPendientes = 0;
      return;
    }
    this.salidaMaterialService.getSalidasPorUsuario(id_usuario).subscribe(data => {
      this.totalMaterialesPendientes = Object.values(data).reduce((total: number, grupo: any) => {
        return total + (grupo.materiales?.length || 0);
      }, 0);
    });
  }


actualizarTotalPendientes() {
  const id_usuario = this.getUserId();
  if (id_usuario !== null) {
    this.salidaMaterialService.getSalidasPorUsuario(id_usuario).subscribe((data) => {
      this.totalMaterialesPendientes = data.totalPendientes || 0;
    });
  }
}


mostrarPendientes() {
  const id_usuario = this.getUserId();
  if (!id_usuario) {
    Swal.fire('Error', 'Usuario no encontrado', 'error');
    return;
  }
  this.salidaMaterialService.getSalidasPorUsuario(id_usuario).subscribe(data => {
    if (Object.keys(data).length === 0) {
      Swal.fire('Sin Ingresos de Materiales', 'No hay Ingresos Pendientes al almacen departamental en estado de Revisión', 'info');
      return;
    }
    let htmlContent = `<form id="revisionForm" style="display: flex; flex-wrap: wrap; gap: 20px; font-weight: bold; font-size: 15px;">`;
    for (const emisor of Object.keys(data)) {
      htmlContent += `
        <div style="flex: 1 1 100%; background-color: #f1f1f1; padding: 10px; border-radius: 8px;">
          <div style="background-color: #507D4F; color: white; padding: 6px 10px; border-radius: 6px; margin-bottom: 10px; text-align: center; text-transform: uppercase; font-weight: bold; font-size: 15px;">
            ${emisor}
          </div>
          <div style="display: flex; border-bottom: 1px solid #ccc; padding-bottom: 5px; margin-bottom: 5px; font-weight: bold; font-size: 15px; text-align: center;">
            <div style="flex: 2; display: flex; justify-content: center; align-items: center;">Material</div>
            <div style="flex: 1; display: flex; justify-content: center; align-items: center;">Estado</div>
            <div style="flex: 1; display: flex; justify-content: center; align-items: center;">Descripcion</div>
            <div style="flex: 1; display: flex; justify-content: center; align-items: center;">Motivo</div>
            <div style="flex: 1; display: flex; justify-content: center; align-items: center;">Cantidad</div>
            <div style="flex: 1; display: flex; justify-content: center; align-items: center;">Fecha</div>
            <div style="flex: 0.5; display: flex; justify-content: center; align-items: center;">✔</div>
            <div style="flex: 1; display: flex; justify-content: center; align-items: center;">Observación</div>
          </div>`;
      for (const mat of data[emisor].materiales) {
        const idMaterial = `${mat.id_entrada_salida}`;
        const clasificacion = mat.clasificacion === 'BUENO' ? 'NUEVO' : mat.clasificacion;
        htmlContent += `
          <div style="display: flex; align-items: center; padding: 4px 0; border-bottom: 1px dashed #ddd; font-weight: bold; font-size: 15px;">
            <div style="flex: 2; display: flex; align-items: center; justify-content: flex-start; color: #333;">${mat.nombre_de_material}</div>
            <div style="flex: 1; background-color: #fff3cd; padding: 2px 6px; border-radius: 4px; text-align: center; color: #856404;">
              ${clasificacion}
            </div>
            <div style="flex: 1; text-align: center;">
              <span style="background-color: #ffffffff; color: #000000ff; padding: 2px 8px; border-radius: 4px; font-weight: bold;">
                ${mat.descripcion}
              </span>
            </div>
            <div style="flex: 1; text-align: center;">
              <span style="color: #000000b3; padding: 2px 8px; border-radius: 4px; font-weight: bold;">
                ${mat.motivo}
              </span>
            </div>
            <div style="flex: 1; text-align: center;">
              <span style="background-color: #f8c471; color: #7a4b00; padding: 2px 8px; border-radius: 4px; font-weight: bold;">
                ${mat.cantidad_de_materiales}
              </span>
            </div>
            <div style="flex: 1; text-align: center; color: #666;">
              ${new Date(mat.fecha_solicitud).toLocaleDateString()}
            </div>
            <div style="flex: 0.5; text-align: center;">
              <input type="checkbox"
                name="check-${idMaterial}"
                data-nombre="${mat.nombre_de_material}"
                onchange="
                  const obs = document.querySelector('[name=obs-${idMaterial}]');
                  if(this.checked){
                    obs.value = '';
                    obs.disabled = true;
                  } else {
                    obs.disabled = false;
                  }"
                style="width: 22px; height: 22px; cursor: pointer; accent-color: red;" />
            </div>
            <div style="flex: 1;">
              <input type="text"
                name="obs-${idMaterial}"
                placeholder="Observación..."
                style="width: 100%; padding: 4px; border: 1px solid #ccc; border-radius: 4px; font-weight: bold; font-size: 15px;" />
            </div>
          </div>`;
      }
      htmlContent += `</div>`;
    }
    htmlContent += `</form>`;
    Swal.fire({
      title: `<div style="background-color: #507D4F; color: white; padding: 10px; border-radius: 6px; text-transform: uppercase; font-size: 24px; font-weight: bold;">Ingresos en Revisión</div>`,
      html: `<div style="max-height: 900px; overflow-y: auto;">${htmlContent}</div>`,
      width: '1500px',
      confirmButtonText: 'Enviar',
      showCancelButton: true,
      cancelButtonText: 'Cerrar',
      preConfirm: async () => {
        const form = document.getElementById('revisionForm') as HTMLFormElement;
        const checkboxes = form.querySelectorAll('input[type="checkbox"]');
        const ids_aceptados: number[] = [];
        const observaciones: { id_entrada_salida: number; observacion: string }[] = [];
        const noMarcados: string[] = [];
        (checkboxes as NodeListOf<HTMLInputElement>).forEach(cb => {
          const id = cb.getAttribute('name')?.replace('check-', '');
          const obsInput = form.querySelector(`input[name="obs-${id}"]`) as HTMLInputElement;
          const id_entrada_salida = parseInt(id || '0');
          if (!cb.checked) {
            if (!obsInput.value.trim()) {
              obsInput.style.border = '2px solid red';
              noMarcados.push(cb.getAttribute('data-nombre') || 'Material');
            } else {
              obsInput.style.border = '1px solid #ccc';
              observaciones.push({ id_entrada_salida, observacion: obsInput.value.trim() });
            }
          } else {
            obsInput.style.border = '1px solid #ccc';
            ids_aceptados.push(id_entrada_salida);
          }
        });
        if (noMarcados.length > 0) {
          Swal.showValidationMessage('Debes justificar todos los materiales no marcados.');
          return false; // ⬅️ ✅ retornamos explícitamente
        }
        try {
          const payload = {
            ids_aceptados,
            observaciones
          };
          console.log('🚀 Enviando payload al backend:', payload); // ⬅️ DEBUG
          await this.confirmarSalidasService.confirmarSalidasDeMaterial(payload).toPromise();
          Swal.fire('Confirmado', 'Las salidas fueron registradas correctamente.', 'success');
          return true; // ⬅️ ✅ retornamos explícitamente
        } catch (err) {
          console.error('❌ Error al confirmar salidas:', err);
          Swal.showValidationMessage('Error al enviar la solicitud.');
          return false; // ⬅️ ✅ retornamos explícitamente
        }
      }
      });
    }, error => {
      Swal.fire('Error', 'No se pudieron cargar las salidas', 'error');
    });
  }

  totalCodigosPendientes = 0;
  codigosPendientes: any = {};

mostrarCodigosPendientes() {
  this.despachoService.postCodigosPorUsuario().subscribe({
    next: (res) => {
      const codigosPendientes = res?.codigos_por_usuario || {};
      this.totalCodigosPendientes = (Object.values(codigosPendientes) as any[][])
      .reduce((total, arr) => total + arr.length, 0);
      if (this.totalCodigosPendientes === 0) {
        Swal.fire({
          title: `<div style="background-color:#567B60; color:white; padding:10px; border-radius:6px; font-size:16px;">Códigos pendientes</div>`,
          html: `<div style="margin-top:15px; font-size:15px; font-weight:bold; text-align:center;">
                  No tienes códigos pendientes por recepcionar.</div>`,
          width: 500,
          showCloseButton: false,
          showConfirmButton: true,
          confirmButtonText: 'Cerrar',
          confirmButtonColor: '#567B60'
        });
        return;
      }
      let html = `
        <div style="margin-bottom:15px; font-size:19px; font-weight:bold; background-color:#567B60; color:white; padding:10px; border-radius:6px; text-align:center;">
          CÓDIGOS PENDIENTES POR RECEPCIONAR
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:15px; margin-top:10px; justify-content:center;">
      `;
      for (const tipo of Object.keys(codigosPendientes)) {
        codigosPendientes[tipo].forEach((c: any) => {
          const flujoMostrado = c.flujo === 'IDA' ? 'EN TRANSITO' : c.flujo;
          html += `
            <div style="
              border: 1px solid #567B60;
              border-radius: 10px;
              padding: 12px;
              width: 240px;
              background-color: #eef6f1;
              font-size: 15px;
              font-weight: bold;
              color: #333;
              box-shadow: 2px 2px 6px rgba(0,0,0,0.15);
            ">
              <div style="margin-bottom:8px; font-size:15px; font-weight:bold; color:white; background-color:#567B60; padding:6px; border-radius:6px; text-align:center;">
                ${tipo.toUpperCase()}
              </div>
              <div style="margin-bottom:4px;">
                <strong>Código:</strong>
                <span style="background-color:#FFFACD; padding:2px 6px; border-radius:4px; text-transform:uppercase; font-weight:bold;">
                  ${c.codigo}
                </span>
              </div>
              <div style="margin-bottom:4px;"><strong>Flujo:</strong> ${flujoMostrado}</div>
              <div style="margin-bottom:4px;"><strong>Número de envíos:</strong>
                <span style="background-color:orange; color:white; padding:2px 6px; border-radius:4px;">
                  ${c.numero_envios}
                </span>
              </div>
              <hr>
              <div style="margin-bottom:4px; padding:3px 6px; border-radius:4px;">
                <strong>Responsable de envio:</strong> ${c.nombre_origen}
              </div>
              <div>${c.rol_origen_nombre}</div>
            </div>
          `;
        });
      }
      html += `</div>`;
      html += `
        <div style="text-align:center; margin-top:20px;">
          <button id="btnCerrarPendientes" style="
            background-color:red;
            color:white;
            padding:8px 20px;
            border:none;
            border-radius:6px;
            font-weight:bold;
            font-size:15px;
            cursor:pointer;
          ">Cerrar Pendientes</button>
        </div>
      `;
      Swal.fire({
        html,
        width: 1500,
        showCloseButton: false,
        showConfirmButton: false,
        didRender: () => {
          const btn = document.getElementById('btnCerrarPendientes');
          if (btn) {
            btn.addEventListener('click', () => Swal.close());
          }
        }
      });
    },
    error: (err) => {
      console.error('Error al obtener códigos por usuario:', err);
      Swal.fire('Error', 'No se pudo obtener los códigos pendientes.', 'error');
    }
  });
}

}
