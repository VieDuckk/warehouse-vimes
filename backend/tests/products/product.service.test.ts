import { ProductService } from "../../src/modules/products/product.service";
import { ProductRepository } from "../../src/modules/products/product.repository";

describe("ProductService", () => {
  it("should return products", async () => {
    const repository = {
      findAll: jest.fn().mockResolvedValue([
        {
          id: 1,
          code: "LAP001",
          name: "Laptop Dell",
          unit: "Cái",
        },
      ]),
    } as unknown as ProductRepository;

    const service = new ProductService(repository);

    const result = await service.findAll();

    expect(result).toHaveLength(1);

    expect(result[0].code).toBe("LAP001");

    expect(repository.findAll).toHaveBeenCalledTimes(1);
  });
  it("should reject duplicate product code", async () => {
    const repository = {
      findByCode: jest.fn().mockResolvedValue({
        id: 1,
        code: "LAP001",
        name: "Laptop Dell",
        unit: "Cái",
      }),

      create: jest.fn(),
    } as unknown as ProductRepository;

    const service = new ProductService(repository);

    await expect(
      service.create({
        code: "LAP001",
        name: "Another Laptop",
        unit: "Cái",
      }),
    ).rejects.toThrow("Product code already exists");

    expect(repository.create).not.toHaveBeenCalled();
  });
});
