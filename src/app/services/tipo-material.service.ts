import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { TipoMaterial } from '../../app/models/tipo-material-model';

@Injectable({
  providedIn: 'root',
})
export class TipoMaterialService {
  private apiUrl = 'https://wsilo.ine.gob.bo/api/tipos_material';

  constructor(private http: HttpClient) {}

  // Obtener todos los tipos de material
  getAllTiposMaterial(): Observable<TipoMaterial[]> {
    return this.http.get<TipoMaterial[]>(this.apiUrl);
  }

  // Crear un nuevo tipo de material
  createTipoMaterial(tipoMaterial: TipoMaterial): Observable<TipoMaterial> {
    return this.http.post<TipoMaterial>(this.apiUrl, tipoMaterial);
  }

  // Eliminar un tipo de material
  deleteTipoMaterial(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  // Actualizar un tipo de material
  updateTipoMaterial(id: number, tipoMaterial: TipoMaterial): Observable<TipoMaterial> {
    return this.http.put<TipoMaterial>(`${this.apiUrl}/${id}`, tipoMaterial);
  }
}
