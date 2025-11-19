import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError  } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { CaratulaAG, CaratulaAE } from '../models/despacho.model';
import { AuthService } from './auth.service'; // Importa el AuthService
import { Material, Materiales } from '../../app/models/material.model';

export interface Departamento {
  id_departamento: number;
  nombre_departamento: string;
}

export interface Municipio {
  id_municipio: number;
  nombre_municipio: string;
  id_departamento: number;
}

export interface TipoDeMaterial {
  id_tipo_de_material: number;
  tipo_de_material: string;
  detalle_tipo: string;
}

@Injectable({
  providedIn: 'root'
})
export class DespachoService {
  private apiUrl = 'https://wsilo.ine.gob.bo/api/despachos'; // URL del backend

  constructor(private http: HttpClient, private authService: AuthService) {}


  private apiUrl_caratulas = 'https://wsilo.ine.gob.bo/api/caratulas';

  actualizarRetornoDetalle(data: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/actualizar_retorno`, data);
  }

  actualizarObservacion(data: { id_item: number, observacion: string }): Observable<any> {
  return this.http.post<any>(`${this.apiUrl}/actualizar_observacion`, data);
}


  createCaratulaAG(data: CaratulaAG): Observable<any> {
    return this.http.post<any>(`${this.apiUrl_caratulas}/ag`, data);
  }

  createCaratulaAE(data: CaratulaAE): Observable<any> {
    return this.http.post<any>(`${this.apiUrl_caratulas}/ae`, data);
  }

  validarCodigoCaratula(codigo: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl_caratulas}/validar/${codigo}`);
  }

  getHistorialCaratulasAG(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl_caratulas}/historial_ag`);
  }

  // Obtener historial de carátulas AE
  getHistorialCaratulasAE(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl_caratulas}/historial_ae`);
  }

  getHistorialCentro(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl_caratulas}/historial_co`);
  }

  getHistorialExtra(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl_caratulas}/historial_ex`);
  }

  getHistorialJefeAG(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl_caratulas}/historial_jag`);
  }

  // Servicio CaratulasService
  postCodigosPorUsuario(): Observable<any> {
    const id_usuario = this.getUserId();
    if (!id_usuario) {
      return throwError(() => new Error('Usuario no autenticado'));
    }
    return this.http.post<any>(`${this.apiUrl_caratulas}/destino_usuario`, { id_usuario });
  }

  getUserId(): number | null {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    return user?.id_usuario || null;
  }

  private departamentoUrl = 'https://wsilo.ine.gob.bo/api/departamentos';

getDepartamentos(): Observable<Departamento[]> {
    return this.http.get<Departamento[]>(this.departamentoUrl).pipe(
      catchError(error => {
        console.error('❌ Error al obtener departamentos:', error);
        return throwError(() => new Error('Error al obtener departamentos'));
      })
    );
  }

getMunicipiosPorDepartamento(idDepartamento: number): Observable<any[]> {
  const url = `https://wsilo.ine.gob.bo/api/municipios/depas/${idDepartamento}`;
  return this.http.get<any[]>(url).pipe(
    catchError(error => {
      console.error('❌ Error al obtener municipios:', error);
      return throwError(() => new Error('Error al obtener municipios'));
    })
  );
}

  private Tipo_Material_Url = 'https://wsilo.ine.gob.bo/api/tipos_material';
  getTipos(): Observable<TipoDeMaterial[]> {
    return this.http.get<TipoDeMaterial[]>(this.Tipo_Material_Url);
  }

  private Material_Url = 'https://wsilo.ine.gob.bo/api/material/tipos';
  getMaterialesPorTipo(ids: number[]): Observable<Materiales[]> {
    return this.http.post<Materiales[]>(
      this.Material_Url,
      { id_tipo_de_material: ids }
    );
  }

  createItemContenedor(data: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}`, data).pipe(
      catchError(error => {
        console.error('❌ Error al crear ítems del contenedor:', error);
        return throwError(() => new Error('Error al registrar ítems del contenedor'));
      })
    );
  }

  private Url_Codigos = 'https://wsilo.ine.gob.bo/api/despachos/codigos';

  Codigos_ag_ae(data: { id_departamento: number, id_municipio: number }): Observable<any> {
    return this.http.post<any>(this.Url_Codigos, data).pipe(
      catchError(error => {
        console.error('❌ Error al cargar códigos:', error);
        return throwError(() => new Error('Error al obtener códigos AG y AE'));
      })
    );
  }

}
