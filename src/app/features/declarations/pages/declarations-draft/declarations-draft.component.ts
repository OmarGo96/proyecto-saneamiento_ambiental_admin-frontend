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
import {
    RejectDeclarationDialogComponent
} from '../../dialogs/reject-declaration-dialog/reject-declaration-dialog.component';

@Component({
    selector: 'app-declarations-draft',
    imports: [
        IconFieldModule,
        InputIconModule,
        InputTextModule,
        TableModule,
        PopoverModule,
        ButtonModule,
        TableSkeletonComponent,
        CurrencyPipe
    ],
    providers: [AlertsService, ConfirmationService, DialogService],
    templateUrl: './declarations-draft.component.html',
    styleUrl: './declarations-draft.component.scss'
})
export class DeclarationsDraftComponent extends PaginatedDeclarationsListBase {

    protected readonly status = 'borrador';

    private dialogService = inject(DialogService);
    private dialogRef: DynamicDialogRef | undefined;
    private router = inject(Router);

    public isDeleting: boolean = false;

    public declarationsStatus = DeclarationsStatus;

    public viewDeclarationDetails(declaration: any) {
        localStorage.setItem(this.declarationsService.declarationToken, btoa(encodeURIComponent(JSON.stringify(declaration))));
        this.router.navigate(['/declaraciones/detalle']);
    }

    rejectDeclaration(declaration: any) {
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

}
