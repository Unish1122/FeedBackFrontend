// role removed — backend always assigns Creator on public registration
export interface RegisterDto { username: string; email: string; password: string; }
export interface LoginDto { username: string; password: string; }
export interface AuthResponseDto { userId: number; username: string; email: string; role: string; token: string; }
