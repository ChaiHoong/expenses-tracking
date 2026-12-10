import { Component } from '@angular/core';
import { DecimalPipe, formatDate, formatNumber } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Decimal } from 'decimal.js'
import { NgxCurrency, NgxCurrencyInputMode } from '@dintecom/ngx-currency';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
  imports: [
    DecimalPipe,
    FormsModule,
    NgxCurrency,
    RouterLink
  ]
})
export class HomeComponent {
  title = 'MoneyTrack';
  // Current month name, e.g. "December"
  month: string = formatDate(new Date(), 'MMMM', 'en-US');
  budget = 2300;
  // sum = 0;
  spending1 = "659.20";
  spending2 = "80.37";
  spending3 = "800.00";
  spending4 = "360.43";
  currencyOptions = { prefix: '', allowNegative: false, inputMode: NgxCurrencyInputMode.Natural };



  // Text shown in the budget box. Only updated on blur, so typing isn't reformatted
  budgetText = this.format(this.budget);

  // Format a number with thousand separators, e.g. 3000 -> "3,000"
  private format(value: number): string {
    return formatNumber(value, 'en-US', '1.0-0');
  }

  // Keep only digits while typing, so the stored value is always a number
  onBudgetInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const digits = input.value.replace(/[^0-9]/g, '');
    this.budget = digits ? Number(digits) : 0;
  }

  // Show the separators again once the user leaves the box
  onBudgetBlur(event: Event): void {
    this.budgetText = this.format(this.budget);
    (event.target as HTMLInputElement).value = this.budgetText;
  }

  onAmountKeydown(event: KeyboardEvent, field: 'spending1' | 'spending2' | 'spending3' | 'spending4') {
    if (!/^[0-9]$/.test(event.key)) return;
    const input = event.target as HTMLInputElement;
    const dot = input.value.indexOf('.');
    const cursor = input.selectionStart;

    if (dot === -1 || cursor === null || cursor <= dot) return;

    event.preventDefault();
    const digits = input.value.replace('.', '') + event.key;
    const amount = new Decimal(digits).div(100);
    input.value = amount.toFixed(2);
    this[field] = input.value;

  }

  // onAmountInput(event: Event, field: string){
  //   const input = event.target as HTMLInputElement;
  //   let cleaned = input.value.replace([/[^0-9]/g], '');
  //   const [wholeNumb, ...decimals] = cleaned.split('.');
  //   if (decimals.length < 2) return;  
  //   const formattedNumber = `${wholeNumb}.${decimals.slice(1)}${event.key}`;
  //   input.value = formattedNumber;
  //   this[field] = formattedNumber;
  // }

  calculateSum(): Decimal {
    let total = new Decimal(0);
    for (const amount of [this.spending1, this.spending2, this.spending3, this.spending4]) {
      total = total.plus(amount || 0);
    }
    return total;
  }

  get percentUsed(): number {
    const budget = Number(this.budget) || 0
    return budget > 0 ? Math.min((Number(this.calculateSum()) / budget * 100), 999) : 0;
  }

  get sum(): string {
    // let total: Decimal = new Decimal(0);
    // const total = [this.spending1, this.spending2, this.spending3, this.spending4].
    // reduce((total, value) => total.plus(new Decimal(value || 0)), new Decimal(0));
    return formatNumber(this.calculateSum().toNumber(), 'en-US', '1.2-2');
  }
}

