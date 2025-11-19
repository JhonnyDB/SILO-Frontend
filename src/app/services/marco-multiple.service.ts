import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class MarcoMultipleService {

  private apiUrl = 'https://wsilo.ine.gob.bo/api/despachos';

  constructor(private http: HttpClient) { }

  getDetalleContenedor(idContenedor: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/detalle/${idContenedor}`);
  }

  // Nueva función para marco múltiple por tipo (CO, AE, JAG, AG)
  getDetalleMarco(tipo: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/detalle_marco/${tipo}`);
  }
}
