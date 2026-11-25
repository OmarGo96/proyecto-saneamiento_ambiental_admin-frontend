import {Component, inject} from '@angular/core';
import {Button, ButtonModule} from 'primeng/button';
import {IconField, IconFieldModule} from 'primeng/iconfield';
import {InputIcon, InputIconModule} from 'primeng/inputicon';
import {InputText, InputTextModule} from 'primeng/inputtext';
import {CurrencyPipe} from '@angular/common';
import {Popover, PopoverModule} from 'primeng/popover';
import {ConfirmationService, PrimeTemplate} from 'primeng/api';
import {TableModule} from 'primeng/table';
import {TableSkeletonComponent} from '../../../../shared/components/skeleton/table-skeleton/table-skeleton.component';
import {DeclarationsStatus} from '../../constants/declarations-status';
import {AlertsService} from '../../../../core/services/alerts.service';
import {PaginatedDeclarationsListBase} from '../paginated-declarations-list.base';
import {DialogService, DynamicDialogRef} from 'primeng/dynamicdialog';
import {Router} from '@angular/router';

@Component({
    selector: 'app-declarations-rejected',
    imports: [
        IconFieldModule,
        InputIconModule,
        InputTextModule,
        TableModule,
        PopoverModule,
        ButtonModule,
        TableSkeletonComponent,
        CurrencyPipe,
    ],
    providers: [AlertsService, ConfirmationService, DialogService],
    templateUrl: './declarations-rejected.component.html',
    styleUrl: './declarations-rejected.component.scss'
})
export class DeclarationsRejectedComponent extends PaginatedDeclarationsListBase {

    protected readonly status = 'rejected';

    private dialogService = inject(DialogService);
    private dialogRef: DynamicDialogRef | undefined;
    private router = inject(Router);

    public declarationsStatus = DeclarationsStatus;
    public isDeleting: boolean = false;

    public viewDeclarationDetails(declaration: any) {
        localStorage.setItem(this.declarationsService.declarationToken, btoa(encodeURIComponent(JSON.stringify(declaration))));
        this.router.navigate(['/declaraciones/detalle']);
    }
}
