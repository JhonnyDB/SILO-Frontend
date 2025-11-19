import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { EntradaMaterial } from '../models/entrada-material.model';

@Injectable({
  providedIn: 'root'
})
export class EntradaMaterialService {
  private apiUrl = 'https://wsilo.ine.gob.bo/api/materiales/entradas';

  constructor(private http: HttpClient) {}

  getAllEntries(): Observable<EntradaMaterial[]> {
    return this.http.get<EntradaMaterial[]>(this.apiUrl);
  }

  createEntrada(entradas: EntradaMaterial[]): Observable<any> {
    return this.http.post<any>(this.apiUrl, { entradas });
  }

}
