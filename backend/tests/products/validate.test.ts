import { validateCreateProduct } from "../../src/middlewares/validate";

describe("validateCreateProduct", () => {
  it("should reject empty code", () => {
    const req = {
      body: {
        code: "",
        name: "Laptop",
        unit: "Cái",
      },
    } as any;

    const next = jest.fn();

    validateCreateProduct(req, {} as any, next);

    expect(next).toHaveBeenCalled();

    const error = next.mock.calls[0][0];

    expect(error.statusCode).toBe(400);
    expect(error.message).toBe("code is required");
  });

  it("should pass valid product", () => {
    const req = {
      body: {
        code: "LAP002",
        name: "MacBook",
        unit: "Cái",
      },
    } as any;

    const next = jest.fn();

    validateCreateProduct(req, {} as any, next);

    expect(next).toHaveBeenCalledWith();
  });
});
