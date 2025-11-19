import { Component, OnInit, OnDestroy } from '@angular/core';
import Swal from 'sweetalert2';
import jsQR from 'jsqr';
import * as QRCode from 'qrcode';
import { CaratulaAE, CaratulaAG } from '../../models/despacho.model';
import { DespachoService } from '../../services/despachos.service';
import { AuthService } from '../../services/auth.service';  // Servicio para obtener el usuario logueado
import { Router } from '@angular/router';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { firstValueFrom } from 'rxjs';

interface ScannedQR {
  name: string;
  content: string;
  image: string;
}

@Component({
  selector: 'app-qr-lector',
  templateUrl: './qr-lector.component.html',
  styleUrls: ['./qr-lector.component.css']
})

export class QrLectorComponent {

  isMobile: boolean = false;
  scannerActive: boolean = false;
  scannedCodes: ScannedQR[] = [];
  selectedAction: 'ENVIO' | 'RECEPCION' | null = null;
  estado_despacho: 'ENVIO' | 'RECEPCION' | null = null; // <--- Agregar esta línea
  lastScannedQR: string | null = null; // Almacena el último QR escaneado

  title = 'Lector QR';
  displayedText = '';
  typing = false;
  display: boolean = false;

  usuarioReceptorId: number | null = null; // Variable para almacenar el ID del usuario logueado

  constructor(
    private authService: AuthService, // Inyectamos el servicio correctamente
    private despachoService: DespachoService, // Agrega esto
  ) {
    this.detectMobile();
  }

