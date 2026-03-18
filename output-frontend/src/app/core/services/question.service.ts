import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { CreateQuestionDto, UpdateQuestionDto, QuestionResponseDto } from '../../shared/models/question.model';

@Injectable({ providedIn: 'root' })
export class QuestionService {
  constructor(private http: HttpClient) {}
  private b(sid: number) { return `${environment.apiUrl}/api/surveys/${sid}/questions`; }
  getAll(sid: number, type?: string) {
    const url = type ? `${this.b(sid)}?type=${type}` : this.b(sid);
    return this.http.get<QuestionResponseDto[]>(url);
  }
  add(sid: number, dto: CreateQuestionDto) { return this.http.post<QuestionResponseDto>(this.b(sid), dto); }
  update(sid: number, qid: number, dto: UpdateQuestionDto) { return this.http.put<QuestionResponseDto>(`${this.b(sid)}/${qid}`, dto); }
  delete(sid: number, qid: number) { return this.http.delete<void>(`${this.b(sid)}/${qid}`); }
}
