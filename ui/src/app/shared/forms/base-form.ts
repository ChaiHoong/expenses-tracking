import { Component } from "@angular/core";
import { FormGroup, FormsModule } from "@angular/forms";

export abstract class BaseForm {
    abstract form: FormGroup;
    submitting = false;

    protected abstract submit(value: any): void | Promise<void>;

    protected async onSubmit() {
        if (this.form.invalid) {
            this.form.markAllAsTouched();
            return;
        }

        this.submitting = true;
        try {
            await this.submit(this.form.value);
        }
        finally {
            this.submitting = false;
        }
    }
}