  ngOnInit() {
    this.typeTitle();
    this.usuarioReceptorId = this.authService.getUserId();
    console.log('ID del usuario logueado:', this.usuarioReceptorId);
    this.detectCameras();
    this.verificarQRDesdeURL();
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


  detectMobile() {
    const userAgent = navigator.userAgent;
    this.isMobile = /Mobi|Android|iPhone|iPad/i.test(userAgent);
  }

  selectedDeviceId: string | undefined;
  availableDevices: MediaDeviceInfo[] = [];
  qrScanner: any;
  scannedData: string = '';

startScanner() {
  this.qrScanner = new Html5QrcodeScanner(
    'qr-reader',
    { fps: 10, qrbox: { width: 250, height: 250 } },
    false
  );

  this.qrScanner.render(
    (decodedText: string) => this.onScanSuccesss(decodedText),
    (errorMessage: string) => console.warn(`Error en escaneo: ${errorMessage}`)
  );

  // Usamos observer en lugar de timeout
  this.traducirScannerUI();
}


traducirScannerUI() {
  const target = document.getElementById('qr-reader');
  if (!target) return;

  const observer = new MutationObserver(() => {
    this.reemplazarTextosScanner(target!);
  });

  observer.observe(target, {
    childList: true,
    subtree: true
  });

  // Aplicar inmediatamente también (por si ya están renderizados)
  this.reemplazarTextosScanner(target);
}
reemplazarTextosScanner(root: HTMLElement) {
  const textMap: { [key: string]: string } = {
    'Camera permissions denied.': 'Permisos de cámara denegados.',
    'No cameras found.': 'No se encontraron cámaras.',
    'Request camera permissions': 'Solicitar permisos de cámara',
    'Stop scanning': 'Detener escaneo',
    'Start scanning': 'Iniciar escaneo',
    'Scan using camera': 'Escanear usando cámara',
    'Scan using file': 'Escanear desde archivo',
    'File': 'Archivo',
    'Or choose file': 'O seleccionar archivo',
    'Select camera': 'Seleccionar cámara',
    'Switch camera': 'Cambiar cámara'
  };

  root.querySelectorAll('*').forEach(el => {
    const node = el.firstChild;
    if (node && node.nodeType === 3) {
      const original = node.textContent?.trim() || '';
      const traducido = textMap[original];
      if (traducido) node.textContent = traducido;
    }

    // Placeholders
    if ((el as HTMLInputElement).placeholder && textMap[(el as HTMLInputElement).placeholder]) {
      (el as HTMLInputElement).placeholder = textMap[(el as HTMLInputElement).placeholder];
    }
  });
}

  agsEscaneadas: string[] = [];
  aesEscaneadas: string[] = [];

  async onScanSuccesss(result: string) {
    if (result === this.scannedData) return;

    this.scannedData = result;

    // 🔍 Extraer código de ag_unico o ae_unico desde la URL (si aplica)
    let codigo = result;

    try {
      const url = new URL(result);
      const ag = url.searchParams.get('ag_unico');
      const ae = url.searchParams.get('ae_unico');

      if (ag) {
        codigo = ag.trim();
      } else if (ae) {
        codigo = ae.trim();
      }
    } catch (e) {
      // Si no es URL válida, asumimos que es el código directamente
      codigo = result.trim();
    }

    try {
      // ✅ Validar el código extraído
      const validacion = await firstValueFrom(this.despachoService.validarCodigoCaratula(codigo));

      if (validacion.tipo === 'AG') {
        this.agsEscaneadas.push(codigo);
        Swal.fire('AG Escaneado', `AG: "${codigo}" escaneado correctamente.`, 'success');
      } else if (validacion.tipo === 'AE') {
        this.aesEscaneadas.push(codigo);
        Swal.fire('AE Escaneado', `AE: "${codigo}" escaneado correctamente.`, 'success');
      } else {
        Swal.fire('Error', `El código "${codigo}" no pertenece a una carátula válida.`, 'error');
        return;
      }

      this.scannedCodes.push({
        name: `${validacion.tipo}-${codigo}.jpg`,
        content: codigo,
        image: 'assets/qr_escaneado_celular.png',
      });

      this.qrScanner.clear();

    } catch (error: any) {
      console.error('Error en validación:', error);

      let mensaje = 'Error desconocido';
      if (typeof error === 'string') {
        mensaje = error;
      } else if ('message' in error) {
        mensaje = error.message;
      } else if (error?.error?.mensaje) {
        mensaje = error.error.mensaje;
      } else {
        mensaje = JSON.stringify(error);
      }

      Swal.fire({
        icon: 'error',
        title: 'Error en la validación',
        html: `
          <b>Código escaneado (raw):</b> "${result}"<br>
          <b>Código utilizado:</b> "${codigo}"<br>
          <b>Error:</b> ${mensaje}
        `
      });
    }
  }

  isAG(qr: string): boolean {
    // Por ejemplo: AGs tienen 5 dígitos
    return /^\d{5}$/.test(qr);
  }

  isAE(qr: string): boolean {
    // Por ejemplo: AEs tienen 7 dígitos
    return /^\d{7}$/.test(qr);
  }

// Función para extraer tanto el despacho ID como el ID de la bolsa o caja
extractDespachoIdAndBolsa(qrContent: string): { despachoId: number | null, bolsaId: string | null, cajaId: string | null } {
  // Buscar el ID del despacho en el QR
  const despachoMatch = qrContent.match(/Despacho ID: (\d+)/);
  const despachoId = despachoMatch ? parseInt(despachoMatch[1], 10) : null;

  // Buscar el ID de la bolsa en el QR (ejemplo: Bolsa Censal 1)
  const bolsaMatch = qrContent.match(/Bolsa Censal (\d+)/);
  const bolsaId = bolsaMatch ? bolsaMatch[1] : null;

  // Buscar el ID de la caja en el QR (ejemplo: Caja: caja_despacho_1)
  const cajaMatch = qrContent.match(/Caja: (caja_despacho_\d+)/);
  const cajaId = cajaMatch ? cajaMatch[1] : null;

  console.log(`Despacho detectado: ${despachoId}, Bolsa detectada: ${bolsaId}, Caja detectada: ${cajaId}`);

  return { despachoId, bolsaId, cajaId };
}

      // Función para determinar si el QR corresponde a una caja
      isCaja(qrContent: string): boolean {
          return qrContent.toLowerCase().includes('caja');
      }

      // Función para determinar si el QR corresponde a una bolsa
      isBolsa(qrContent: string): boolean {
          return qrContent.toLowerCase().includes('bolsa');
      }

    verificarQRDesdeURL() {
      const urlParams = new URLSearchParams(window.location.search);
      const qrData = urlParams.get("data"); // Aquí se captura el QR

      if (qrData) {
        Swal.fire("Código QR Escaneado", `Contenido: ${qrData}`, "success");
      }
    }


    ngOnDestroy() {
      if (this.qrScanner) {
        this.qrScanner.clear();
      }
    }

  detectCameras(): void {
    navigator.mediaDevices.enumerateDevices().then((devices) => {
      this.availableDevices = devices.filter(device => device.kind === 'videoinput');
      // Intenta seleccionar la cámara trasera
      const backCamera = this.availableDevices.find(device =>
        device.label.toLowerCase().includes('back') ||
        device.label.toLowerCase().includes('rear')
      );
      this.selectedDeviceId = backCamera ? backCamera.deviceId : this.availableDevices[0]?.deviceId;
    });
  }

  // Nueva función para verificar si el despacho existe en el backend


  async generateQRCode(content: string): Promise<string> {
    return QRCode.toDataURL(content, { scale: 10 });
  }

  async decodeQR(imageData: string): Promise<string | null> {
    return new Promise((resolve) => {
      const image = new Image();
      image.src = imageData;
      image.onload = () => {
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        if (!context) return resolve(null);

        canvas.width = image.width;
        canvas.height = image.height;
        context.drawImage(image, 0, 0, canvas.width, canvas.height);

        const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height);

        resolve(code ? code.data : null);
      };
    });
  }


