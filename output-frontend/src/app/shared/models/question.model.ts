export type QuestionTypeName = 'SingleChoice'|'MultipleChoice'|'RatingScale'|'ShortText'|'LongText';
export interface CreateOptionDto { text: string; order: number; }
export interface CreateQuestionDto { text: string; type: QuestionTypeName; isRequired: boolean; order: number; options: CreateOptionDto[]; }
export interface UpdateQuestionDto { text: string; type: QuestionTypeName; isRequired: boolean; order: number; options: CreateOptionDto[]; }
export interface OptionResponseDto { id: number; text: string; order: number; }
export interface QuestionResponseDto { id: number; text: string; type: QuestionTypeName; isRequired: boolean; order: number; options: OptionResponseDto[]; }
