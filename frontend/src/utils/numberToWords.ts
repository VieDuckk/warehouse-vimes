const defaultUnits = [
  "",
  "một",
  "hai",
  "ba",
  "bốn",
  "năm",
  "sáu",
  "bảy",
  "tám",
  "chín",
];

function readTriple(triple: number, full: boolean): string {
  const hundred = Math.floor(triple / 100);
  const ten = Math.floor((triple % 100) / 10);
  const unit = triple % 10;
  let res = "";

  if (hundred > 0 || full) {
    res += ` ${defaultUnits[hundred]} trăm`;
  }

  if (ten > 1) {
    res += ` ${defaultUnits[ten]} mươi`;
    if (unit === 1) res += " mốt";
    else if (unit === 5) res += " lăm";
    else if (unit > 0) res += ` ${defaultUnits[unit]}`;
  } else if (ten === 1) {
    res += " mười";
    if (unit === 1) res += " một";
    else if (unit === 5) res += " lăm";
    else if (unit > 0) res += ` ${defaultUnits[unit]}`;
  } else {
    if (hundred > 0 && unit > 0) res += " lẻ";
    if (unit > 0) res += ` ${defaultUnits[unit]}`;
  }

  return res;
}

export function numberToWordsVietnamese(n: number): string {
  if (isNaN(n) || n == null) return "Không đồng.";
  let num = Math.floor(Math.abs(n));
  if (num === 0) return "Không đồng.";

  const units = ["", " nghìn", " triệu", " tỷ", " nghìn tỷ", " triệu tỷ"];
  const triples: number[] = [];

  while (num > 0) {
    triples.push(num % 1000);
    num = Math.floor(num / 1000);
  }

  let result = "";
  for (let i = triples.length - 1; i >= 0; i--) {
    const triple = triples[i];
    if (triple === 0) continue;
    const full = i < triples.length - 1;
    const tripleStr = readTriple(triple, full);
    result += `${tripleStr}${units[i]}`;
  }

  result = result.trim();
  if (!result) return "Không đồng.";

  result = result.charAt(0).toUpperCase() + result.slice(1) + " đồng.";
  return result;
}
