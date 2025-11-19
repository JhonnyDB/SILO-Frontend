// src/app/services/menu.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class MenuService {
  private apiUrl = 'https://wsilo.ine.gob.bo/api';

  constructor(private http: HttpClient) {}

  getMenusByRole(roleId: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/menus/${roleId}`);
  }

  confirmarSalidasDeMaterial(data: { ids_aceptados: number[], observaciones: { id_entrada_salida: number, observacion: string }[] }): Observable<any> {
    return this.http.post('https://wsilo.ine.gob.bo/api/materiales/confirmar_salidas', data);
  }


}
