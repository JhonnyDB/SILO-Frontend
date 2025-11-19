import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ReingresoService {

  private readonly apiUrl = 'https://wsilo.ine.gob.bo/api/materiales/reingreso';

  constructor(private http: HttpClient) {}

  registrarReingreso(
    codigo_formulario_predecesor: string,
    materiales: any[]
  ): Observable<any> {
    return this.http.post<any>(this.apiUrl, {
      codigo_formulario_predecesor,
      materiales
    });
  }
}