  sendDespachoToReceptor() {
    const usuarioReceptorId = this.authService.getUserId();

    // Validaciones iniciales
    if (!this.selectedAction || (this.selectedAction !== 'ENVIO' && this.selectedAction !== 'RECEPCION')) {
      Swal.fire('Error', 'Debe seleccionar una acción válida (Recepción o Envío).', 'error');
      return;
    }

    if (!usuarioReceptorId) {
      Swal.fire('Error', 'No se encontró el ID del usuario logueado.', 'error');
      return;
    }

    if (this.agsEscaneadas.length === 0 && this.aesEscaneadas.length === 0) {
      Swal.fire('Error', 'Debes escanear al menos un código AG o AE.', 'error');
      return;
    }

    // Mostrar preview de los datos escaneados
    Swal.fire({
      title: 'Confirmar Envío',
      html: `
        <strong>Acción:</strong> ${this.selectedAction}<br>
        <strong>ID Usuario:</strong> ${usuarioReceptorId}<br><br>
        <strong>AGs escaneados:</strong><pre style="text-align:left">${this.agsEscaneadas.length > 0 ? JSON.stringify(this.agsEscaneadas, null, 2) : 'Ninguno'}</pre>
        <strong>AEs escaneados:</strong><pre style="text-align:left">${this.aesEscaneadas.length > 0 ? JSON.stringify(this.aesEscaneadas, null, 2) : 'Ninguno'}</pre>
      `,
      icon: 'info',
      showCancelButton: true,
      confirmButtonText: 'Enviar',
      cancelButtonText: 'Cancelar',
      width: '60%'
    }).then((result) => {
      if (!result.isConfirmed) return;

      // Formatear datos para AGs
      if (this.agsEscaneadas.length > 0) {
        const dataAG: CaratulaAG = {
          id_usuario: usuarioReceptorId,
          estado_caratula: this.selectedAction as 'ENVIO' | 'RECEPCION',
          ags_qr: [
            {
              ags: [...new Set(this.agsEscaneadas.sort())]
            }
          ]
        };

        this.despachoService.createCaratulaAG(dataAG).subscribe(
          () => Swal.fire('Éxito', 'Carátulas AG enviadas correctamente.', 'success'),
          error => {
            const mensaje = error?.error?.mensaje || error?.error?.message || JSON.stringify(error);
            Swal.fire('Error', `Error al enviar AGs: ${mensaje}`, 'error');
          }
        );
      }

      if (this.aesEscaneadas.length > 0) {
        const dataAE: CaratulaAE = {
          id_usuario: usuarioReceptorId,
          estado_caratula: this.selectedAction as 'ENVIO' | 'RECEPCION',
          aes_qr: [
            {
              aes: [...new Set(this.aesEscaneadas.sort())]
            }
          ]
        };

        this.despachoService.createCaratulaAE(dataAE).subscribe(
          () => Swal.fire('Éxito', 'Carátulas AE enviadas correctamente.', 'success'),
          error => {
            const mensaje = error?.error?.mensaje || error?.error?.message || JSON.stringify(error);
            Swal.fire('Error', `Error al enviar AEs: ${mensaje}`, 'error');
          }
        );
      }


      this.resetScanner(); // Limpiar listas escaneadas y estado
    });
  }


  removeCode(index: number) {
    this.scannedCodes.splice(index, 1);
    Swal.fire('Eliminado', 'El código QR ha sido eliminado.', 'info');
  }

  resetScanner() {
    this.scannedCodes = [];
    this.agsEscaneadas = [];
    this.aesEscaneadas = []; // ← Añadido aquí
    this.selectedAction = null;
  }


  toggleAction(action: 'ENVIO' | 'RECEPCION') {
    if (this.selectedAction === action) {
      this.selectedAction = null;
      this.estado_despacho = null;
    } else {
      this.selectedAction = action;
      this.estado_despacho = action;
    }
    console.log('Estado despacho seleccionado:', this.estado_despacho);
  }

}
