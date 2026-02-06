import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateExamDto } from './dto/create-exam.dto';
import { CreateSectionDto } from './dto/create-section.dto';
import { CreateQuestionDto } from './dto/create-question.dto';

@Injectable()
export class ExamsService {
    constructor(private prisma: PrismaService) { }

    async create(createExamDto: CreateExamDto, userId: string) {
        const { pdfUrl, questions, ...examData } = createExamDto;

        // Create exam
        const exam = await this.prisma.exam.create({
            data: {
                ...examData,
                createdById: userId,
            },
        });

        // If pdfUrl and questions are provided, create a section
        if (pdfUrl && questions && questions.length > 0) {
            const section = await this.prisma.section.create({
                data: {
                    examId: exam.id,
                    title: 'Reading Section',
                    order: 1,
                    pdfUrl: pdfUrl,
                },
            });

            // Create questions for this section
            for (const question of questions) {
                await this.prisma.question.create({
                    data: {
                        sectionId: section.id,
                        prompt: question.questionText || 'Fill in the blank',
                        type: question.type === 'FILL_IN_BLANK' ? 'FILL_BLANK' : 'MCQ',
                        order: question.order,
                        points: question.points,
                        config: {
                            ...question,
                            pdfCoordinates: {
                                x: question.x,
                                y: question.y,
                                width: question.width,
                                height: question.height,
                                page: question.page
                            }
                        }
                    },
                });
            }
        }

        return exam;
    }

    async findAll() {
        return this.prisma.exam.findMany({
            include: {
                createdBy: {
                    select: { name: true, email: true },
                },
            },
        });
    }

    async findOne(id: string) {
        const exam = await this.prisma.exam.findUnique({
            where: { id },
            include: {
                sections: {
                    include: {
                        questions: {
                            include: { options: true },
                            orderBy: { order: 'asc' },
                        },
                        pdfFields: true,
                    },
                    orderBy: { order: 'asc' },
                },
            },
        });
        if (!exam) throw new NotFoundException('Exam not found');
        return exam;
    }

    async createSection(examId: string, dto: CreateSectionDto) {
        return this.prisma.section.create({
            data: {
                ...dto,
                examId,
            },
        });
    }

    async createQuestion(sectionId: string, dto: CreateQuestionDto) {
        const { options, ...questionData } = dto;

        return this.prisma.question.create({
            data: {
                ...questionData,
                sectionId,
                options: options ? {
                    createMany: {
                        data: options,
                    },
                } : undefined,
            },
            include: { options: true },
        });
    }

    async publish(id: string) {
        return this.prisma.exam.update({
            where: { id },
            data: { status: 'PUBLISHED' }
        });
    }

    async update(id: string, updateExamDto: CreateExamDto) {
        const { pdfUrl, questions, ...examData } = updateExamDto;

        // Update exam basic info
        const exam = await this.prisma.exam.update({
            where: { id },
            data: examData
        });

        // If pdfUrl and questions are provided, update the section
        if (pdfUrl || questions) {
            // Find existing section
            const existingSection = await this.prisma.section.findFirst({
                where: { examId: id }
            });

            if (existingSection) {
                // Update section pdfUrl if provided
                if (pdfUrl) {
                    await this.prisma.section.update({
                        where: { id: existingSection.id },
                        data: { pdfUrl }
                    });
                }

                // Delete existing questions and recreate
                if (questions && questions.length > 0) {
                    await this.prisma.question.deleteMany({
                        where: { sectionId: existingSection.id }
                    });

                    for (const question of questions) {
                        await this.prisma.question.create({
                            data: {
                                sectionId: existingSection.id,
                                prompt: question.questionText || 'Fill in the blank',
                                type: question.type === 'FILL_IN_BLANK' ? 'FILL_BLANK' : 'MCQ',
                                order: question.order,
                                points: question.points,
                                config: {
                                    ...question,
                                    pdfCoordinates: {
                                        x: question.x,
                                        y: question.y,
                                        width: question.width,
                                        height: question.height,
                                        page: question.page
                                    }
                                }
                            },
                        });
                    }
                }
            }
        }

        return exam;
    }

    async remove(id: string) {
        const exam = await this.prisma.exam.findUnique({ where: { id } });
        if (!exam) throw new NotFoundException('Exam not found');

        // Delete all sections (and their questions via cascade) first
        await this.prisma.section.deleteMany({
            where: { examId: id }
        });

        // Now delete the exam
        return this.prisma.exam.delete({
            where: { id }
        });
    }
}
