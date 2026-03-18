import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { SurveyAnalyticsDto } from '../../shared/models/analytics.model';

@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  constructor(private http: HttpClient) {}
  get(sid: number) { return this.http.get<SurveyAnalyticsDto>(`${environment.apiUrl}/api/surveys/${sid}/analytics`); }
}
