import { WarehouseService } from "../../src/modules/warehouses/warehouse.service";
import { WarehouseRepository } from "../../src/modules/warehouses/warehouse.repository";

describe("WarehouseService", () => {
  let repository: jest.Mocked<WarehouseRepository>;
  let service: WarehouseService;

  beforeEach(() => {
    repository = {
      findById: jest.fn(),
      findByCode: jest.fn(),
      findAll: jest.fn(),
      create: jest.fn(),
    } as any;

    service = new WarehouseService(repository);
  });

  it("should return all warehouses", async () => {
    const list = [
      { id: 1, code: "WH01", name: "Kho Hà Nội", created_at: new Date() },
    ];
    repository.findAll.mockResolvedValue(list as any);

    const result = await service.findAll();
    expect(result).toEqual(list);
    expect(repository.findAll).toHaveBeenCalledTimes(1);
  });

  it("should create warehouse successfully when code is unique", async () => {
    repository.findByCode.mockResolvedValue(null);
    repository.create.mockResolvedValue({
      id: 2,
      code: "WH02",
      name: "Kho HCM",
      location: "Tầng 2",
      created_at: new Date(),
    } as any);

    const result = await service.create({
      code: "WH02",
      name: "Kho HCM",
      location: "Tầng 2",
    });

    expect(result.id).toBe(2);
    expect(repository.create).toHaveBeenCalledTimes(1);
  });

  it("should throw conflict error when warehouse code exists", async () => {
    repository.findByCode.mockResolvedValue({ id: 1, code: "WH01" } as any);

    await expect(
      service.create({
        code: "WH01",
        name: "Duplicate Kho",
      }),
    ).rejects.toThrow("Warehouse code already exists");
  });
});
