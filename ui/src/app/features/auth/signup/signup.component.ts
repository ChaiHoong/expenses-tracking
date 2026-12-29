import { Component, inject, OnInit } from "@angular/core";
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from "@angular/forms";
import { BaseForm } from "../../../shared/forms/base-form";
import { rules } from "../../../shared/forms/validator";
import { Router, RouterLink } from "@angular/router";
import { HttpErrorResponse } from "@angular/common/http";
import { firstValueFrom } from "rxjs";
import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { environment } from "../../../../../environments/environment";
import { ApiService, SignupDetails } from "../../../core/services/api.service";

@Component({
    selector: 'app-signup',
    templateUrl: './signup.component.html',
    styleUrl: './signup.component.css',
    imports: [
        RouterLink,
        ReactiveFormsModule,
        // NgxCurrency
    ]
})
export class SignupComponent extends BaseForm implements OnInit {
    private api = inject(ApiService);
    private router = inject(Router);
    errorMessage =  '';

    ngOnInit(): void {
        this.form.controls.name.markAsTouched();
    }

    form = new FormGroup({
        name: new FormControl('', rules([
            [Validators.required, 'Name is required.']
        ])),
        email: new FormControl('', rules([
            [Validators.required, 'Email is required.'],
            [Validators.email, 'Enter a valid email address.'],
        ])),
        password: new FormControl('', rules([
            [Validators.required, 'Enter your password.'],
            [Validators.minLength(8), 'Password must be at least 8 characters.'],
            [Validators.maxLength(64), 'Password must be at most 64 characters.'],
        ])),
        // keepLoggedIn: new FormControl(false)
    })
    name = '';
    email = '';
    password = '';
    showPassword = false;
    readonly enableThirdPartyAuth = environment.enableThirdPartyAuth;
    // keepLoggedIn: boolean = false;

    // toggleLoggedIn() {
    //     this.keepLoggedIn = !this.keepLoggedIn;
    // }

    async submit(value: SignupDetails) {
        this.errorMessage = '';
        // const payload: SignupDetails = {
        //     name: this.form.get('name').value,
        //     email: this.form.get('email').value,
        //     password: this.form.get('password').value,
        // };

        try{
            await firstValueFrom(this.api.sendSignup(value));
            // this.api.sendSignup(value).subscribe(x => {
            this.router.navigate(['/login'])
            // }) 
        }
        catch (err) {
            if (err instanceof HttpErrorResponse && err.status === 409) {
                const email = this.form.controls.email;
                this.form.reset();
                email.setErrors({
                    message: 'That email is already registered. Please retry.'
                });
                email.markAsTouched();
            }
            else {
                this.errorMessage = 'Something went wrong. Please try again';
            }
            // ? 'That email is already registered.'
            // : 'Something went wrong. Please try again';
        }
    }
}