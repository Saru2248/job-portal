import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    UseGuards,
    Request,
    Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { ContactsService } from './contacts.service';
import { CreateContactDto } from './dto/create-contact.dto';
import { UpdateContactDto } from './dto/update-contact.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('contacts')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('contacts')
export class ContactsController {
    constructor(private readonly contactsService: ContactsService) { }

    @Post()
    @ApiOperation({ summary: 'Create a new contact' })
    create(@Request() req, @Body() createContactDto: CreateContactDto) {
        return this.contactsService.create(req.user.userId, createContactDto);
    }

    @Get()
    @ApiOperation({ summary: 'Get all contacts for current user' })
    @ApiQuery({ name: 'applicationId', required: false })
    findAll(@Request() req, @Query('applicationId') applicationId?: string) {
        return this.contactsService.findAll(req.user.userId, applicationId);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get a specific contact' })
    findOne(@Request() req, @Param('id') id: string) {
        return this.contactsService.findOne(req.user.userId, id);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Update a contact' })
    update(@Request() req, @Param('id') id: string, @Body() updateContactDto: UpdateContactDto) {
        return this.contactsService.update(req.user.userId, id, updateContactDto);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Delete a contact' })
    remove(@Request() req, @Param('id') id: string) {
        return this.contactsService.remove(req.user.userId, id);
    }
}
