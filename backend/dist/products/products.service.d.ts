import { Repository } from 'typeorm';
import { Product } from './entities/product.entity';
import { CreateProductInput } from './dto/create-product.input';
import { UpdateProductInput } from './dto/update-product.input';
export declare class ProductsService {
    private repo;
    constructor(repo: Repository<Product>);
    create(createProductInput: CreateProductInput): Promise<Product>;
    findAll(): Promise<Product[]>;
    findOne(id: string): Promise<Product | null>;
    update(id: string, updateProductInput: UpdateProductInput): Promise<Product | null>;
    remove(id: string): Promise<import("typeorm").DeleteResult>;
}
