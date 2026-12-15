import {inject, Injectable} from '@angular/core';
import {environment} from '../../../../environments/environment.development';
import {HttpClient} from '@angular/common/http';
import {Observable} from 'rxjs';
import {CompanyDocumentsResponse} from '../models/company-document.interface';

export interface UpdateCompanyPayload {
    rfc?: string | null;
    habitaciones?: number;
    denominacion?: string | null;
    nombre_establecimiento?: string;
    domicilio_fiscal?: string | null;
    calle?: string | null;
    no_interior?: string | null;
    no_exterior?: string | null;
    cp?: string | null;
    colonia?: string | null;
    propietario_nombre?: string | null;
}

export interface UpdateCompanyResponse {
    ok: boolean;
    message: string;
}

@Injectable({
  providedIn: 'root'
})
export class CompaniesService {
    private url = environment.urlApi;
    private httpClient = inject(HttpClient);

    public companyToken = 'kLV3F5ZukcIQetF3cPT3HMAPw6uU0DsH';

    getCompaniesByStatus(status: any): Observable<any> {
        return this.httpClient.get(`${this.url}/companies/index/${status}`);
    }

    saveCompany(data: any): Observable<any> {
        return this.httpClient.post(`${this.url}/companies/store`, data);
    }


    searchCompanies(data: any): Observable<any> {
        return this.httpClient.post(`${this.url}/companies/search`, data);
    }

    getCompaniesFiles(companyUuid: string, year: number): Observable<CompanyDocumentsResponse> {
        return this.httpClient.get<CompanyDocumentsResponse>(`${this.url}/company-documents/${companyUuid}/${year}`);
    }

    updateCompany(companyUuid: string, payload: UpdateCompanyPayload): Observable<UpdateCompanyResponse> {
        return this.httpClient.put<UpdateCompanyResponse>(`${this.url}/companies/update/${companyUuid}`, payload);
    }

    unlinkCompany(data: any, companyId: any): Observable<any> {
        return this.httpClient.put(`${this.url}/companies/unlink/${companyId}`, data);
    }

    releaseCompany(companyId: any): Observable<any> {
        return this.httpClient.put(`${this.url}/companies/release/${companyId}`, {});
    }

    disableCompany(companyId: any): Observable<any> {
        return this.httpClient.put(`${this.url}/companies/disable/${companyId}`, {});
    }

    enableCompany(companyId: any): Observable<any> {
        return this.httpClient.put(`${this.url}/companies/enable/${companyId}`, {});
    }

    getLimitations(companyId: any): Observable<any> {
        return this.httpClient.get(`${this.url}/limitations/show/${companyId}`);
    }

    updateLimitations(companyId: any, data: any): Observable<any> {
        return this.httpClient.put(`${this.url}/limitations/update/${companyId}`, data);
    }

    /**
     * Descargar todos los documentos de una empresa en formato ZIP
     * @param companyUuid UUID de la empresa
     * @returns Observable<Blob>
     */
    downloadAllDocuments(companyUuid: string): Observable<Blob> {
        return this.httpClient.get(
            `${this.url}/company-documents/${companyUuid}/download`,
            {
                responseType: 'blob'
            }
        );
    }

}
