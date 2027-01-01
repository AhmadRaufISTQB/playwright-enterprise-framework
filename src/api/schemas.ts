import { z } from 'zod';

/** Response contracts for the store API. Tests validate every response they rely on. */
export const ErrorSchema = z.object({
  error: z.string(),
  details: z.record(z.string(), z.string()).optional(),
});

export const UserSchema = z.object({ email: z.string().email(), name: z.string() });

export const RegisterSchema = z.object({ user: UserSchema });

export const LoginSchema = z.object({ token: z.string().regex(/^tok_[a-f0-9]{32}$/), user: UserSchema });

export const ProductSchema = z.object({
  id: z.string(),
  name: z.string(),
  category: z.enum(['home', 'kitchen', 'outdoor']),
  price: z.number().int().positive(),
  stock: z.number().int().nonnegative(),
});

export const ProductListSchema = z.object({ items: z.array(ProductSchema), total: z.number().int() });

export const CartLineSchema = z.object({
  productId: z.string(),
  name: z.string(),
  unitPrice: z.number().int(),
  quantity: z.number().int().min(1),
  lineTotal: z.number().int(),
});

export const CartSchema = z.object({
  items: z.array(CartLineSchema),
  itemCount: z.number().int(),
  subtotal: z.number().int(),
});

export const OrderSchema = z.object({
  id: z.string().regex(/^ORD-\d+$/),
  status: z.literal('CONFIRMED'),
  items: z.array(CartLineSchema).min(1),
  subtotal: z.number().int(),
  shippingCost: z.number().int(),
  tax: z.number().int(),
  total: z.number().int(),
  shipping: z.object({ fullName: z.string(), address: z.string(), city: z.string(), zip: z.string() }),
  createdAt: z.string().datetime(),
});

export const OrderListSchema = z.object({ items: z.array(OrderSchema), total: z.number().int() });

export type User = z.infer<typeof UserSchema>;
export type Product = z.infer<typeof ProductSchema>;
export type Cart = z.infer<typeof CartSchema>;
export type Order = z.infer<typeof OrderSchema>;
