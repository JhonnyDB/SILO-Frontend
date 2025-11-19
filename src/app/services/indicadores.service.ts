import { Injectable } from '@angular/core';
import { HttpClient, HttpParams  } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class IndicadoresService {

  private apiUrl = 'https://wsilo.ine.gob.bo/api/indicadores'; // URL del backend
  private apiUrlUsers = 'https://wsilo.ine.gob.bo/api';
  constructor(private http: HttpClient) {}

  getRetornoMateriales(departamento?: string): Observable<any> {
    let url = `${this.apiUrl}/retornoMateriales`;
    if (departamento && departamento.trim() !== '') {
      url += `?departamento=${encodeURIComponent(departamento)}`;
    }
    return this.http.get(url);
  }

  getRetornoMaterial(departamento?: string, tipos?: string): Observable<any> {
    let url = `${this.apiUrlUsers}/indicadores/retornoMaterial`;
    const params: any = {};
    if (departamento) params.id_departamento = departamento;
    if (tipos) params.tipos = tipos;
    return this.http.get(url, { params });
  }

  getUsuariosSincronizados(): Observable<any> {
    const url = `${this.apiUrlUsers}/auth/usuarios/sincronizados`;
    return this.http.get(url);
  }

  sincronizarUsuarios(): Observable<any> {
    const url = `${this.apiUrlUsers}/auth/usuarios/sincronizar`;
    return this.http.post(url, {});
  }

  actualizarUsuario(datos: any): Observable<any> {
    const url = `${this.apiUrlUsers}/auth/usuarios/actualizar`;
    return this.http.put(url, datos);
  }

  getGeomPorAE(
    ae?: string,
    depto?: string,
    ag?: string,
    general?: boolean,
    ci?: string
  ): Observable<any> {
    let params = new HttpParams();
    if (ae) params = params.set('ae', ae);
    if (depto) params = params.set('depto', depto);
    if (ag) params = params.set('ag', ag);
    if (general) params = params.set('general', 'true');
    if (ci) params = params.set('ci', ci);
    const url = `${this.apiUrl}/geom?${params.toString()}`;
    return this.http.get(url);
  }

  getGeomDepartamento(depto?: string): Observable<any> {
  let url = `${this.apiUrl}/geomDepa`;
  if (depto) {
    url += `?depto=${depto}`;
  }
  return this.http.get(url);
}

  getUsuarioPorAG(codigo_ag: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/usuario_ag/${codigo_ag}`);
  }

  getUsuarioPorAE(codigo_ae: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/usuario_ae/${codigo_ae}`);
  }

  getUsuarioPorCO(codigo_co: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/usuario_co/${codigo_co}`);
  }

  getUsuarioPorJAG(codigo_jag: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/usuario_jag/${codigo_jag}`);
  }

  getUsuarioPorLog_Nac(codigo_ag: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/usuario_log_nac/${codigo_ag}`);
  }

  getUsuarioPorLog_Dep(codigo_ag: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/usuario_log_dep/${codigo_ag}`);
  }

  getUsuarioPorUtca(codigo_ag: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/usuario_utca/${codigo_ag}`);
  }

  getIndicador1(): Observable<any> {
    return this.http.get(`${this.apiUrl}/1`);
  }

  getIndicador2(): Observable<any> {
    return this.http.get(`${this.apiUrl}/2`);
  }

  getIndicador3(): Observable<any> {
    return this.http.get(`${this.apiUrl}/3`);
  }

  getIndicador4(): Observable<any> {
    return this.http.get(`${this.apiUrl}/4`);
  }

  getIndicador5(): Observable<any> {
    return this.http.get(`${this.apiUrl}/5`);
  }

  getIndicador6(): Observable<any> {
    return this.http.get(`${this.apiUrl}/6`);
  }

  getIndicador7(): Observable<any> {
    return this.http.get(`${this.apiUrl}/7`);
  }

  getIndicador8(): Observable<any> {
    return this.http.get(`${this.apiUrl}/8`);
  }

  getIndicador9(): Observable<any> {
    return this.http.get(`${this.apiUrl}/9`);
  }

  getIndicador10(): Observable<any> {
    return this.http.get(`${this.apiUrl}/10`);
  }

  getIndicador11(): Observable<any> {
    return this.http.get(`${this.apiUrl}/11`);
  }

  getIndicador12(): Observable<any> {
    return this.http.get(`${this.apiUrl}/12`);
  }

  getIndicador13(): Observable<any> {
    return this.http.get(`${this.apiUrl}/13`);
  }

  getIndicador14(): Observable<any> {
    return this.http.get(`${this.apiUrl}/14`);
  }

  getIndicador15(): Observable<any> {
    return this.http.get(`${this.apiUrl}/15`);
  }

  getIndicador16(): Observable<any> {
    return this.http.get(`${this.apiUrl}/16`);
  }

  getIndicador17(): Observable<any> {
    return this.http.get(`${this.apiUrl}/17`);
  }

  getIndicador18(): Observable<any> {
    return this.http.get(`${this.apiUrl}/18`);
  }

  getIndicador19(): Observable<any> {
    return this.http.get(`${this.apiUrl}/19`);
  }

getIndicador20(params?: any): Observable<any> {
  return this.http.get(`${this.apiUrl}/20`, { params: params || {} });
}

getIndicador21(params?: any): Observable<any> {
  return this.http.get(`${this.apiUrl}/21`, { params: params || {} });
}

getIndicador22(params?: any): Observable<any> {
  return this.http.get(`${this.apiUrl}/22`, { params: params || {} });
}

getIndicador23(params?: any): Observable<any> {
  return this.http.get(`${this.apiUrl}/23`, { params: params || {} });
}

getIndicador24(params?: any): Observable<any> {
  return this.http.get(`${this.apiUrl}/24`, { params: params || {} });
}
getIndicador25(params?: any): Observable<any> {
  return this.http.get(`${this.apiUrl}/25`, { params: params || {} });
}
getIndicador26(params?: any): Observable<any> {
  return this.http.get(`${this.apiUrl}/26`, { params: params || {} });
}
getIndicador27(params?: any): Observable<any> {
  return this.http.get(`${this.apiUrl}/27`, { params: params || {} });
}
getIndicador28(params?: any): Observable<any> {
  return this.http.get(`${this.apiUrl}/28`, { params: params || {} });
}

getIndicador29(params?: any): Observable<any> {
  return this.http.get(`${this.apiUrl}/29`, { params: params || {} });
}

getIndicador30(params?: any): Observable<any> {
  return this.http.get(`${this.apiUrl}/30`, { params: params || {} });
}

getIndicador31(params?: any): Observable<any> {
  return this.http.get(`${this.apiUrl}/31`, { params: params || {} });
}

getIndicador32(params?: any): Observable<any> {
  return this.http.get(`${this.apiUrl}/32`, { params: params || {} });
}

getIndicador33(params?: any): Observable<any> {
  return this.http.get(`${this.apiUrl}/33`, { params: params || {} });
}
}
