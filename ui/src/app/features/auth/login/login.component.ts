import { Component, inject, OnInit } from "@angular/core";
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from "@angular/forms";
import { BaseForm } from "../../../shared/forms/base-form";
import { rules } from "../../../shared/forms/validator";
import { Router, RouterLink } from "@angular/router";
import { environment } from "../../../../../environments/environment";
import { firstValueFrom } from "rxjs";
import { HttpErrorResponse } from "@angular/common/http";
import { AuthService } from "../../../core/services/auth.service";
import { ApiService, LoginDetails } from "../../../core/auth/api.service";

@Component({
    selector: 'app-login',
    templateUrl: './login.component.html',
    styleUrl: './login.component.css',
    imports: [
        RouterLink,
        ReactiveFormsModule,
        // NgxCurrency
    ]
})
export class LoginComponent extends BaseForm implements OnInit {
    private api = inject(ApiService);
    private router = inject(Router);
    private auth = inject(AuthService);
    readonly enableThirdPartyAuth = environment.enableThirdPartyAuth;
    errorMessage: string = "";
    ngOnInit(): void {
        this.form.controls.email.markAsTouched();
    }

    form = new FormGroup({
        email: new FormControl('', rules([
            [Validators.required, 'Email is required.'],
            [Validators.email, 'Enter a valid email address.']
        ])),
        password: new FormControl('', rules([
            [Validators.required, 'Enter your password.']
        ])),
        keepLoggedIn: new FormControl(false, { nonNullable: true })
    })

    async submit(value: LoginDetails) {
        this.errorMessage = '';
        // console.log(this.form.getRawValue());
        try {
            const response = await firstValueFrom(this.api.sendLogin(value));
            this.auth.setAccessToken(response.token);
            this.router.navigate(['expenses']);
        }
        catch (err){
            //401 wrong credentials for login.
            if (err instanceof HttpErrorResponse && err.status === 401) {
                this.form.controls.password.reset();
                this.errorMessage = err.error?.message ?? 'Invalid email or password.'
                // this.errorMessage = 'Username or password was entered incorrectly. Please try again.'
            }
            else {
                this.errorMessage = 'Something went wrong. Please try again';
            }
        }
    }
}