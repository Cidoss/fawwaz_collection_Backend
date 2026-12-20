var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { BadRequestException, ConflictException, Injectable, NotFoundException, } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { PRODUCT_SIZES, } from './entities/product.entity.js';
import { INITIAL_PRODUCTS_SEED } from './products.seed.js';
let ProductsService = class ProductsService {
    products = INITIAL_PRODUCTS_SEED.map((item) => ({
        ...item,
        skuStock: { ...item.skuStock },
    }));
    normalizeKey(group, name) {
        return `${group.trim().toLowerCase()}::${name.trim().toLowerCase()}`;
    }
    sumSkuStock(skuStock) {
        return PRODUCT_SIZES.reduce((total, size) => total + (skuStock[size] ?? 0), 0);
    }
    create(createProductDto) {
        const newKey = this.normalizeKey(createProductDto.group, createProductDto.name);
        const isDuplicate = this.products.some((p) => this.normalizeKey(p.group, p.name) === newKey);
        if (isDuplicate) {
            throw new ConflictException(`Produk "${createProductDto.name}" pada grup "${createProductDto.group}" sudah ada.`);
        }
        const now = new Date().toISOString();
        const product = {
            id: randomUUID(),
            name: createProductDto.name.trim(),
            group: createProductDto.group,
            motifSubtitle: createProductDto.motifSubtitle.trim(),
            price: createProductDto.price,
            stock: createProductDto.stock,
            isRecommended: createProductDto.isRecommended ?? false,
            status: createProductDto.status ?? 'PUBLISHED',
            image: createProductDto.image.trim(),
            modelImage: createProductDto.modelImage?.trim() || createProductDto.image.trim(),
            shortTitle: createProductDto.shortTitle?.trim() || createProductDto.group,
            groupSubtitle: createProductDto.groupSubtitle?.trim() || '',
            materialMeta: createProductDto.materialMeta?.trim() || '',
            description: createProductDto.description?.trim() || '',
            skuStock: { S: 0, M: 0, L: 0, XL: 0, XXL: 0 },
            unallocated: createProductDto.stock,
            lowStockThreshold: 3,
            createdAt: now,
            updatedAt: now,
        };
        this.products.push(product);
        return product;
    }
    findAll(status) {
        if (status) {
            return this.products.filter((p) => p.status === status);
        }
        return [...this.products];
    }
    findOne(id) {
        const product = this.products.find((p) => p.id === id);
        if (!product) {
            throw new NotFoundException(`Produk tidak ditemukan.`);
        }
        return product;
    }
    update(id, updateProductDto) {
        if (Object.keys(updateProductDto).length === 0) {
            throw new BadRequestException('Minimal satu field harus dikirim untuk memperbarui produk.');
        }
        const index = this.products.findIndex((p) => p.id === id);
        if (index === -1) {
            throw new NotFoundException(`Produk tidak ditemukan.`);
        }
        const current = this.products[index];
        const nextGroup = updateProductDto.group ?? current.group;
        const nextName = updateProductDto.name !== undefined ? updateProductDto.name.trim() : current.name;
        const candidateKey = this.normalizeKey(nextGroup, nextName);
        const isDuplicate = this.products.some((p) => p.id !== id && this.normalizeKey(p.group, p.name) === candidateKey);
        if (isDuplicate) {
            throw new ConflictException(`Produk "${nextName}" pada grup "${nextGroup}" sudah digunakan produk lain.`);
        }
        const allocatedTotal = this.sumSkuStock(current.skuStock);
        const nextStock = updateProductDto.stock ?? current.stock;
        if (nextStock < allocatedTotal) {
            throw new ConflictException(`Stok total (${nextStock}) tidak boleh lebih kecil dari stok ukuran yang sudah teralokasi (${allocatedTotal}).`);
        }
        const updated = {
            ...current,
            name: nextName,
            group: nextGroup,
            motifSubtitle: updateProductDto.motifSubtitle !== undefined
                ? updateProductDto.motifSubtitle.trim()
                : current.motifSubtitle,
            price: updateProductDto.price ?? current.price,
            stock: nextStock,
            unallocated: nextStock - allocatedTotal,
            isRecommended: updateProductDto.isRecommended ?? current.isRecommended,
            status: updateProductDto.status ?? current.status,
            image: updateProductDto.image !== undefined ? updateProductDto.image.trim() : current.image,
            modelImage: updateProductDto.modelImage !== undefined
                ? updateProductDto.modelImage.trim()
                : current.modelImage,
            shortTitle: updateProductDto.shortTitle !== undefined
                ? updateProductDto.shortTitle.trim()
                : current.shortTitle,
            groupSubtitle: updateProductDto.groupSubtitle !== undefined
                ? updateProductDto.groupSubtitle.trim()
                : current.groupSubtitle,
            materialMeta: updateProductDto.materialMeta !== undefined
                ? updateProductDto.materialMeta.trim()
                : current.materialMeta,
            description: updateProductDto.description !== undefined
                ? updateProductDto.description.trim()
                : current.description,
            updatedAt: new Date().toISOString(),
        };
        this.products[index] = updated;
        return updated;
    }
    remove(id) {
        const index = this.products.findIndex((p) => p.id === id);
        if (index === -1) {
            throw new NotFoundException(`Produk tidak ditemukan.`);
        }
        const [removed] = this.products.splice(index, 1);
        return { id: removed.id };
    }
    allocateStock(id, dto) {
        const index = this.products.findIndex((p) => p.id === id);
        if (index === -1) {
            throw new NotFoundException(`Produk tidak ditemukan.`);
        }
        const allocations = dto.allocations ?? {};
        const totalRequested = PRODUCT_SIZES.reduce((sum, size) => sum + (allocations[size] ?? 0), 0);
        if (totalRequested <= 0) {
            throw new BadRequestException('Minimal satu ukuran harus memiliki jumlah alokasi lebih dari 0.');
        }
        const current = this.products[index];
        if (totalRequested > current.unallocated) {
            throw new ConflictException(`Total alokasi (${totalRequested}) melebihi sisa stok yang belum teralokasi (${current.unallocated}).`);
        }
        const nextSkuStock = { ...current.skuStock };
        for (const size of PRODUCT_SIZES) {
            const addQty = allocations[size] ?? 0;
            if (addQty > 0) {
                nextSkuStock[size] += addQty;
            }
        }
        const updated = {
            ...current,
            skuStock: nextSkuStock,
            unallocated: current.unallocated - totalRequested,
            updatedAt: new Date().toISOString(),
        };
        this.products[index] = updated;
        return updated;
    }
};
ProductsService = __decorate([
    Injectable()
], ProductsService);
export { ProductsService };
//# sourceMappingURL=products.service.js.map