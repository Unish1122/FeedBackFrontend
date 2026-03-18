import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { CreateSurveyDto, UpdateSurveyDto, SurveyResponseDto, SurveyListDto, PublicSurveyDto } from '../../shared/models/survey.model';
import { PaginatedResult, PaginationParams } from '../../shared/models/common.model';

@Injectable({ providedIn: 'root' })
export class SurveyService {
  // Backend route: [Route("api/[controller]")] on SurveyController = api/Survey
  private b = `${environment.apiUrl}/api/Survey`;
  constructor(private http: HttpClient) {}

  getAll(p: PaginationParams) {
    const params = new HttpParams()
      .set('pageNumber', p.pageNumber)
      .set('pageSize', p.pageSize);
    return this.http.get<PaginatedResult<SurveyListDto>>(this.b, { params });
  }
  getById(id: number)         { return this.http.get<SurveyResponseDto>(`${this.b}/${id}`); }
  getByToken(token: string)   { return this.http.get<PublicSurveyDto>(`${environment.apiUrl}/survey/${token}`); }
  create(dto: CreateSurveyDto){ return this.http.post<SurveyResponseDto>(this.b, dto); }
  update(id: number, dto: UpdateSurveyDto) { return this.http.put<SurveyResponseDto>(`${this.b}/${id}`, dto); }
  delete(id: number)          { return this.http.delete<void>(`${this.b}/${id}`); }
  publish(id: number)         { return this.http.patch<SurveyResponseDto>(`${this.b}/${id}/publish`, {}); }
  unpublish(id: number)       { return this.http.patch<SurveyResponseDto>(`${this.b}/${id}/unpublish`, {}); }
  close(id: number)           { return this.http.patch<SurveyResponseDto>(`${this.b}/${id}/close`, {}); }
  cloneQuestions(sourceId: number, targetId: number) {
    return this.http.post<{ message: string }>(`${this.b}/${sourceId}/clone-questions/${targetId}`, {});
  }
}
