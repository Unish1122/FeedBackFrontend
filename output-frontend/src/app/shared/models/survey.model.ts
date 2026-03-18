export type SurveyStatus = 'Draft' | 'Active' | 'Closed';
export interface CreateSurveyDto { title: string; description: string; startDate?: string|null; endDate?: string|null; allowAnonymous: boolean; }
export interface UpdateSurveyDto { title: string; description: string; startDate?: string|null; endDate?: string|null; allowAnonymous: boolean; }
export interface SurveyResponseDto { id: number; title: string; description: string; publicToken: string; status: SurveyStatus; startDate?: string; endDate?: string; allowAnonymous: boolean; createdBy: number; creatorName: string; currentVersion: number; createdAt: string; updatedAt: string; }
export interface SurveyListDto { id: number; title: string; status: SurveyStatus; publicToken: string; responseCount: number; currentVersion: number; createdAt: string; }
export interface PublicSurveyDto { title: string; description: string; allowAnonymous: boolean; versionId: number; questions: PublicQuestionDto[]; }
export interface PublicQuestionDto { id: number; text: string; type: string; isRequired: boolean; order: number; options: PublicOptionDto[]; }
export interface PublicOptionDto { id: number; text: string; order: number; }
