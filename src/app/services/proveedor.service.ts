import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Proveedor } from '../models/proveedor.model'; // Ajusta la ruta según tu estructura de carpetas

@Injectable({
  providedIn: 'root'
})
export class ProveedorService {
  private apiUrl = 'https://wsilo.ine.gob.bo/api/proveedores'; // Cambia esto según tu configuración

  constructor(private http: HttpClient) {}

  // Obtener todos los proveedores
  getAllProviders(): Observable<Proveedor[]> {
    return this.http.get<Proveedor[]>(this.apiUrl);
  }

  // Obtener un proveedor por ID
  getProviderById(id: number): Observable<Proveedor> {
    return this.http.get<Proveedor>(`${this.apiUrl}/${id}`);
  }

  // Crear un nuevo proveedor
  createProvider(proveedor: Proveedor): Observable<any> {
    return this.http.post<any>(this.apiUrl, proveedor);
  }

  // Actualizar un proveedor existente
  updateProvider(id: number, proveedor: Proveedor): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}`, proveedor);
  }

  // Eliminar un proveedor
  deleteProvider(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${id}`);
  }
}
