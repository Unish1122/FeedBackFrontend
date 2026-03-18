import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { UserResponseDto, UpdateUserRoleDto } from '../../shared/models/user.model';

@Injectable({ providedIn: 'root' })
export class UserService {
  // Backend route: [Route("api/[controller]")] on UserController = api/User
  private b = `${environment.apiUrl}/api/User`;
  constructor(private http: HttpClient) {}
  getAll()               { return this.http.get<UserResponseDto[]>(this.b); }
  getById(id: number)    { return this.http.get<UserResponseDto>(`${this.b}/${id}`); }
  updateRole(id: number, dto: UpdateUserRoleDto) { return this.http.patch<UserResponseDto>(`${this.b}/${id}/role`, dto); }
  delete(id: number)     { return this.http.delete<void>(`${this.b}/${id}`); }
}
