/** Stable product ids from the store's catalog, named for readable tests. */
export const Products = {
  deskLamp: 'p-100',
  throwBlanket: 'p-101',
  pourOverSet: 'p-102',
  skillet: 'p-103',
  cuttingBoard: 'p-104',
  hikingSocks: 'p-105',
  waterBottle: 'p-106',
  headlamp: 'p-107', // only 3 in stock: used for stock-limit tests
} as const;

export const Pricing = {
  shippingFlat: 599,
  taxRate: 0.08,
} as const;
