import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { ProdutoService } from '../../services/produto.service';

import { Produto } from './produto';

describe('Produto', () => {
  let component: Produto;
  let fixture: ComponentFixture<Produto>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Produto],
      providers: [
        provideRouter([]),
        { provide: ProdutoService, useValue: { buscarPorId: () => of() } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Produto);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
