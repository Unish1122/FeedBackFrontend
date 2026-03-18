export interface SubmitAnswerDto { questionId: number; selectedOptionId?: number|null; textValue?: string|null; ratingValue?: number|null; selectedOptionIds?: number[]|null; }
export interface SubmitResponseDto { surveyVersionId: number; answers: SubmitAnswerDto[]; }
export interface AnswerDto { questionId: number; questionText: string; questionType: string; selectedOptionId?: number; selectedOptionText?: string; textValue?: string; ratingValue?: number; selectedOptionIds?: number[]; }
export interface ResponseListDto { id: number; surveyVersionId: number; versionNumber: number; userId?: number; username?: string; submittedAt: string; answers: AnswerDto[]; }
