import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { Servicio } from '../models/Servicio';
import { PaquetesJson } from './paquetes-json';

const catalogo: Servicio[] = [
  { id: '1', nombre: 'Salón', categoria: 'Salón', precio: 600, empresaId: '1', disponible: true },
  { id: '2', nombre: 'DJ', categoria: 'Música', precio: 300, empresaId: '2', disponible: true },
  { id: '3', nombre: 'Globos', categoria: 'Decoración', precio: 200, empresaId: '2', disponible: true },
];

describe('PaquetesJson', () => {
  let servicio: PaquetesJson;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient()] });
    servicio = TestBed.inject(PaquetesJson);
  });

  it('suma los precios de los servicios elegidos', () => {
    expect(servicio.calcularTotal(['1', '2'], catalogo)).toBe(900);
  });

  it('devuelve 0 si no hay servicios elegidos', () => {
    expect(servicio.calcularTotal([], catalogo)).toBe(0);
  });
});
