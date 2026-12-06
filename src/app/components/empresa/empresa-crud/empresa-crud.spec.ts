import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmpresaCrud } from './empresa-crud';

describe('EmpresaCrud', () => {
  let component: EmpresaCrud;
  let fixture: ComponentFixture<EmpresaCrud>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmpresaCrud],
    }).compileComponents();

    fixture = TestBed.createComponent(EmpresaCrud);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
