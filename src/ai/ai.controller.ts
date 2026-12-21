import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import type { AuthUser } from '../auth/auth.types.js';
import { AiService } from './ai.service.js';
import {
  ApproveRecommendationDto,
  CreateRecommendationDto,
  ProductFinderDto,
} from './dto/ai.dto.js';

const ONE_HOUR = 60 * 60 * 1000;
const finderLimit = () => Number(process.env.AI_FINDER_RATE_LIMIT || 10);

// semua wajib login (gak ada @Public)
@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  // GET /ai/recommendations/today
  @Get('recommendations/today')
  @Roles('OWNER', 'ADMIN')
  findToday() {
    return this.aiService.findToday();
  }

  // POST /ai/recommendations { brief }
  @Post('recommendations')
  @Roles('OWNER', 'ADMIN')
  create(@Body() dto: CreateRecommendationDto, @CurrentUser() user: AuthUser) {
    return this.aiService.createRecommendation(dto, user);
  }

  // POST /ai/recommendations/:id/approve { productIds }
  @Post('recommendations/:id/approve')
  @Roles('OWNER', 'ADMIN')
  @HttpCode(HttpStatus.OK)
  approve(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ApproveRecommendationDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.aiService.approve(id, dto, user);
  }

  // POST /ai/recommendations/:id/reject
  @Post('recommendations/:id/reject')
  @Roles('OWNER', 'ADMIN')
  @HttpCode(HttpStatus.OK)
  reject(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.aiService.reject(id, user);
  }

  // POST /ai/product-finder { message } (semua akun yang login, maks 10x per jam)
  @Post('product-finder')
  @Throttle({ default: { limit: finderLimit, ttl: ONE_HOUR } })
  @HttpCode(HttpStatus.OK)
  findProducts(@Body() dto: ProductFinderDto) {
    return this.aiService.findProducts(dto);
  }
}
