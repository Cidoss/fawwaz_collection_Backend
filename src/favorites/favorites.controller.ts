import { Controller, Delete, Get, Param, Put } from '@nestjs/common';
import { FavoritesService } from './favorites.service.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { type AuthUser } from '../auth/auth.types.js';

// Semua rute wajib login
@Controller('favorites')
export class FavoritesController {
  constructor(private readonly favoritesService: FavoritesService) {}

  @Get() // GET /favorites
  get(@CurrentUser() user: AuthUser) {
    return this.favoritesService.get(user.sub);
  }

  @Put(':variantId') // PUT /favorites/blus-parang-sogan
  add(@CurrentUser() user: AuthUser, @Param('variantId') variantId: string) {
    return this.favoritesService.add(user.sub, variantId);
  }

  @Delete(':variantId') // DELETE /favorites/blus-parang-sogan
  remove(@CurrentUser() user: AuthUser, @Param('variantId') variantId: string) {
    return this.favoritesService.remove(user.sub, variantId);
  }
}
