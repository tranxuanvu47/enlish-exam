export enum QuestionType {
    FILL_IN_BLANK = 'FILL_IN_BLANK',
    MULTIPLE_CHOICE = 'MULTIPLE_CHOICE'
}

export interface BaseQuestion {
    id: string;
    type: QuestionType;
    points: number;
    order: number;
    // PDF coordinates
    x: number;
    y: number;
    width: number;
    height: number;
    page: number;
}

export interface FillInBlankQuestion extends BaseQuestion {
    type: QuestionType.FILL_IN_BLANK;
    correctAnswer: string;
    caseSensitive: boolean;
}

export interface MultipleChoiceQuestion extends BaseQuestion {
    type: QuestionType.MULTIPLE_CHOICE;
    questionText: string;
    options: string[];
    correctAnswers: string[]; // Can be multiple for checkbox mode
    allowMultiple: boolean;
}

export type Question = FillInBlankQuestion | MultipleChoiceQuestion;
