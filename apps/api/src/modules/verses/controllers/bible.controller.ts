import { Controller, Get, Header, Param, ParseEnumPipe } from '@nestjs/common';
import { ApiDefaultResponse, ApiParam, ApiTags } from '@nestjs/swagger';
import { Translation } from '@app/contracts';
import { ErrorResponseDto } from '@app/core';
import { ApiEndpoint } from '../../../common/decorators/api-endpoint.decorator.js';
import { PassageDto } from '../dto/passage.dto.js';
import { VersesService } from '../services/verses.service.js';

@ApiTags('bible')
@ApiDefaultResponse({ description: 'Error', type: ErrorResponseDto })
@Controller('bible')
export class BibleController {
    constructor(private readonly versesService: VersesService) {}

    @Get(':translation/:ref')
    @Header('Cache-Control', 'private, max-age=86400')
    @ApiParam({ name: 'translation', enum: Object.values(Translation), enumName: 'Translation' })
    @ApiParam({ name: 'ref', example: 'JHN.15.5' })
    @ApiEndpoint({ response: PassageDto, description: 'Verse text from the public-domain KJV or WEB' })
    passage(@Param('translation', new ParseEnumPipe(Translation)) translation: Translation, @Param('ref') ref: string): Promise<PassageDto> {
        return this.versesService.passage(translation, ref);
    }
}
