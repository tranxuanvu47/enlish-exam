import { Controller, Post, Body, Param, UseGuards, Request, Get } from '@nestjs/common';
import { SubmissionsService } from './submissions.service';
import { GradingService } from './grading.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('submissions')
export class SubmissionsController {
    constructor(
        private submissionsService: SubmissionsService,
        private gradingService: GradingService
    ) { }

    @UseGuards(JwtAuthGuard)
    @Post('start/:examId')
    async start(@Param('examId') examId: string, @Request() req) {
        return this.submissionsService.startSubmission(examId, req.user.id);
    }

    @UseGuards(JwtAuthGuard)
    @Post(':id/submit')
    async submit(@Param('id') id: string) {
        // 1. Finalize submission state
        await this.submissionsService.finishExam(id);
        // 2. Run auto-grading
        return this.gradingService.gradeSubmission(id);
    }

    @UseGuards(JwtAuthGuard)
    @Post(':id/answer')
    async answer(@Param('id') submissionId: string, @Body() body: { questionId?: string, pdfFieldId?: string, value: any }) {
        return this.submissionsService.submitAnswer(submissionId, body.questionId, body.pdfFieldId, body.value);
    }
}
