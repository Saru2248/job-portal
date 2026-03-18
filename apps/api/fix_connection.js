const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

// YOUR PASSWORD HERE
const PASSWORD = 'Saru@#1724';

// Encode it
const encodedPassword = encodeURIComponent(PASSWORD);
const connectionString = `postgresql://postgres:${encodedPassword}@localhost:5432/jobtracker`;

console.log('Testing connection with encoded password:', connectionString.replace(encodedPassword, '********'));

const prisma = new PrismaClient({
    datasources: {
        db: {
            url: connectionString,
        },
    },
});

async function main() {
    try {
        await prisma.$connect();
        console.log('✅ SUCCESS! Password is correct.');

        // Update .env file
        const envPath = path.join(__dirname, '.env');
        let envContent = fs.readFileSync(envPath, 'utf8');

        // Replace DATABASE_URL line
        const metadata = 'DATABASE_URL=';
        const lines = envContent.split('\n');
        const newLines = lines.map(line => {
            if (line.startsWith('DATABASE_URL=')) {
                return `DATABASE_URL="${connectionString}"`;
            }
            return line;
        });

        fs.writeFileSync(envPath, newLines.join('\n'));
        console.log('✅ Updated .env file with correct connection string.');

    } catch (error) {
        console.error('❌ Failed to connect:', error.message);
        console.error('Please verify your password is exactly:', PASSWORD);
    } finally {
        await prisma.$disconnect();
    }
}

main();
