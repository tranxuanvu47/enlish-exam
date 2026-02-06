import { IsEmail, IsNotEmpty, IsString, IsEnum, IsOptional } from 'class-validator';

export enum Role {
    TEACHER = 'TEACHER',
    STUDENT = 'STUDENT',
}

export class RegisterDto {
    @IsEmail()
    email: string;

    @IsNotEmpty()
    @IsString()
    password: string;

    @IsOptional()
    @IsString()
    name?: string;

    @IsEnum(Role)
    role: Role;
}
