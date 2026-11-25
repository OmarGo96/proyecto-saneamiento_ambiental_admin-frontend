import {Component, inject, OnInit, output} from '@angular/core';
import {ButtonModule} from 'primeng/button';
import {MenuModule} from 'primeng/menu';
import {MenuItem} from 'primeng/api';
import {SessionService} from '../../../core/services/session.service';

@Component({
  selector: 'app-navbar',
  imports: [
      ButtonModule,
      MenuModule
  ],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss'
})
export class NavbarComponent implements OnInit {
    private sessionService = inject(SessionService);
    public items: MenuItem[] | undefined;

    public toggleSidebar = output<void>();

    ngOnInit() {
        this.items = [
            {
                label: 'Menu',
                items: [
                    {
                        label: 'Cerrar sesión',
                        icon: 'pi pi-sign-out',
                        command: () => {
                            this.sessionService.logout();
                        }
                    }
                ]
            }
        ];
    }

    onToggleSidebar() {
        this.toggleSidebar.emit();
    }
}
