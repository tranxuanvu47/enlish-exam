import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    console.log('Seeding database...');

    // 1. Create Users
    const passwordHash = bcrypt.hashSync('password123', 10);
    const adminPasswordHash = bcrypt.hashSync('admin@123', 10);

    const admin = await prisma.user.upsert({
        where: { email: 'admin' }, // Using 'admin' as email based on user request "username: admin" but schema says email. I will assume email='admin' is valid string or I should use 'admin@example.com'.
        // User said "username: admin". Schema has "email" field.
        // I'll try to put 'admin' in email field.
        update: {
            passwordHash: adminPasswordHash,
        },
        create: {
            email: 'admin',
            name: 'Admin User',
            passwordHash: adminPasswordHash,
            role: 'TEACHER', // Role enum is TEACHER or STUDENT. Using TEACHER for admin-like privileges.
        },
    });

    const teacher = await prisma.user.upsert({
        where: { email: 'teacher@test.com' },
        update: {},
        create: {
            email: 'teacher@test.com',
            name: 'Teacher User',
            passwordHash,
            role: 'TEACHER', // Ensure this matches your Enum
        },
    });

    const student = await prisma.user.upsert({
        where: { email: 'student@test.com' },
        update: {},
        create: {
            email: 'student@test.com',
            name: 'Student User',
            passwordHash,
            role: 'STUDENT',
        },
    });

    console.log({ teacher, student });

    // 2. Create Sample Exam
    const exam = await prisma.exam.create({
        data: {
            title: 'English Proficiency Test (Sample)',
            type: 'READING',
            status: 'PUBLISHED',
            createdById: teacher.id,
            sections: {
                create: [
                    {
                        title: 'Reading Comprehension',
                        order: 1,
                        passageHtml: '<p>Read the following passage and answer the questions...</p><p>London is the capital of England...</p>',
                        questions: {
                            create: [
                                {
                                    type: 'MCQ',
                                    prompt: 'What is the capital of England?',
                                    points: 5,
                                    order: 1,
                                    options: {
                                        create: [
                                            { label: 'Paris', value: 'paris', isCorrect: false, order: 1 },
                                            { label: 'London', value: 'london', isCorrect: true, order: 2 },
                                            { label: 'Berlin', value: 'berlin', isCorrect: false, order: 3 },
                                        ]
                                    }
                                },
                                {
                                    type: 'MCQ',
                                    prompt: 'Berlin is the capital of which country?',
                                    points: 5,
                                    order: 2,
                                    options: {
                                        create: [
                                            { label: 'France', value: 'france', isCorrect: false, order: 1 },
                                            { label: 'Germany', value: 'germany', isCorrect: true, order: 2 },
                                            { label: 'Spain', value: 'spain', isCorrect: false, order: 3 },
                                        ]
                                    }
                                }
                            ]
                        }
                    }
                ]
            }
        }
    });

    console.log('Created Exam:', exam.id);
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
