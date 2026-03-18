const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
    console.log('Testing database connection...');
    try {
        await prisma.$connect();
        console.log('✅ Database connected successfully!');

        const userCount = await prisma.user.count();
        console.log(`Found ${userCount} users in the database.`);

    } catch (error) {
        console.error('❌ Database connection failed:', error.message);
        if (error.message.includes('Authentication failed')) {
            console.error('--> YOUR PASSWORD IS WRONG.');
        }
    } finally {
        await prisma.$disconnect();
    }
}

main();
