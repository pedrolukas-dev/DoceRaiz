import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';

import { Cadastrar } from './cadastrar';

describe('Cadastrar', () => {
  let component: Cadastrar;
  let fixture: ComponentFixture<Cadastrar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Cadastrar],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { cadastrarCliente: () => of({}) } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Cadastrar);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
