import { numberToWordsVietnamese } from "../../src/utils/number-to-words";

describe("numberToWordsVietnamese Utility", () => {
  it("should convert 0 to 'Không đồng.'", () => {
    expect(numberToWordsVietnamese(0)).toBe("Không đồng.");
  });

  it("should convert 1500000 to 'Một triệu năm trăm nghìn đồng.'", () => {
    expect(numberToWordsVietnamese(1500000)).toBe(
      "Một triệu năm trăm nghìn đồng.",
    );
  });

  it("should convert 2505000 to 'Hai triệu năm trăm lẻ năm nghìn đồng.'", () => {
    expect(numberToWordsVietnamese(2505000)).toBe(
      "Hai triệu năm trăm lẻ năm nghìn đồng.",
    );
  });

  it("should convert 1000000000 to 'Một tỷ đồng.'", () => {
    expect(numberToWordsVietnamese(1000000000)).toBe("Một tỷ đồng.");
  });
});
