import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { SalidaMaterial } from '../models/salida-material.model';

@Injectable({
  providedIn: 'root'
})
export class SalidaMaterialService {
  private apiUrl = 'https://wsilo.ine.gob.bo/api/materiales/salidas';

  constructor(private http: HttpClient) {}

  // Obtener todas las entradas de materiales
  getAllOutputs(): Observable<SalidaMaterial[]> {
    return this.http.get<SalidaMaterial[]>(this.apiUrl);
  }

  createSalida(outputs: SalidaMaterial[]): Observable<any> {
    return this.http.post<any>(this.apiUrl, { outputs });
  }

    getSalidasPorUsuario(id_usuario: number): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/usuario`, { id_usuario });
  }
}
