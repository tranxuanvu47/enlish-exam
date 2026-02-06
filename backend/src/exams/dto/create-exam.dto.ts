import { IsString, IsEnum, IsOptional, IsJSON, IsArray } from 'class-validator';
import { ExamType, ExamStatus } from '@prisma/client';

export class CreateExamDto {
    @IsString()
    title: string;

    @IsEnum(ExamType)
    type: ExamType;

    @IsOptional()
    @IsEnum(ExamStatus)
    status?: ExamStatus;

    @IsOptional()
    settings?: any;

    @IsOptional()
    @IsString()
    pdfUrl?: string;

    @IsOptional()
    @IsArray()
    questions?: any[];
}
