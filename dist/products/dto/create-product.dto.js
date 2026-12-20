var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { IsBoolean, IsIn, IsInt, IsOptional, Max, IsString, Matches, Min, MinLength, } from 'class-validator';
import { Transform } from 'class-transformer';
import { PRODUCT_GROUPS, PRODUCT_STATUSES, } from '../entities/product.entity.js';
const trimString = ({ value }) => typeof value === 'string' ? value.trim() : value;
export class CreateProductDto {
    name;
    group;
    motifSubtitle;
    price;
    costPrice;
    stock;
    lowStockThreshold;
    isRecommended;
    status;
    image;
    modelImage;
    shortTitle;
    groupSubtitle;
    materialMeta;
    description;
}
__decorate([
    Transform(trimString),
    IsString(),
    MinLength(3, { message: 'Nama produk minimal 3 karakter.' }),
    __metadata("design:type", String)
], CreateProductDto.prototype, "name", void 0);
__decorate([
    IsString(),
    IsIn(PRODUCT_GROUPS, { message: 'Grup produk tidak valid.' }),
    __metadata("design:type", String)
], CreateProductDto.prototype, "group", void 0);
__decorate([
    Transform(trimString),
    IsString(),
    MinLength(2, { message: 'Subjudul motif/warna minimal 2 karakter.' }),
    __metadata("design:type", String)
], CreateProductDto.prototype, "motifSubtitle", void 0);
__decorate([
    IsInt({ message: 'Harga harus berupa bilangan bulat.' }),
    Min(50000, { message: 'Harga minimal Rp 50.000.' }),
    Max(100000000, { message: 'Harga maksimal Rp 100.000.000.' }),
    __metadata("design:type", Number)
], CreateProductDto.prototype, "price", void 0);
__decorate([
    IsOptional(),
    IsInt({ message: 'Harga modal harus berupa bilangan bulat.' }),
    Min(0, { message: 'Harga modal tidak boleh negatif.' }),
    __metadata("design:type", Object)
], CreateProductDto.prototype, "costPrice", void 0);
__decorate([
    IsOptional(),
    IsInt({ message: 'Stok harus berupa bilangan bulat.' }),
    Min(0, { message: 'Stok tidak boleh negatif.' }),
    Max(100000, { message: 'Stok maksimal 100.000.' }),
    __metadata("design:type", Number)
], CreateProductDto.prototype, "stock", void 0);
__decorate([
    IsOptional(),
    IsInt({ message: 'Batas stok menipis harus berupa bilangan bulat.' }),
    Min(0, { message: 'Batas stok menipis tidak boleh negatif.' }),
    __metadata("design:type", Number)
], CreateProductDto.prototype, "lowStockThreshold", void 0);
__decorate([
    IsOptional(),
    IsBoolean({ message: 'isRecommended harus berupa boolean.' }),
    __metadata("design:type", Boolean)
], CreateProductDto.prototype, "isRecommended", void 0);
__decorate([
    IsOptional(),
    IsIn(PRODUCT_STATUSES, { message: 'Status produk tidak valid.' }),
    __metadata("design:type", String)
], CreateProductDto.prototype, "status", void 0);
__decorate([
    Transform(trimString),
    IsString(),
    Matches(/^\/images\/(?!.*\.\.)[a-zA-Z0-9/_\-.]+$/, {
        message: 'Path image harus dimulai dengan /images/ tanpa "..".',
    }),
    __metadata("design:type", String)
], CreateProductDto.prototype, "image", void 0);
__decorate([
    IsOptional(),
    Transform(trimString),
    IsString(),
    Matches(/^\/images\/(?!.*\.\.)[a-zA-Z0-9/_\-.]+$/, {
        message: 'Path modelImage harus dimulai dengan /images/ tanpa "..".',
    }),
    __metadata("design:type", String)
], CreateProductDto.prototype, "modelImage", void 0);
__decorate([
    IsOptional(),
    Transform(trimString),
    IsString(),
    __metadata("design:type", String)
], CreateProductDto.prototype, "shortTitle", void 0);
__decorate([
    IsOptional(),
    Transform(trimString),
    IsString(),
    __metadata("design:type", String)
], CreateProductDto.prototype, "groupSubtitle", void 0);
__decorate([
    IsOptional(),
    Transform(trimString),
    IsString(),
    __metadata("design:type", String)
], CreateProductDto.prototype, "materialMeta", void 0);
__decorate([
    IsOptional(),
    Transform(trimString),
    IsString(),
    __metadata("design:type", String)
], CreateProductDto.prototype, "description", void 0);
//# sourceMappingURL=create-product.dto.js.map