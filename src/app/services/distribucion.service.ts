import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class DistribucionService {

  private apiUrl = 'https://wsilo.ine.gob.bo/api/despachos/items';
  private apiUrlResumenDep = 'https://wsilo.ine.gob.bo/api/despachos/items_dep';

  constructor(private http: HttpClient) { }

  getItemsConMateriales(): Observable<any> {
    return this.http.get<any>(this.apiUrl);
  }

  getResumenPorDepartamento(id_departamento?: number): Observable<any> {
    if (id_departamento && id_departamento !== 0) {
      return this.http.get<any>(`${this.apiUrlResumenDep}?id_departamento=${id_departamento}`);
    }
    return this.http.get<any>(this.apiUrlResumenDep);
  }

  cambiarEstadoItems(estado: string, codigos: string[]): Observable<any> {
    return this.http.post<any>('https://wsilo.ine.gob.bo/api/despachos/cambiar_estado_items', {
      estado,
      codigos_unicos: codigos
    });
  }

}
