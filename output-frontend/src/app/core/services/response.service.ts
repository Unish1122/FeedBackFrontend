import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { SubmitResponseDto, ResponseListDto } from '../../shared/models/response.model';
import { PaginatedResult, PaginationParams } from '../../shared/models/common.model';

@Injectable({ providedIn: 'root' })
export class ResponseService {
  constructor(private http: HttpClient) {}
  submit(token: string, dto: SubmitResponseDto) {
    return this.http.post<ResponseListDto>(`${environment.apiUrl}/api/surveys/${token}/responses`, dto);
  }
  getAll(sid: number, p: PaginationParams) {
    const params = new HttpParams().set('pageNumber', p.pageNumber).set('pageSize', p.pageSize);
    return this.http.get<PaginatedResult<ResponseListDto>>(`${environment.apiUrl}/api/surveys/${sid}/responses`, { params });
  }
}
