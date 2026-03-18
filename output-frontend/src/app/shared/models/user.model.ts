export interface UserResponseDto { id: number; username: string; email: string; role: string; createdAt: string; surveyCount: number; responseCount: number; }
export interface UpdateUserRoleDto { role: string; }
