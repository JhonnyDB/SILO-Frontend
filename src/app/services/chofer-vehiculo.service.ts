// src/app/services/chofer-vehiculo.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ChoferVehiculo } from '../../app/models/chofer_vehiculo.model';
import { Chofer_Vehiculo } from '../../app/models/chofer_vehiculo.model';

import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ChoferVehiculoService {

  private baseUrl = 'https://wsilo.ine.gob.bo/api/vehiculo';

  constructor(private http: HttpClient) { }

  registrarChoferVehiculo(data: ChoferVehiculo): Observable<any> {
    return this.http.post(`${this.baseUrl}/registrar`, data);
  }

  listarChoferVehiculos(): Observable<{ data: Chofer_Vehiculo[] }> {
    return this.http.get<{ data: Chofer_Vehiculo[] }>(`${this.baseUrl}/listar`);
  }

  actualizarChoferVehiculo(data: Partial<Chofer_Vehiculo> & { numero_placa: string }): Observable<any> {
    return this.http.put(`${this.baseUrl}/actualizar`, data);
  }

}
