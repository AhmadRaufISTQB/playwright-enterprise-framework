import { HttpClient } from './http-client';
import {
  CartSchema,
  LoginSchema,
  OrderListSchema,
  OrderSchema,
  ProductListSchema,
  ProductSchema,
  RegisterSchema,
} from './schemas';
import type { NewUser, Shipping } from '@data/builders';

export type ProductQuery = { q?: string; category?: string; sort?: 'price-asc' | 'price-desc' };

/** Domain client for the Lumen Market API: one method per endpoint. */
export class StoreApi extends HttpClient {
  // ---------- auth ----------
  register(user: NewUser) {
    return this.send('POST', '/api/auth/register', { data: user, schema: RegisterSchema });
  }

  async login(email: string, password: string) {
    const res = await this.send('POST', '/api/auth/login', {
      data: { email, password },
      schema: LoginSchema,
    });
    if (res.ok) this.setToken(res.body.token);
    return res;
  }

  // ---------- catalog ----------
  listProducts(query: ProductQuery = {}) {
    return this.send('GET', '/api/products', { params: query, schema: ProductListSchema });
  }

  getProduct(id: string) {
    return this.send('GET', `/api/products/${id}`, { schema: ProductSchema });
  }

  // ---------- cart ----------
  getCart() {
    return this.send('GET', '/api/cart', { schema: CartSchema });
  }

  addToCart(productId: string, quantity = 1) {
    return this.send('POST', '/api/cart/items', { data: { productId, quantity }, schema: CartSchema });
  }

  updateCartItem(productId: string, quantity: number) {
    return this.send('PUT', `/api/cart/items/${productId}`, { data: { quantity }, schema: CartSchema });
  }

  removeCartItem(productId: string) {
    return this.send('DELETE', `/api/cart/items/${productId}`, { schema: CartSchema });
  }

  // ---------- orders ----------
  placeOrder(shipping: Partial<Shipping>) {
    return this.send('POST', '/api/orders', { data: { shipping }, schema: OrderSchema });
  }

  listOrders() {
    return this.send('GET', '/api/orders', { schema: OrderListSchema });
  }

  getOrder(id: string) {
    return this.send('GET', `/api/orders/${id}`, { schema: OrderSchema });
  }
}
