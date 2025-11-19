import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export interface HistorialMaterial {
  id_material: number;
  nombre_de_material: string;
  tipo_de_material: string;
  tipo_de_accion: string;
  cantidad_de_materiales: number;
  motivo: string;
  fecha_solicitud: string;
  departamento_origen: string;
  departamento_destino: string;
}

@Injectable({
  providedIn: 'root'
})
export class KardexService {

  private apiUrl = 'https://wsilo.ine.gob.bo/api/material/historial';

  constructor(private http: HttpClient) {}

  getHistorialMateriales(): Observable<HistorialMaterial[]> {
    return this.http.get<HistorialMaterial[]>(this.apiUrl);
  }

  getHistorialPorId(ids?: number | number[]): Observable<any> {
    let params = new HttpParams();
    if (Array.isArray(ids) && ids.length > 0) {
      params = params.set('ids', ids.join(','));
    } else if (typeof ids === 'number') {
      params = params.set('ids', ids.toString());
    }
    return this.http.get<any>(`${this.apiUrl}_kardex`, { params });
  }
}
