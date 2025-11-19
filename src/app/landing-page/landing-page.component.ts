import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-landing-page',
  templateUrl: './landing-page.component.html',
  styleUrls: ['./landing-page.component.css']
})
export class LandingPageComponent implements OnInit {

  title: string = 'Bienvenido a Nuestro Sistema de Logística';
  displayedText: string = '';  // Texto que se muestra en la pantalla
  typing: boolean = false;

  ngOnInit(): void {
    this.typeTitle();  // Inicia la animación de escritura cuando se carga el componente
  }

  typeTitle() {
    let index = 0;
    const interval = setInterval(() => {
      if (index < this.title.length) {
        this.displayedText += this.title[index++];  // Añade una letra por vez
        this.typing = true;
      } else {
        clearInterval(interval);  // Termina la escritura
        setTimeout(() => {
          this.deleteTitle();  // Llama a la función para borrar el texto después de un retraso
        }, 1000);  // Pausa de 1 segundo después de escribir todo
      }
    }, 90);  // Velocidad de escritura
  }

  deleteTitle() {
    const interval = setInterval(() => {
      if (this.displayedText.length > 0) {
        this.displayedText = this.displayedText.slice(0, -1);  // Borra una letra por vez
      } else {
        clearInterval(interval);  // Termina de borrar
        setTimeout(() => {
          this.typeTitle();  // Inicia la animación de escritura nuevamente
        }, 1000);  // Pausa de 1 segundo antes de escribir nuevamente
      }
    }, 90);  // Velocidad de borrado
  }
}
