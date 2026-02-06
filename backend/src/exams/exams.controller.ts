import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request } from '@nestjs/common';
import { ExamsService } from './exams.service';
import { CreateExamDto } from './dto/create-exam.dto';
import { CreateSectionDto } from './dto/create-section.dto';
import { CreateQuestionDto } from './dto/create-question.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('exams')
export class ExamsController {
    constructor(private readonly examsService: ExamsService) { }

    @UseGuards(JwtAuthGuard)
    @Post()
    create(@Body() createExamDto: CreateExamDto, @Request() req) {
        return this.examsService.create(createExamDto, req.user.id);
    }

    @Get()
    findAll() {
        return this.examsService.findAll();
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.examsService.findOne(id);
    }

    @UseGuards(JwtAuthGuard)
    @Post(':id/sections')
    createSection(@Param('id') id: string, @Body() dto: CreateSectionDto) {
        return this.examsService.createSection(id, dto);
    }

    @UseGuards(JwtAuthGuard)
    @Post('sections/:id/questions')
    createQuestion(@Param('id') id: string, @Body() dto: CreateQuestionDto) {
        return this.examsService.createQuestion(id, dto);
    }

    @UseGuards(JwtAuthGuard)
    @Patch(':id')
    update(@Param('id') id: string, @Body() updateExamDto: CreateExamDto) {
        return this.examsService.update(id, updateExamDto);
    }

    @UseGuards(JwtAuthGuard)
    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.examsService.remove(id);
    }

    @UseGuards(JwtAuthGuard)
    @Post(':id/publish')
    publish(@Param('id') id: string) {
        return this.examsService.publish(id);
    }
}
