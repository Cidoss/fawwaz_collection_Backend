import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseEnumPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { CartService } from './cart.service.js';
import { AddCartItemDto, UpdateCartItemDto } from './dto/cart-item.dto.js';
import { ProductSize } from '../generated/prisma/enums.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { type AuthUser } from '../auth/auth.types.js';

// Semua rute wajib login; keranjang selalu milik user yang sedang login
@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get() // GET /cart
  getCart(@CurrentUser() user: AuthUser) {
    return this.cartService.getCart(user.sub);
  }

  @Post('items') // POST /cart/items { variantId, size, quantity }
  addItem(@CurrentUser() user: AuthUser, @Body() dto: AddCartItemDto) {
    return this.cartService.addItem(user.sub, dto);
  }

  @Patch('items') // PATCH /cart/items { variantId, size, quantity } (0 = hapus)
  updateItem(@CurrentUser() user: AuthUser, @Body() dto: UpdateCartItemDto) {
    return this.cartService.updateItem(user.sub, dto);
  }

  @Delete('items/:variantId/:size') // DELETE /cart/items/blus-parang-sogan/M
  removeItem(
    @CurrentUser() user: AuthUser,
    @Param('variantId') variantId: string,
    @Param('size', new ParseEnumPipe(ProductSize)) size: ProductSize,
  ) {
    return this.cartService.removeItem(user.sub, variantId, size);
  }

  @Delete() // DELETE /cart
  clear(@CurrentUser() user: AuthUser) {
    return this.cartService.clear(user.sub);
  }
}
