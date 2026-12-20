import { Controller, Get } from '@nestjs/common';
import { StoreService } from './store.service.js';

@Controller('store')
export class StoreController {
  constructor(private readonly storeService: StoreService) {}

  @Get('info')
  getInfo() {
    return this.storeService.getInfo();
  }

  @Get('categories')
  getCategories() {
    return this.storeService.getCategories();
  }

  @Get('config')
  getConfig() {
    return this.storeService.getConfig();
  }
}