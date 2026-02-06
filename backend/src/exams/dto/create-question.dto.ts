import { IsString, IsEnum, IsInt, IsOptional, IsJSON, ValidateNested, IsArray } from 'class-validator';
import { QuestionType } from '@prisma/client';
import { Type } from 'class-transformer';

export class CreateOptionDto {
    @IsString()
    label: string;

    @IsString()
    value: string;

    @IsOptional()
    isCorrect?: boolean;

    @IsInt()
    order: number;
}

export class CreateQuestionDto {
    @IsString()
    prompt: string;

    @IsEnum(QuestionType)
    type: QuestionType;

    @IsInt()
    order: number;

    @IsInt()
    points: number;

    @IsOptional()
    config?: any;

    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => CreateOptionDto)
    options?: CreateOptionDto[];
}
