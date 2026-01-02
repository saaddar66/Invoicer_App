export declare class AiService {
    private ai;
    private model;
    constructor();
    generateProductSummary(productName: string, price: number, quantity: number): Promise<string>;
}
