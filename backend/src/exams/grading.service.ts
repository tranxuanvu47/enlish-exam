import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class GradingService {
    constructor(private prisma: PrismaService) { }

    async gradeSubmission(submissionId: string) {
        const submission = await this.prisma.submission.findUnique({
            where: { id: submissionId },
            include: {
                answers: true,
                exam: {
                    include: {
                        sections: {
                            include: {
                                questions: { include: { options: true } },
                                pdfFields: true
                            }
                        }
                    }
                }
            }
        });

        if (!submission) throw new Error('Submission not found');

        let totalScore = 0;

        // Map questions for O(1) lookup
        const questionMap = new Map();
        const pdfFieldMap = new Map();

        submission.exam.sections.forEach(section => {
            section.questions.forEach(q => questionMap.set(q.id, q));
            section.pdfFields.forEach(f => pdfFieldMap.set(f.id, f));
        });

        const gradedAnswers: any[] = [];

        for (const answer of submission.answers) {
            let score = 0;
            let isCorrect = false;

            if (answer.questionId) {
                const question = questionMap.get(answer.questionId);
                if (question) {
                    const result = this.gradeQuestion(question, answer.answerValue);
                    score = result.score;
                    isCorrect = result.isCorrect;
                }
            } else if (answer.pdfFieldId) {
                const field = pdfFieldMap.get(answer.pdfFieldId);
                if (field) {
                    const result = this.gradePdfField(field, answer.answerValue);
                    score = result.score;
                    isCorrect = result.isCorrect;
                }
            }

            totalScore += score;
            gradedAnswers.push(
                this.prisma.submissionAnswer.update({
                    where: { id: answer.id },
                    data: { score, isCorrect }
                })
            );
        }

        await this.prisma.$transaction(gradedAnswers);

        await this.prisma.submission.update({
            where: { id: submissionId },
            data: {
                totalScore,
                status: 'GRADED',
                submittedAt: new Date()
            }
        });

        return { totalScore };
    }

    private gradeQuestion(question: any, studentAnswer: any): { score: number, isCorrect: boolean } {
        let score = 0;
        let isCorrect = false;

        switch (question.type) {
            case 'MCQ': // Single Choice
                const correctOption = question.options.find(o => o.isCorrect);
                // studentAnswer might be value or ID depending on frontend impl
                if (correctOption && studentAnswer === correctOption.value) {
                    score = question.points;
                    isCorrect = true;
                }
                break;

            case 'FILL_BLANK':
                // Config: { acceptedAnswers: ["cat", "kitty"], ignoreCase: true }
                const config = question.config || {};
                const accepted = config.acceptedAnswers || [];
                const normalize = (s) => config.ignoreCase ? s.toLowerCase().trim() : s.trim();

                if (accepted.some(a => normalize(a) === normalize(studentAnswer))) {
                    score = question.points;
                    isCorrect = true;
                }
                break;

            // Handle other types...
        }

        return { score, isCorrect };
    }

    private gradePdfField(field: any, studentAnswer: any): { score: number, isCorrect: boolean } {
        // Simple string match for now
        const correct = field.answerKey;
        let isCorrect = false;
        let score = 0;

        if (studentAnswer && correct &&
            studentAnswer.toString().toLowerCase().trim() === correct.toLowerCase().trim()) {
            score = field.points || 1;
            isCorrect = true;
        }
        return { score, isCorrect };
    }
}
