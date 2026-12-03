export const RUG = { scoreMax: 50, lpLockedMin: 70, devBalMax: 5, insiderHoldMax: 15 } as const;
export const INSIDER = { halveMin: 1, skipAt: 3 } as const;
export const SERIAL_DEV = { skipAt: 10, halveAt: 5, windowH: 24 } as const;
export const ATH = { lateRatio: 0.8, deadRatio: 0.3, deadAfterH: 2, candleLimit: 200 } as const;
