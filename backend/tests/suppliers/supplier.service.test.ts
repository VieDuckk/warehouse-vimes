import { SupplierService } from "../../src/modules/suppliers/supplier.service";
import { SupplierRepository } from "../../src/modules/suppliers/supplier.repository";

describe("SupplierService", () => {
  let repository: jest.Mocked<SupplierRepository>;
  let service: SupplierService;

  beforeEach(() => {
    repository = {
      findById: jest.fn(),
      findAll: jest.fn(),
      create: jest.fn(),
    } as any;

    service = new SupplierService(repository);
  });

  it("should return all suppliers", async () => {
    const list = [
      { id: 1, name: "Công ty ABC", phone: "0901234567", created_at: new Date() },
    ];
    repository.findAll.mockResolvedValue(list as any);

    const result = await service.findAll();
    expect(result).toEqual(list);
    expect(repository.findAll).toHaveBeenCalledTimes(1);
  });

  it("should create supplier successfully", async () => {
    repository.create.mockResolvedValue({
      id: 2,
      name: "Công ty XYZ",
      phone: "0907654321",
      created_at: new Date(),
    } as any);

    const result = await service.create({
      name: "Công ty XYZ",
      phone: "0907654321",
    });

    expect(result.id).toBe(2);
    expect(repository.create).toHaveBeenCalledTimes(1);
  });

  it("should throw not found error when supplier id does not exist", async () => {
    repository.findById.mockResolvedValue(null);

    await expect(service.findById(999)).rejects.toThrow("Supplier not found");
  });
});
