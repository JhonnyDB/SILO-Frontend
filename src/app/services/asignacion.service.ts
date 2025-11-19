import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CrearAsignacionRequest, getAsignacion } from '../models/asignacion.model';

@Injectable({
  providedIn: 'root'
})

export class AsignacionService {
  private apiUrl = 'https://wsilo.ine.gob.bo/api/asignaciones';
  constructor(private http: HttpClient) {}

  crearAsignacion(data: CrearAsignacionRequest): Observable<any> {
    return this.http.post<any>(this.apiUrl, data);
  }

  getAsignaciones(): Observable<getAsignacion[]> {
    return this.http.get<getAsignacion[]>(this.apiUrl);
  }

  subirRespaldo(id_usuario: number, file: File): Observable<any> {
    const formData = new FormData();
    formData.append('id_usuario', id_usuario.toString());
    formData.append('file', file);
    return this.http.post(`${this.apiUrl}/upload_respaldo`, formData);
  }

  descargarRespaldo(id_usuario: number): Observable<Blob> {
    // Hacemos la solicitud GET para descargar el archivo
    return this.http.get(`${this.apiUrl}/download/${id_usuario}`, { responseType: 'blob' });
  }

  borrarRespaldo(id_usuario: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/delete/${id_usuario}`);
  }

  private limpiarFechasSource = new Subject<void>();
  limpiarFechas$ = this.limpiarFechasSource.asObservable();
  emitirLimpiarFechas(): void {
    this.limpiarFechasSource.next();
  }

    devolverAsignaciones(id_usuario: number, estado_asignacion: string): Observable<any> {
      return this.http.post(`${this.apiUrl}/devolver`, { id_usuario, estado_asignacion });
    }

    reasignarMateriales(id_usuario_origen: number, id_usuario_destino: number, estado_asignacion: string): Observable<any> {
      return this.http.put(`${this.apiUrl}/reasignar`, { id_usuario_origen, id_usuario_destino, estado_asignacion });
    }

}
