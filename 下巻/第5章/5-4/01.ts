// 出典: Articles/下巻/第５章/5-4.md:38

import { Request, Response } from "express";

interface Product {
  id: string;
  name: string;
  price: number;
}
interface CreateProductDto {
  name: string;
  price: number;
}
type UpdateProductDto = Partial<CreateProductDto>;

const CreateProductDto = Symbol("CreateProductDto");
const UpdateProductDto = Symbol("UpdateProductDto");

async function validateDto<T>(schema: symbol, value: unknown): Promise<T> {
  if (!value || typeof value !== "object")
    throw new Error("リクエストボディが不正です");
  const candidate = value as Record<string, unknown>;
  if (
    schema === CreateProductDto &&
    (typeof candidate.name !== "string" || typeof candidate.price !== "number")
  ) {
    throw new Error("name と price は必須です");
  }
  return candidate as T;
}

class ProductService {
  private readonly products = new Map<string, Product>();
  async create(dto: CreateProductDto): Promise<Product> {
    const product = { id: crypto.randomUUID(), ...dto };
    this.products.set(product.id, product);
    return product;
  }
  async findAll(): Promise<Product[]> {
    return [...this.products.values()];
  }
  async findById(id: string): Promise<Product | undefined> {
    return this.products.get(id);
  }
  async update(id: string, dto: UpdateProductDto): Promise<Product> {
    const current = this.products.get(id);
    if (!current) throw new Error("Product not found");
    const updated = { ...current, ...dto };
    this.products.set(id, updated);
    return updated;
  }
  async remove(id: string): Promise<void> {
    this.products.delete(id);
  }
}

export class ProductsController {
  constructor(private readonly productService: ProductService) {}

  async create(req: Request, res: Response): Promise<void> {
    const dto = await validateDto<CreateProductDto>(CreateProductDto, req.body);
    const product = await this.productService.create(dto);
    res.status(201).json(product);
  }

  async findAll(req: Request, res: Response): Promise<void> {
    const products = await this.productService.findAll();
    res.json(products);
  }

  async findOne(req: Request, res: Response): Promise<void> {
    const product = await this.productService.findById(String(req.params.id));
    if (!product) {
      res.status(404).json({ message: "Product not found" });
      return;
    }
    res.json(product);
  }

  async update(req: Request, res: Response): Promise<void> {
    const dto = await validateDto<UpdateProductDto>(UpdateProductDto, req.body);
    const product = await this.productService.update(
      String(req.params.id),
      dto,
    );
    res.json(product);
  }

  async remove(req: Request, res: Response): Promise<void> {
    await this.productService.remove(String(req.params.id));
    res.status(204).send();
  }
}
