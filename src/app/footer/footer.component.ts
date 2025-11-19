import { Component } from '@angular/core';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-footer',
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.css']
})
export class FooterComponent {

  ngOnInit() {
  const userString = localStorage.getItem('user');
  if (userString) {
    const user = JSON.parse(userString);
    this.nombre = `${user.nombres} ${user.ap_paterno} ${user.ap_materno}`;
  }
}


  nombre: string = '';
  tipoMensaje: string = '';
  comentario: string = '';

enviarComentario() {
  if (!this.nombre || !this.tipoMensaje || !this.comentario) {
    Swal.fire({
      icon: 'warning',
      title: 'Campos incompletos',
      text: 'Por favor, completa todos los campos antes de enviar.',
      confirmButtonText: 'Entendido'
    });
    return;
  }

Swal.fire({
  title: '¿Seguro que quieres enviar este mensaje?',
  icon: 'question',
  showCancelButton: true,
  confirmButtonText: 'Sí, enviar',
  cancelButtonText: 'No, cancelar',
}).then((result) => {
  if (result.isConfirmed) {
    const mensaje =
      `Hola, mi nombre es *${this.nombre}*.\n` +
      `Quiero enviar una *${this.tipoMensaje}* :\n\n` +
      `"${this.comentario}"\n\n` +
      `*Quedo atent@ a su respuesta. ¡Gracias!* `;

    const numero = '59163251957';
    const url = `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`;
    window.open(url, '_blank');

    // Limpiar formulario
    this.nombre = '';
    this.tipoMensaje = '';
    this.comentario = '';
  }
});

}



}
