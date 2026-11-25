export const MenuItems = [
    {
        path: 'dashboard',
        group: '',
        module: 'dashboard',
        action: 'show',
        title: 'Dashboard',
        icon: 'pi-chart-pie',
        class: '',
        role: []
    },
    {
        path: 'geolocations',
        group: '',
        module: 'geolocation',
        action: 'show',
        title: 'Geolocalización',
        icon: 'pi-map',
        class: '',
        role: []
    },
    {
        path: 'declaraciones/borradores',
        group: 'Declaraciones',
        module: 'Declaraciones',
        action: 'show',
        title: 'Borradores',
        icon: 'pi-file-edit',
        class: '',
        role: []
    },
    {
        path: 'declaraciones/pase-caja',
        group: 'Declaraciones',
        module: 'Declaraciones',
        action: 'show',
        title: 'Con pase a caja',
        icon: 'pi-receipt',
        class: '',
        role: []
    },
    {
        path: 'declaraciones/sin-recibo',
        group: 'Declaraciones',
        module: 'Declaraciones',
        action: 'show',
        title: 'Pagadas sin recibo',
        icon: 'pi-wallet',
        class: '',
        role: []
    },
    {
        path: 'declaraciones/aceptadas',
        group: 'Declaraciones',
        module: 'Declaraciones',
        action: 'show',
        title: 'Aceptadas',
        icon: 'pi-check-square',
        class: '',
        role: []
    },
    {
        path: 'declaraciones/rechazadas',
        group: 'Declaraciones',
        module: 'Declaraciones',
        action: 'show',
        title: 'Rechazadas',
        icon: 'pi-times-circle',
        class: '',
        role: []
    },
    {
        path: 'solicitudes/altas',
        group: 'Solicitudes y Altas',
        module: 'solicitudes',
        action: 'show',
        title: 'Solicitudes de altas',
        icon: 'pi-file-arrow-up',
        class: '',
        role: []
    },
    {
        path: 'solicitudes/aceptadas',
        group: 'Solicitudes y Altas',
        module: 'solicitudes',
        action: 'show',
        title: 'Aceptadas',
        icon: 'pi-check-circle',
        class: '',
        role: []
    },
    {
        path: 'solicitudes/rechazadas',
        group: 'Solicitudes y Altas',
        module: 'solicitudes',
        action: 'show',
        title: 'Rechazadas',
        icon: 'pi-times-circle',
        class: '',
        role: []
    },
    {
        path: 'solicitudes/usuarios',
        group: 'Solicitudes y Altas',
        module: 'solicitudes',
        action: 'show',
        title: 'Usuarios',
        icon: 'pi-address-book',
        class: '',
        role: []
    },
    {
        path: 'empresas/todas',
        group: 'Empresas',
        module: 'empresas',
        action: 'show',
        title: 'Ver todas',
        icon: 'pi-building',
        class: '',
        role: []
    },
    {
        path: 'empresas/sin-representante',
        group: 'Empresas',
        module: 'empresas',
        action: 'show',
        title: 'Sin representante',
        icon: 'pi-user-minus',
        class: '',
        role: []
    },
    {
        path: 'empresas/con-representante',
        group: 'Empresas',
        module: 'empresas',
        action: 'show',
        title: 'Con representante',
        icon: 'pi-user-plus',
        class: '',
        role: []
    },
    {
        path: 'empresas/alta',
        group: 'Empresas',
        module: 'empresas',
        action: 'show',
        title: 'Alta de empresas',
        icon: 'pi-plus',
        class: '',
        role: []
    },
    {
        path: 'reportes/recaudacion',
        group: 'Reportes',
        module: 'reports',
        action: 'show',
        title: 'Recaudación',
        icon: 'pi-chart-bar',
        class: '',
        role: []
    },
    {
        path: 'reportes/ano-mes',
        group: 'Reportes',
        module: 'reports',
        action: 'show',
        title: 'Por año/mes',
        icon: 'pi-chart-pie',
        class: '',
        role: []
    },
   /* {
        path: 'reportes/crecimiento-anual',
        group: 'Reportes',
        module: 'reports',
        action: 'show',
        title: 'Crecimiento anual',
        icon: 'pi-chart-line',
        class: '',
        role: []
    },*/
    {
        path: 'reportes/ocupacion-hotelera-anual',
        group: 'Reportes',
        module: 'reports',
        action: 'show',
        title: 'Ocupación anual',
        icon: 'pi-chart-scatter',
        class: '',
        role: []
    },
    {
        path: 'reportes/ocupacion-hotelera-mensual',
        group: 'Reportes',
        module: 'reports',
        action: 'show',
        title: 'Ocupación mensual',
        icon: 'pi-calendar',
        class: '',
        role: []
    },
    {
        path: 'reportes/declaraciones-pagadas',
        group: 'Reportes',
        module: 'reports',
        action: 'show',
        title: 'Declaraciones',
        icon: 'pi-money-bill',
        class: '',
        role: []
    },
    {
        path: 'reportes/hoteles-sin-declarar',
        group: 'Reportes',
        module: 'reports',
        action: 'show',
        title: 'Hoteles sin declarar',
        icon: 'pi-asterisk',
        class: '',
        role: []
    },
    {
        path: 'reportes/cumplimiento-por-empresas',
        group: 'Reportes',
        module: 'reports',
        action: 'show',
        title: 'Cumplimiento',
        icon: 'pi-check-square',
        class: '',
        role: []
    },
    {
        path: 'reportes/conciliacion',
        group: 'Reportes',
        module: 'reports',
        action: 'show',
        title: 'Conciliación',
        icon: 'pi-file-edit',
        class: '',
        role: []
    },
    {
        path: '/usuarios',
        group: 'Usuarios',
        module: 'reports',
        action: 'show',
        title: 'Administradores',
        icon: 'pi-cog',
        class: '',
        role: []
    },
    {
        path: '/contribuyentes',
        group: 'Usuarios',
        module: 'reports',
        action: 'show',
        title: 'Contribuyentes',
        icon: 'pi-users',
        class: '',
        role: []
    },
    {
        path: 'configuracion/actualizar-recaudacion',
        group: 'Configuración',
        module: 'configuracion',
        action: 'show',
        title: 'Actualizar recaudación',
        icon: 'pi-sync',
        class: '',
        role: []
    },
    {
        path: 'configuracion/apertura-declaraciones',
        group: 'Configuración',
        module: 'configuracion',
        action: 'show',
        title: 'Apertura Declaraciones',
        icon: 'pi-folder-open',
        class: '',
        role: []
    },
    {
        path: 'configuracion/apertura-empresa',
        group: 'Configuración',
        module: 'configuracion',
        action: 'show',
        title: 'Apertura por empresa',
        icon: 'pi-file-arrow-up',
        class: '',
        role: []
    },

];
