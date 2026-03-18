import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateContactDto } from './dto/create-contact.dto';
import { UpdateContactDto } from './dto/update-contact.dto';

@Injectable()
export class ContactsService {
    constructor(private prisma: PrismaService) { }

    async create(userId: string, dto: CreateContactDto) {
        const application = await this.prisma.application.findUnique({
            where: { id: dto.applicationId },
        });

        if (!application || application.userId !== userId) {
            throw new ForbiddenException('Access denied');
        }

        return this.prisma.contact.create({
            data: {
                userId,
                ...dto,
            },
        });
    }

    async findAll(userId: string, applicationId?: string) {
        const where: any = { userId };

        if (applicationId) {
            where.applicationId = applicationId;
        }

        return this.prisma.contact.findMany({
            where,
            include: {
                application: {
                    select: {
                        id: true,
                        companyName: true,
                        position: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }

    async findOne(userId: string, id: string) {
        const contact = await this.prisma.contact.findUnique({
            where: { id },
            include: {
                application: true,
            },
        });

        if (!contact) {
            throw new NotFoundException('Contact not found');
        }

        if (contact.userId !== userId) {
            throw new ForbiddenException('Access denied');
        }

        return contact;
    }

    async update(userId: string, id: string, dto: UpdateContactDto) {
        await this.findOne(userId, id);

        return this.prisma.contact.update({
            where: { id },
            data: dto,
            include: {
                application: true,
            },
        });
    }

    async remove(userId: string, id: string) {
        await this.findOne(userId, id);

        await this.prisma.contact.delete({
            where: { id },
        });

        return { message: 'Contact deleted successfully' };
    }
}
