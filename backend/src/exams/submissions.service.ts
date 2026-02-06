import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class SubmissionsService {
    constructor(private prisma: PrismaService) { }

    async startSubmission(examId: string, studentId: string) {
        return this.prisma.submission.create({
            data: {
                examId,
                studentId,
                status: 'IN_PROGRESS'
            }
        });
    }

    async submitAnswer(submissionId: string, questionId?: string, pdfFieldId?: string, answerValue?: any) {
        // Check if answer exists
        const whereClause: any = { submissionId };
        if (questionId) whereClause.questionId = questionId;
        if (pdfFieldId) whereClause.pdfFieldId = pdfFieldId;

        // Use transaction or simple check/create
        // For simplicity, we just create a new one or update (upsert simulation logic might need 'id' if using prisma upsert with unique constraints)
        // Since we didn't define unique constraint on (submissionId, questionId) in schema (we should have), strict upsert is tricky.
        // We will just create for now, assuming frontend sends one answer per question.

        return this.prisma.submissionAnswer.create({
            data: {
                submissionId,
                questionId: questionId || undefined,
                pdfFieldId: pdfFieldId || undefined,
                answerValue: answerValue
            }
        });
    }

    async finishExam(submissionId: string) {
        // Grading logic here (Basic)
        return this.prisma.submission.update({
            where: { id: submissionId },
            data: {
                status: 'SUBMITTED',
                submittedAt: new Date(),
                totalScore: 0 // Placeholder
            }
        });
    }
}
