import { ProductsService } from './products.service';
import { CreateProductInput } from './dto/create-product.input';
import { UpdateProductInput } from './dto/update-product.input';
export declare class ProductsController {
    private readonly productsService;
    constructor(productsService: ProductsService);
    create(createProductInput: CreateProductInput): Promise<import("./entities/product.entity").Product>;
    findAll(): Promise<import("./entities/product.entity").Product[]>;
    findOne(id: string): Promise<import("./entities/product.entity").Product | null>;
    update(id: string, updateProductInput: UpdateProductInput): Promise<import("./entities/product.entity").Product | null>;
    remove(id: string): Promise<import("typeorm").DeleteResult>;
}
