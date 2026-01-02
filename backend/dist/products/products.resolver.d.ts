import { ProductsService } from './products.service';
import { Product } from './entities/product.entity';
import { CreateProductInput } from './dto/create-product.input';
import { UpdateProductInput } from './dto/update-product.input';
import { AiService } from './ai.service';
export declare class ProductsResolver {
    private readonly productsService;
    private readonly aiService;
    constructor(productsService: ProductsService, aiService: AiService);
    createProduct(createProductInput: CreateProductInput): Promise<Product>;
    findAll(): Promise<Product[]>;
    findOne(id: string): Promise<Product | null>;
    generateProductAISummary(id: string): Promise<string>;
    updateProduct(id: string, updateProductInput: UpdateProductInput): Promise<Product | null>;
    removeProduct(id: string): Promise<boolean>;
}
