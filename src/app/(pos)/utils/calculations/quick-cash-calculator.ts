/**
 * Tính toán các giá trị button gợi ý tiền trả nhanh
 * Dựa trên số tiền khách phải trả và mệnh giá tiền Việt Nam
 */

export interface QuickCashOptions {
  buttons: string[];
  hasAmount: boolean;
}

/**
 * Làm tròn lên theo bước nhảy
 */
function roundUpByStep(amount: number, step: number): number {
  return Math.ceil(amount / step) * step;
}

/**
 * Làm tròn lên theo bước nhảy 10k (hàng chục nghìn)
 */
function roundUpBy10k(amount: number): number {
  return roundUpByStep(amount, 10000);
}

/**
 * Làm tròn lên theo bước nhảy 20k
 */
function roundUpBy20k(amount: number): number {
  return roundUpByStep(amount, 20000);
}

/**
 * Làm tròn lên theo bước nhảy 50k
 */
function roundUpBy50k(amount: number): number {
  return roundUpByStep(amount, 50000);
}

/**
 * Làm tròn lên theo bước nhảy 100k
 */
function roundUpBy100k(amount: number): number {
  return roundUpByStep(amount, 100000);
}

/**
 * Tính toán 6 button gợi ý tiền trả nhanh
 * @param amount - Số tiền khách phải trả
 * @returns QuickCashOptions với 6 button values
 */
export function calculateQuickCashButtons(amount: number): QuickCashOptions {
  if (!amount || amount <= 0) {
    return {
      buttons: ["—", "—", "—", "—", "—", "—"],
      hasAmount: false,
    };
  }

  const buttons: string[] = [];

  const button1 = Math.ceil(amount / 1000) * 1000;
  buttons.push(button1.toLocaleString("vi-VN"));

  let button2 = roundUpBy10k(amount);
  if (button2 <= button1) {
    button2 = button1 + 10000;
  }
  buttons.push(button2.toLocaleString("vi-VN"));

  let button3 = roundUpBy20k(amount);
  if (button3 <= button2) {
    button3 = button2 + 10000;
  }
  buttons.push(button3.toLocaleString("vi-VN"));

  let button4 = roundUpBy50k(amount);
  if (button4 <= button3) {
    button4 = button3 + 10000;
  }
  buttons.push(button4.toLocaleString("vi-VN"));

  let button5 = roundUpBy100k(amount);
  if (button5 <= button4) {
    button5 = button4 + 10000;
  }
  buttons.push(button5.toLocaleString("vi-VN"));

  let button6: number;
  if (amount < 500000) {
    button6 = 500000;
  } else if (amount < 1000000) {
    button6 = 1000000;
  } else {
    button6 = roundUpByStep(amount, 1000000);
  }

  if (button6 <= button5) {
    button6 = button5 + 100000;
  }
  buttons.push(button6.toLocaleString("vi-VN"));

  return {
    buttons,
    hasAmount: true,
  };
}
