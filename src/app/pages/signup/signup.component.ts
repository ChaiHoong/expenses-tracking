import { Component } from "@angular/core";
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from "@angular/forms";
import { BaseForm } from "../../base/base-form";
import { rules } from "../../base/validator";

@Component({
    selector: 'app-signup',
    templateUrl: './signup.component.html',
    styleUrl: './signup.component.css',
    imports: [
        // DecimalPipe,
        ReactiveFormsModule,
        // NgxCurrency
    ]
})
export class SignupComponent extends BaseForm {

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