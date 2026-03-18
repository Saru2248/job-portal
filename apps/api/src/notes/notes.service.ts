import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateNoteDto } from './dto/create-note.dto';
import { UpdateNoteDto } from './dto/update-note.dto';

@Injectable()
export class NotesService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreateNoteDto) {
    const application = await this.prisma.application.findUnique({
      where: { id: dto.applicationId },
    });

    if (!application || application.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    return this.prisma.note.create({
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

    return this.prisma.note.findMany({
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
    const note = await this.prisma.note.findUnique({
      where: { id },
      include: {
        application: true,
      },
    });

    if (!note) {
      throw new NotFoundException('Note not found');
    }

    if (note.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    return note;
  }

  async update(userId: string, id: string, dto: UpdateNoteDto) {
    await this.findOne(userId, id);

    return this.prisma.note.update({
      where: { id },
      data: dto,
      include: {
        application: true,
      },
    });
  }

  async remove(userId: string, id: string) {
    await this.findOne(userId, id);

    await this.prisma.note.delete({
      where: { id },
    });

    return { message: 'Note deleted successfully' };
  }
}
