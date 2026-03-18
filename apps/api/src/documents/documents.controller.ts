import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  UseGuards,
  Request,
  Query,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiConsumes, ApiBody, ApiQuery } from '@nestjs/swagger';
import { DocumentsService } from './documents.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { DocumentType } from '../common/enums';

@ApiTags('documents')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('documents')
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) { }

  @Post('upload')
  @ApiOperation({ summary: 'Upload a document' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
        applicationId: {
          type: 'string',
        },
        type: {
          type: 'string',
          enum: Object.values(DocumentType),
        },
      },
    },
  })
  @UseInterceptors(FileInterceptor('file'))
  async upload(
    @Request() req,
    @UploadedFile() file: any,
    @Query('applicationId') applicationId: string,
    @Query('type') type: DocumentType,
  ) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    return this.documentsService.upload(req.user.userId, applicationId, file, type);
  }

  @Get()
  @ApiOperation({ summary: 'Get all documents for current user' })
  @ApiQuery({ name: 'applicationId', required: false })
  findAll(@Request() req, @Query('applicationId') applicationId?: string) {
    return this.documentsService.findAll(req.user.userId, applicationId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a specific document' })
  findOne(@Request() req, @Param('id') id: string) {
    return this.documentsService.findOne(req.user.userId, id);
  }

  @Get(':id/url')
  @ApiOperation({ summary: 'Get signed URL for document download' })
  getSignedUrl(@Request() req, @Param('id') id: string) {
    return this.documentsService.getSignedUrl(req.user.userId, id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a document' })
  remove(@Request() req, @Param('id') id: string) {
    return this.documentsService.remove(req.user.userId, id);
  }
}
