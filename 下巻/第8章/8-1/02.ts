// 出典: Articles/下巻/第８章/8-1.md:211

// 個人情報検出パターン
const PII_PATTERNS = {
  email: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
  phone: /0[0-9]{1,4}-?[0-9]{1,4}-?[0-9]{4}/g,
  creditCard: /\b(?:\d{4}[-\s]?){3}\d{4}\b/g,
  myNumber: /\b\d{12}\b/g, // マイナンバー
  postalCode: /\b\d{3}-?\d{4}\b/g,
};

interface FilterResult {
  filtered: boolean;
  filteredText: string;
  detectedPII: { type: string; value: string; confidence: number }[];
}

function filterPII(text: string): FilterResult {
  const detectedPII: FilterResult["detectedPII"] = [];
  let filteredText = text;

  for (const [type, pattern] of Object.entries(PII_PATTERNS)) {
    let match;
    while ((match = pattern.exec(text)) !== null) {
      detectedPII.push({ type, value: match[0], confidence: 0.9 });
    }
    // マスキング処理
    filteredText = filteredText.replace(
      pattern,
      `[${type.toUpperCase()}_MASKED]`,
    );
  }

  return { filtered: detectedPII.length > 0, filteredText, detectedPII };
}
// より高度な検出には、Amazon Comprehend、Google Cloud DLP、
// Microsoft Presidio等のNERモデルやDLPサービスを併用する
