import { TestBed } from '@angular/core/testing';

import { MarcoMultipleOriginalService } from './marco-multiple-original.service';

describe('MarcoMultipleOriginalService', () => {
  let service: MarcoMultipleOriginalService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MarcoMultipleOriginalService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
