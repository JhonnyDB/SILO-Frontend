import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { User, Provider, Mater } from '../models/options.model';

@Injectable({
  providedIn: 'root'
})
export class OptionsService {
  private apiUrl = 'https://wsilo.ine.gob.bo/api/selections';

  constructor(private http: HttpClient) { }

  getUserById(id: number): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/user/${id}`);
  }

  getProviderById(id: number): Observable<Provider> {
    return this.http.get<Provider>(`${this.apiUrl}/provider/${id}`);
  }

  getMaterialById(id: number): Observable<Mater> {
    return this.http.get<Mater>(`${this.apiUrl}/material/${id}`);
  }
}
