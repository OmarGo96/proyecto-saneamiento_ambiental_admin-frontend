import {Component, inject} from '@angular/core';
import {ButtonModule} from 'primeng/button';
import {IconFieldModule} from 'primeng/iconfield';
import {InputIconModule} from 'primeng/inputicon';
import {InputTextModule} from 'primeng/inputtext';
import {PopoverModule} from 'primeng/popover';
import {TableModule} from 'primeng/table';
import {TableSkeletonComponent} from '../../../../shared/components/skeleton/table-skeleton/table-skeleton.component';
import {AlertsService} from '../../../../core/services/alerts.service';
import {PaginatedDeclarationsListBase} from '../paginated-declarations-list.base';
import {DialogService, DynamicDialogRef} from 'primeng/dynamicdialog';
import {Router} from '@angular/router';
import {CurrencyPipe} from '@angular/common';
import {DeclarationsStatus} from '../../constants/declarations-status';
import {ConfirmationService} from 'primeng/api';
import {NgxSpinnerService} from 'ngx-spinner';
import {
    CompaniesGeolocationComponent
} from '../../../companies/dialogs/companies-geolocation/companies-geolocation.component';
import {
    UploadDeclarationPaymentReceiptDialogComponent
} from '../../dialogs/upload-declaration-payment-receipt-dialog/upload-declaration-payment-receipt-dialog.component';
import {ConfirmDialog} from 'primeng/confirmdialog';
import {
    RejectDeclarationDialogComponent
} from '../../dialogs/reject-declaration-dialog/reject-declaration-dialog.component';

@Component({
    selector: 'app-declarations-paid-without-receipt',
    imports: [
        IconFieldModule,
        InputIconModule,
        InputTextModule,
        TableModule,
        PopoverModule,
        ButtonModule,
        TableSkeletonComponent,
        CurrencyPipe,
        ConfirmDialog
    ],
    providers: [AlertsService, ConfirmationService, DialogService],
    templateUrl: './declarations-paid-without-receipt.component.html',
    styleUrl: './declarations-paid-without-receipt.component.scss'
})
export class DeclarationsPaidWithoutReceiptComponent extends PaginatedDeclarationsListBase {

    protected readonly status = 'paid_without_receipt';

    private spinner = inject(NgxSpinnerService);
    private dialogService = inject(DialogService);
    private dialogRef: DynamicDialogRef | undefined;
    private router = inject(Router);

    public declarationsStatus = DeclarationsStatus;
    public isDeleting: boolean = false;

    public validatePayment(declaration: any){
        console.log(declaration);
        this.spinner.show();
        this.declarationsService.validatePayment(declaration.uuid).subscribe({
            next: res => {
                this.spinner.hide();
                this.alertsService.successAlert(res.message).then(res => {
                    if (res.isConfirmed){
                        this.loadDeclarations();
                    }
                });
            },
            error: err => {
                this.spinner.hide();
                this.alertsService.errorAlert(err.error.errors);
            }
        })
    }

    acceptDeclaration(declaration: any){
        this.alertsService.confirmRequest('¿Estás seguro de aceptar esta declaración?').subscribe({
            next: res => {
                this.spinner.show();
                const data = { estatus: 2, uuid: declaration.uuid };
                this.declarationsService.processDeclaration(data).subscribe({
                    next: (res: any) => {
                        this.spinner.hide();
                        this.alertsService.successAlert(res.message).then(res => {
                            if (res.isConfirmed){
                                this.loadDeclarations();
                            }
                        })
                    },
                    error: err => {
                        this.spinner.hide();
                        this.alertsService.errorAlert(err.error.errors);
                    }
                })
            }
        })
    }

    rejectDeclaration(declaration: any){
        this.dialogRef = this.dialogService.open(RejectDeclarationDialogComponent, {
            header: 'Rechazo de declaración',
            width: '30vw',
            closeOnEscape: false,
            modal: true,
            closable: true,
            baseZIndex: 1,
            breakpoints: {
                '960px': '75vw',
                '640px': '90vw'
            },
            data: {
                declaration
            },
        });

        this.dialogRef.onClose.subscribe((result) => {
            if (result) {
                this.loadDeclarations();
            }
        });
    }

    public openUploadPaymentReceipt(declaration: any){
        this.dialogRef = this.dialogService.open(UploadDeclarationPaymentReceiptDialogComponent, {
            header: 'Adjuntar recibo de pago',
            width: '40vw',
            closeOnEscape: false,
            modal: true,
            closable: true,
            baseZIndex: 1,
            breakpoints: {
                '960px': '75vw',
                '640px': '90vw'
            },
            data: {
                declaration
            },
        });

        this.dialogRef.onClose.subscribe((result) => {
            if (result) {
                this.loadDeclarations();
            }
        });
    }

    public viewDeclarationDetails(declaration: any) {
        console.log(declaration);
        localStorage.setItem(this.declarationsService.declarationToken, btoa(encodeURIComponent(JSON.stringify(declaration))));
        this.router.navigate(['/declaraciones/detalle']);
    }
}
