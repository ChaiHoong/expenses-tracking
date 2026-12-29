import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ExpenseToolbarComponent } from './expense-toolbar.component';

describe('ExpenseToolbarComponent', () => {
  let component: ExpenseToolbarComponent;
  let fixture: ComponentFixture<ExpenseToolbarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ExpenseToolbarComponent]
    })
      .compileComponents();

    fixture = TestBed.createComponent(ExpenseToolbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
