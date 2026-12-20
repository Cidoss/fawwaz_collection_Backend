var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { BadRequestException, Body, Controller, Delete, ForbiddenException, Get, Param, ParseEnumPipe, ParseIntPipe, Patch, Post, Query, } from '@nestjs/common';
import { ProductsService } from './products.service.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { AllocateStockDto } from './dto/allocate-stock.dto.js';
import { PRODUCT_STATUSES, } from './entities/product.entity.js';
import { Public } from '../auth/decorators/public.decorator.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
const PRODUCT_STATUS_ENUM = Object.fromEntries(PRODUCT_STATUSES.map((s) => [s, s]));
let ProductsController = class ProductsController {
    productsService;
    constructor(productsService) {
        this.productsService = productsService;
    }
    assertCostPriceAccess(user, costPrice) {
        if (costPrice !== undefined && user.role !== 'OWNER') {
            throw new ForbiddenException('Hanya Owner yang dapat mengatur harga modal.');
        }
    }
    async create(createProductDto, user) {
        this.assertCostPriceAccess(user, createProductDto.costPrice);
        const product = await this.productsService.create(createProductDto);
        return this.productsService.toView(product, user.role);
    }
    findAll(status, user) {
        return this.productsService.findVisible(user?.role, status);
    }
    getStats() {
        return this.productsService.getStats();
    }
    findOne(id, user) {
        return this.productsService.findOneVisible(id, user?.role);
    }
    findRelated(id, limit) {
        const size = limit ?? 4;
        if (size < 1 || size > 12) {
            throw new BadRequestException('limit harus antara 1 dan 12.');
        }
        return this.productsService.findRelated(id, size);
    }
    async update(id, updateProductDto, user) {
        this.assertCostPriceAccess(user, updateProductDto.costPrice);
        const product = await this.productsService.update(id, updateProductDto);
        return this.productsService.toView(product, user.role);
    }
    async allocateStock(id, allocateStockDto, user) {
        const product = await this.productsService.allocateStock(id, allocateStockDto, user.name);
        return this.productsService.toView(product, user.role);
    }
    remove(id) {
        return this.productsService.remove(id);
    }
};
__decorate([
    Post(),
    Roles('OWNER', 'ADMIN'),
    __param(0, Body()),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateProductDto, Object]),
    __metadata("design:returntype", Promise)
], ProductsController.prototype, "create", null);
__decorate([
    Public(),
    Get(),
    __param(0, Query('status', new ParseEnumPipe(PRODUCT_STATUS_ENUM, { optional: true }))),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "findAll", null);
__decorate([
    Get('stats'),
    Roles('OWNER', 'ADMIN'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "getStats", null);
__decorate([
    Public(),
    Get(':id'),
    __param(0, Param('id')),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "findOne", null);
__decorate([
    Public(),
    Get(':id/related'),
    __param(0, Param('id')),
    __param(1, Query('limit', new ParseIntPipe({ optional: true }))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "findRelated", null);
__decorate([
    Patch(':id'),
    Roles('OWNER', 'ADMIN'),
    __param(0, Param('id')),
    __param(1, Body()),
    __param(2, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, UpdateProductDto, Object]),
    __metadata("design:returntype", Promise)
], ProductsController.prototype, "update", null);
__decorate([
    Patch(':id/allocate'),
    Roles('OWNER', 'ADMIN'),
    __param(0, Param('id')),
    __param(1, Body()),
    __param(2, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, AllocateStockDto, Object]),
    __metadata("design:returntype", Promise)
], ProductsController.prototype, "allocateStock", null);
__decorate([
    Delete(':id'),
    Roles('OWNER'),
    __param(0, Param('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "remove", null);
ProductsController = __decorate([
    Controller('products'),
    __metadata("design:paramtypes", [ProductsService])
], ProductsController);
export { ProductsController };
//# sourceMappingURL=products.controller.js.map