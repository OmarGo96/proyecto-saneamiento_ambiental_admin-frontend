import {DestroyRef, Directive, inject, OnInit} from '@angular/core';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {debounceTime, distinctUntilChanged, map, Subject, Subscription} from 'rxjs';
import {TableLazyLoadEvent} from 'primeng/table';
import {DeclarationsService, DeclarationStatusFilter, Statement} from '../services/declarations.service';
import {AlertsService} from '../../../core/services/alerts.service';
import {FormatService} from '../../../core/services/format.service';

/**
 * Shared server-side pagination + search logic for the declarations lists.
 * The backend pages are 1-based while p-table works with a 0-based `first` offset.
 */
@Directive()
export abstract class PaginatedDeclarationsListBase implements OnInit {

    protected abstract readonly status: DeclarationStatusFilter;

    protected declarationsService = inject(DeclarationsService);
    protected alertsService = inject(AlertsService);
    protected formatService = inject(FormatService);
    private destroyRef = inject(DestroyRef);

    private searchTerms = new Subject<string>();
    private request: Subscription | undefined;

    public declarations: Statement[] = [];
    public totalRecords = 0;
    public rows = 10;
    public first = 0;
    public search = '';
    public readonly rowsPerPageOptions = [10, 25, 50, 100];

    public isLoading = false;
    public isFirstLoad = true;

    ngOnInit() {
        this.searchTerms.pipe(
            map(term => term.trim()),
            debounceTime(400),
            distinctUntilChanged(),
            takeUntilDestroyed(this.destroyRef)
        ).subscribe(term => {
            this.search = term;
            this.first = 0;
            this.loadDeclarations();
        });

        this.loadDeclarations();
    }

    public downloadPaseCaja(declaration: Statement) {
        this.formatService.downloadPaseCaja(declaration)
            .catch((message: string) => this.alertsService.errorAlert([message]));
    }

    public onLazyLoad(event: TableLazyLoadEvent) {
        this.first = event.first ?? 0;
        this.rows = event.rows ?? this.rows;
        this.loadDeclarations();
    }

    public onSearch(event: Event) {
        this.searchTerms.next((event.target as HTMLInputElement).value);
    }

    public loadDeclarations() {
        const page = Math.floor(this.first / this.rows) + 1;

        this.isLoading = true;
        this.request?.unsubscribe();
        this.request = this.declarationsService
            .getDeclarationsByStatus(this.status, page, this.rows, this.search)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: res => {
                    const {total, last_page} = res.pagination;

                    // The current page may disappear after an action (e.g. accepting the last row of the last page).
                    if (!res.statements.length && total > 0 && page > last_page) {
                        this.first = (last_page - 1) * this.rows;
                        this.loadDeclarations();
                        return;
                    }

                    this.declarations = res.statements;
                    this.totalRecords = total;
                    this.isLoading = false;
                    this.isFirstLoad = false;
                },
                error: err => {
                    this.isLoading = false;
                    this.isFirstLoad = false;
                    this.alertsService.errorAlert(err.error?.errors);
                }
            });
    }
}
