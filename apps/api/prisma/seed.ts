import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
    console.log('Seeding database...');

    const hashedPassword = await bcrypt.hash('Password123!', 10);

    const user = await prisma.user.upsert({
        where: { email: 'demo@example.com' },
        update: {},
        create: {
            email: 'demo@example.com',
            password: hashedPassword,
            name: 'Demo User',
        },
    });

    console.log('Created user:', user.email);

    const app1 = await prisma.application.create({
        data: {
            userId: user.id,
            companyName: 'Google',
            position: 'Software Engineer',
            jobDescription: 'Build scalable systems using Go, Java, and distributed technologies.',
            location: 'Mountain View, CA',
            salary: '$150,000 - $200,000',
            stage: 'APPLIED',
            appliedDate: new Date('2024-01-15'),
            url: 'https://careers.google.com/jobs/123',
        },
    });

    const app2 = await prisma.application.create({
        data: {
            userId: user.id,
            companyName: 'Microsoft',
            position: 'Senior Full Stack Developer',
            jobDescription: 'Work on Azure cloud services using TypeScript, React, and .NET.',
            location: 'Redmond, WA',
            salary: '$140,000 - $180,000',
            stage: 'SCREEN',
            appliedDate: new Date('2024-01-20'),
            url: 'https://careers.microsoft.com/jobs/456',
        },
    });

    const app3 = await prisma.application.create({
        data: {
            userId: user.id,
            companyName: 'Amazon',
            position: 'Backend Engineer',
            jobDescription: 'Design and implement RESTful APIs using Node.js and AWS services.',
            location: 'Seattle, WA',
            salary: '$130,000 - $170,000',
            stage: 'SAVED',
            url: 'https://amazon.jobs/en/jobs/789',
        },
    });

    console.log('Created applications:', app1.id, app2.id, app3.id);

    await prisma.task.createMany({
        data: [
            {
                userId: user.id,
                applicationId: app1.id,
                title: 'Prepare for technical interview',
                description: 'Review data structures and algorithms',
                dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
                status: 'PENDING',
            },
            {
                userId: user.id,
                applicationId: app2.id,
                title: 'Follow up with recruiter',
                description: 'Send thank you email after screening call',
                dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
                status: 'PENDING',
            },
        ],
    });

    await prisma.contact.createMany({
        data: [
            {
                userId: user.id,
                applicationId: app1.id,
                name: 'Jane Smith',
                role: 'Technical Recruiter',
                email: 'jane.smith@google.com',
                phone: '+1-650-555-0100',
            },
            {
                userId: user.id,
                applicationId: app2.id,
                name: 'John Doe',
                role: 'Hiring Manager',
                email: 'john.doe@microsoft.com',
            },
        ],
    });

    await prisma.note.createMany({
        data: [
            {
                userId: user.id,
                applicationId: app1.id,
                content: 'Great company culture. Focus on scalability and system design.',
            },
            {
                userId: user.id,
                applicationId: app2.id,
                content: 'Screening call went well. They emphasized cloud experience.',
            },
        ],
    });

    console.log('Seed completed successfully!');
}

main()
    .catch((e) => {
        console.error('Error seeding database:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
