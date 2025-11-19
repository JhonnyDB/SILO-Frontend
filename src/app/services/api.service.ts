import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ApiService {

  private apiUrl = 'https://wsilo.ine.gob.bo/api/auth';

  constructor(private http: HttpClient) {}

  // Método para obtener datos desde el backend
  getData(): Observable<any> {
    return this.http.get(`${this.apiUrl}/tipos_material`); // Ejemplo: obteniendo desde '/api/test'
  }

}
