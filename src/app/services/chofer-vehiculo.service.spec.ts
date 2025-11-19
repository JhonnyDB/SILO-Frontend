import { TestBed } from '@angular/core/testing';

import { ChoferVehiculoService } from './chofer-vehiculo.service';

describe('ChoferVehiculoService', () => {
  let service: ChoferVehiculoService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ChoferVehiculoService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
