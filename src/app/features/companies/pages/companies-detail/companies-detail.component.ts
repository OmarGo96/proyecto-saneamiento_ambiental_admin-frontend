import {Component, inject, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {AlertsService} from '../../../../core/services/alerts.service';
import {DatePipe, Location} from '@angular/common';
import {ButtonModule} from 'primeng/button';
import {ToggleSwitchModule} from 'primeng/toggleswitch';
import {InputTextModule} from 'primeng/inputtext';
import {SelectModule} from 'primeng/select';
import {CompaniesService, UpdateCompanyPayload} from '../../services/companies.service';
import {CompaniesStatus} from '../../constants/companies-status';
import {InputNumberModule} from 'primeng/inputnumber';
import {ConfirmationService} from 'primeng/api';
import {forkJoin} from 'rxjs';

@Component({
    selector: 'app-companies-detail',
    imports: [
        ButtonModule,
        ToggleSwitchModule,
        ReactiveFormsModule,
        InputTextModule,
        SelectModule,
        InputNumberModule,
        DatePipe
    ],
    providers: [AlertsService, ConfirmationService],
    templateUrl: './companies-detail.component.html',
    styleUrl: './companies-detail.component.scss'
})
export class CompaniesDetailComponent implements OnInit {
    private companiesService = inject(CompaniesService);
    private formBuilder = inject(FormBuilder);
    private alertsService = inject(AlertsService);
    private location = inject(Location);

    public companyForm: FormGroup;
    public limitationsForm: FormGroup;

    public company: any;
    public limitations: any;
    public companiesStatus = CompaniesStatus;
    public isLoading: boolean = false;
    public isUpdating: boolean = false;
    public isSavingCompany: boolean = false;

    ngOnInit() {
        const companyToken: any = localStorage.getItem(this.companiesService.companyToken);
        this.company = JSON.parse(decodeURIComponent(atob(companyToken)));

        this.loadInitialData();

    }

    loadInitialData(){
        forkJoin({
            limitations: this.companiesService.getLimitations(this.company.uuid)
        }).subscribe({
            next: ({limitations}) => {
                this.limitations = limitations.limitation;

                this.initCompanyForm();
                this.initLimitationsForm();
            },
            error: err => {
                this.alertsService.errorAlert(err.error.errors);
            }
        });
    }

    initCompanyForm() {
        const text = (value: any) => value === null || value === undefined ? '' : String(value);

        const required = [Validators.required, Validators.pattern(/\S/)];

        this.companyForm = this.formBuilder.group({
            rfc: [text(this.company.rfc), [...required, Validators.maxLength(13)]],
            denominacion: [text(this.company.denominacion), required],
            nombre_establecimiento: [text(this.company.nombre_establecimiento), required],
            domicilio_fiscal: [text(this.company.domicilio_fiscal), required],
            calle: [text(this.company.calle), Validators.maxLength(100)],
            no_interior: [text(this.company.no_interior), Validators.maxLength(45)],
            no_exterior: [text(this.company.no_exterior), Validators.maxLength(45)],
            cp: [text(this.company.cp), Validators.maxLength(5)],
            colonia: [text(this.company.colonia), [...required, Validators.maxLength(45)]],
            propietario_nombre: [text(this.company.propietario_nombre), Validators.maxLength(150)],
            habitaciones: [this.company.habitaciones, [Validators.required, Validators.min(1)]],
        });
    }

    initLimitationsForm(){
        this.limitationsForm = this.formBuilder.group({
            huesped1: [this.limitations.huesped1, Validators.required],
            huesped2: [this.limitations.huesped2, Validators.required],
            huesped3: [this.limitations.huesped3, Validators.required],
            huesped4: [this.limitations.huesped4, Validators.required],
        });
    }

    updateCompany() {
        if (this.companyForm.invalid) {
            this.companyForm.markAllAsTouched();
            return;
        }

        const payload = this.getChangedFields();
        if (!Object.keys(payload).length) {
            return;
        }

        this.isSavingCompany = true;
        this.companiesService.updateCompany(this.company.uuid, payload).subscribe({
            next: res => {
                this.isSavingCompany = false;
                // The API doesn't return the updated company, so the local copy is refreshed with what was sent.
                this.company = {...this.company, ...payload};
                localStorage.setItem(this.companiesService.companyToken, btoa(encodeURIComponent(JSON.stringify(this.company))));
                this.companyForm.markAsPristine();
                this.alertsService.successAlert(res.message);
            },
            error: err => {
                this.isSavingCompany = false;
                this.alertsService.errorAlert(err.error.errors);
            }
        })
    }

    private getChangedFields(): UpdateCompanyPayload {
        const payload: any = {};

        Object.entries(this.companyForm.controls).forEach(([field, control]) => {
            if (!control.dirty) {
                return;
            }
            const value = control.value;
            if (field === 'habitaciones') {
                payload[field] = value;
            } else {
                const trimmed = value === null || value === undefined ? '' : String(value).trim();
                payload[field] = trimmed === '' ? null : trimmed;
            }
        });

        return payload;
    }

    hasError(field: string, error: string): boolean {
        const control = this.companyForm.get(field);
        return !!control && (control.touched || this.companyForm.dirty) && control.hasError(error);
    }

    updateLimitations(){
        this.isUpdating = true;
        const data = this.limitationsForm.value;
        this.companiesService.updateLimitations(this.company.uuid, data).subscribe({
            next: data => {
                this.isUpdating = false;
                this.alertsService.successAlert(data.message);
            },
            error: err => {
                this.isUpdating = false;
                this.alertsService.errorAlert(err.error.errors);
            }
        })
    }

    goBack() {
        localStorage.removeItem(this.companiesService.companyToken);
        this.location.back();
    }
}
