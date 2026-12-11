import { AbstractControl, ValidationErrors, ValidatorFn } from "@angular/forms";

export function rules(list: [ValidatorFn, string][]): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
        for (const [validator, message] of list) {
            if (validator(control)) {
                return { message };
            }
        }
        return null;
    };
}