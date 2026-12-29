import { Component, inject } from "@angular/core";
import { RouterLink } from "@angular/router";

@Component ({
    selector:'app-expenses',
    templateUrl:'./expenses.component.html',
    styleUrl:'./expenses.component.css',
    imports:[
        RouterLink
    ]
})

export class ExpensesComponent {
    // private router = inject(RouterLink);
}