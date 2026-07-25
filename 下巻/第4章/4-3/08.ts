// 出典: Articles/下巻/第４章/4-3.md:387

// ツール引数の型定義
interface CalculateArgs {
  operation: "add" | "subtract" | "multiply" | "divide";
  a: number;
  b: number;
}

// 型安全なハンドラー実装
function handleCalculate(args: CalculateArgs): string {
  // 型チェックにより、argsのプロパティが保証される
  const { operation, a, b } = args;
  switch (operation) {
    case "add":
      return String(a + b);
    case "subtract":
      return String(a - b);
    case "multiply":
      return String(a * b);
    case "divide":
      if (b === 0) throw new Error("0で除算することはできません");
      return String(a / b);
  }
}
