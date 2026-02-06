import { IsString, IsInt, IsOptional, IsUUID } from 'class-validator';

export class CreateSectionDto {
    @IsString()
    title: string;

    @IsInt()
    order: number;

    @IsOptional()
    @IsString()
    audioUrl?: string;

    @IsOptional()
    @IsString()
    pdfUrl?: string;

    @IsOptional()
    @IsString()
    passageHtml?: string;

    @IsOptional()
    @IsString()
    description?: string;
}
