import { Component } from "@angular/core";
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from "@angular/forms";
import { BaseForm } from "../../../shared/forms/base-form";
import { rules } from "../../../shared/forms/validator";

@Component({
    selector: 'app-reset-password',
    templateUrl: './reset-password.component.html',
    styleUrl: './reset-password.component.css',
    imports: [
        // DecimalPipe,
        ReactiveFormsModule,
        // NgxCurrency
    ]
})
export class ResetPasswordComponent extends BaseForm {

    form = new FormGroup({
        email: new FormControl('', rules([
            [Validators.required, 'Email is required.'],
            [Validators.email, 'Enter a valid email address.']
        ])),
        password: new FormControl('', rules([
            [Validators.required, 'Enter your password.']
        ])),
        keepLoggedIn: new FormControl(false)
    })
    email = '';
    password = '';
    keepLoggedIn: boolean = false;

    toggleLoggedIn() {
        this.keepLoggedIn = !this.keepLoggedIn;
    }

    submit() {
        console.log(this.form.getRawValue());
    }
}