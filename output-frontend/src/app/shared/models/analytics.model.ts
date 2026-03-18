export interface OptionDistributionDto { optionId: number; optionText: string; count: number; percentage: number; }
export interface QuestionAnalyticsDto { questionId: number; questionText: string; questionType: string; averageRating?: number; optionDistributions: OptionDistributionDto[]; textResponses: string[]; }
export interface DateWiseCountDto { date: string; count: number; }
export interface SurveyAnalyticsDto { surveyId: number; surveyTitle: string; totalResponses: number; questions: QuestionAnalyticsDto[]; dateWiseCounts: DateWiseCountDto[]; }
