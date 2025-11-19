import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';  // Importar throwError desde rxjs
import { catchError } from 'rxjs/operators';
import { Material } from '../../app/models/material.model';
import { StockEstado } from '../../app/models/material.model';


export interface Departamento {
  id_departamento: number;
  nombre_departamento: string;
}

export interface Municipio {
  id_municipio: number;
  nombre_municipio: string;
  id_departamento: number;
}

@Injectable({
  providedIn: 'root',
})
export class MaterialService {
  private baseUrl = 'https://wsilo.ine.gob.bo/api'; // Cambiar según la URL de tu servidor

  private apiUrl = `${this.baseUrl}/material`;
  private departamentoUrl = `${this.baseUrl}/departamentos`;
  private municipioUrl = `${this.baseUrl}/municipios`;
  private alertasUrl = `${this.baseUrl}/material/alertas/a`; // Nueva URL para alertas de materiales

  constructor(private http: HttpClient) {}

  getAllMaterials(): Observable<Material[]> {
    return this.http.get<Material[]>(this.apiUrl).pipe(
      catchError((error) => {
        console.error('Error al obtener materiales:', error);
        return throwError('Error al obtener materiales');
      })
    );
  }

  getUserId(): number | null {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    return user?.id_usuario || null;
  }

  getMaterialsByUsuario(): Observable<Material[]> {
    const id_usuario = this.getUserId();
    if (!id_usuario) {
      console.error('No se encontró el ID del usuario en el localStorage');
      return throwError('ID de usuario no encontrado');
    }
    const url = `${this.apiUrl}/departamentos/${id_usuario}`;
    return this.http.get<Material[]>(url).pipe(
      catchError((error) => {
        console.error(`Error al obtener materiales del usuario ${id_usuario}:`, error);
        return throwError('Error al obtener materiales del usuario');
      })
    );
  }

  getMaterialsAlert(): Observable<Material[]> {
    return this.http.get<Material[]>(this.alertasUrl).pipe(
      catchError((error) => {
        console.error('Error al obtener alertas de materiales:', error);
        return throwError('Error al obtener alertas de materiales');
      })
    );
  }

  getMaterialsByTiposDeMaterial(id_tipo_de_material: number[]): Observable<Material[]> {
    if (!Array.isArray(id_tipo_de_material) || id_tipo_de_material.length === 0) {
      console.warn('Debe proporcionar un array de tipos de material válido');
      return throwError('Debe proporcionar un array de tipos de material válido');
    }
    console.log('Enviando a la API:', id_tipo_de_material);
    const requestBody = {
      id_tipo_de_material: id_tipo_de_material
    };
    return this.http.post<Material[]>(`${this.apiUrl}/tipos`, requestBody).pipe(
      catchError((error) => {
        console.error('Error al obtener materiales por tipos de material:', error);
        return throwError('Error al obtener materiales por tipos de material');
      })
    );
  }

  getStockByMaterial(id_material: number): Observable<{ stock: number }> {
    return this.http.get<{ stock: number }>(`${this.apiUrl}/${id_material}/stock`).pipe(
      catchError((error) => {
        console.error('Error al obtener stock del material:', error);
        return throwError('Error al obtener stock del material');
      })
    );
  }

  getStockByState(idMaterial: number): Observable<StockEstado> {
    return this.http.get<StockEstado>(`${this.apiUrl}/${idMaterial}/estado`).pipe(
      catchError((error) => {
        console.error('Error al obtener stock por estado del material:', error);
        return throwError(() => new Error('Error al obtener stock por estado del material'));
      })
    );
  }

  createMaterial(material: Material): Observable<any> {
    if (!material.id_tipo_de_material || !material.codigo_de_material || !material.nombre_de_material || !material.detalle_de_material) {
      console.error('Faltan campos obligatorios');
      return throwError('Faltan campos obligatorios');
    }

    return this.http.post(this.apiUrl, material).pipe(
      catchError((error) => {
        return throwError('Error al crear material');
      })
    );
  }

  updateMaterial(id: number, material: Material): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, material).pipe(
      catchError((error) => {
        console.error('Error al actualizar material:', error);
        return throwError('Error al actualizar material');
      })
    );
  }

  deleteMaterial(id: number): Observable<any> {
    const url = `${this.apiUrl}/${id}`;
    return this.http.delete(url).pipe(
      catchError((error) => {
        return throwError(() => new Error('Error al eliminar material'));
      })
    );
  }


  /** Obtener todos los departamentos */
  getDepartamentos(): Observable<Departamento[]> {
    return this.http.get<Departamento[]>(this.departamentoUrl).pipe(
      catchError((error) => {
        console.error('Error al obtener departamentos:', error);
        return throwError('Error al obtener departamentos');
      })
    );
  }

  getMunicipios(): Observable<Municipio[]> {
    return this.http.get<Municipio[]>(this.municipioUrl).pipe(
      catchError((error) => {
        console.error('Error al obtener municipios:', error);
        return throwError('Error al obtener municipios');
      })
    );
  }

  getMunicipiosByDepartamento(id: number): Observable<Municipio[]> {
    if (!id) {
      console.warn('El ID del departamento no es válido');
      return throwError('ID de departamento no válido');
    }

    return this.http.get<Municipio[]>(`${this.municipioUrl}/depas/${id}`).pipe(
      catchError((error) => {
        console.error('Error al obtener municipios por departamento:', error);
        return throwError('Error al obtener municipios por departamento');
      })
    );
  }

  getMunicipioIdByName(nombreMunicipio: string): Observable<{ id_municipio: number }> {
    if (!nombreMunicipio) {
      console.warn('El nombre del municipio es inválido');
      return throwError('Nombre de municipio inválido');
    }
    return this.http.post<{ id_municipio: number }>(`${this.baseUrl}/material/municipio`, { municipio: nombreMunicipio }).pipe(
      catchError((error) => {
        console.error('Error al obtener ID del municipio por nombre:', error);
        return throwError('Error al obtener ID del municipio por nombre');
      })
    );
  }
}

