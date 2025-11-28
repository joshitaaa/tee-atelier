import { Hono } from "hono";
import type { Env } from './core-utils';
import { UserEntity, ChatBoardEntity, ProductEntity, OrderEntity } from "./entities";
import { ok, bad, notFound, isStr } from './core-utils';
import type { Order } from "@shared/types";
export function userRoutes(app: Hono<{ Bindings: Env }>) {
  app.get('/api/test', (c) => c.json({ success: true, data: { name: 'CF Workers Demo' }}));
  // PRODUCTS
  app.get('/api/products', async (c) => {
    await ProductEntity.ensureSeed(c.env);
    const cq = c.req.query('cursor');
    const lq = c.req.query('limit');
    const page = await ProductEntity.list(c.env, cq ?? null, lq ? Math.max(1, (Number(lq) | 0)) : undefined);
    return ok(c, page);
  });
  app.get('/api/products/slug/:slug', async (c) => {
    const slug = c.req.param('slug');
    const product = new ProductEntity(c.env, slug);
    if (!(await product.exists())) return notFound(c, 'product not found');
    return ok(c, await product.getState());
  });
  // ORDERS
  app.get('/api/orders', async (c) => {
    const cq = c.req.query('cursor');
    const lq = c.req.query('limit');
    const page = await OrderEntity.list(c.env, cq ?? null, lq ? Math.max(1, (Number(lq) | 0)) : undefined);
    return ok(c, page);
  });
  app.get('/api/orders/:id', async (c) => {
    const id = c.req.param('id');
    const order = new OrderEntity(c.env, id);
    if (!(await order.exists())) return notFound(c, 'order not found');
    return ok(c, await order.getState());
  });
  // This is for a mock "Guest Checkout" flow, not PayPal
  app.post('/api/orders', async (c) => {
    const { items, total } = (await c.req.json()) as Partial<Pick<Order, 'items' | 'total'>>;
    if (!items || !Array.isArray(items) || items.length === 0 || typeof total !== 'number') {
      return bad(c, 'Invalid order data');
    }
    const order: Order = {
      id: crypto.randomUUID(),
      items,
      total,
      status: 'CAPTURED', // Mock capture
      createdAt: Date.now(),
      paymentId: `mock_${crypto.randomUUID()}`,
    };
    await OrderEntity.create(c.env, order);
    return ok(c, order);
  });
  // PAYPAL DEMO FLOW
  app.post('/api/paypal/create-order', async (c) => {
    const { items, total } = (await c.req.json()) as Partial<Pick<Order, 'items' | 'total'>>;
    if (!items || !Array.isArray(items) || items.length === 0 || typeof total !== 'number') {
      return bad(c, 'Invalid order data');
    }
    const order: Order = {
      id: crypto.randomUUID(),
      items,
      total,
      status: 'CREATED',
      createdAt: Date.now(),
    };
    await OrderEntity.create(c.env, order);
    return ok(c, { orderId: order.id });
  });
  app.post('/api/paypal/capture-order', async (c) => {
    const { orderId, paymentId } = (await c.req.json()) as { orderId?: string; paymentId?: string };
    if (!isStr(orderId) || !isStr(paymentId)) return bad(c, 'orderId and paymentId required');
    const order = new OrderEntity(c.env, orderId);
    if (!(await order.exists())) return notFound(c, 'order not found');
    const updatedOrder = await order.mutate((current) => {
      // Idempotency check
      if (current.status === 'CAPTURED') return current;
      return { ...current, status: 'CAPTURED', paymentId };
    });
    return ok(c, updatedOrder);
  });
  // --- Existing Demo Routes ---
  // USERS
  app.get('/api/users', async (c) => {
    await UserEntity.ensureSeed(c.env);
    const cq = c.req.query('cursor');
    const lq = c.req.query('limit');
    const page = await UserEntity.list(c.env, cq ?? null, lq ? Math.max(1, (Number(lq) | 0)) : undefined);
    return ok(c, page);
  });
  app.post('/api/users', async (c) => {
    const { name } = (await c.req.json()) as { name?: string };
    if (!name?.trim()) return bad(c, 'name required');
    return ok(c, await UserEntity.create(c.env, { id: crypto.randomUUID(), name: name.trim() }));
  });
  // CHATS
  app.get('/api/chats', async (c) => {
    await ChatBoardEntity.ensureSeed(c.env);
    const cq = c.req.query('cursor');
    const lq = c.req.query('limit');
    const page = await ChatBoardEntity.list(c.env, cq ?? null, lq ? Math.max(1, (Number(lq) | 0)) : undefined);
    return ok(c, page);
  });
  app.post('/api/chats', async (c) => {
    const { title } = (await c.req.json()) as { title?: string };
    if (!title?.trim()) return bad(c, 'title required');
    const created = await ChatBoardEntity.create(c.env, { id: crypto.randomUUID(), title: title.trim(), messages: [] });
    return ok(c, { id: created.id, title: created.title });
  });
  // MESSAGES
  app.get('/api/chats/:chatId/messages', async (c) => {
    const chat = new ChatBoardEntity(c.env, c.req.param('chatId'));
    if (!await chat.exists()) return notFound(c, 'chat not found');
    return ok(c, await chat.listMessages());
  });
  app.post('/api/chats/:chatId/messages', async (c) => {
    const chatId = c.req.param('chatId');
    const { userId, text } = (await c.req.json()) as { userId?: string; text?: string };
    if (!isStr(userId) || !text?.trim()) return bad(c, 'userId and text required');
    const chat = new ChatBoardEntity(c.env, chatId);
    if (!await chat.exists()) return notFound(c, 'chat not found');
    return ok(c, await chat.sendMessage(userId, text.trim()));
  });
  // DELETE: Users
  app.delete('/api/users/:id', async (c) => ok(c, { id: c.req.param('id'), deleted: await UserEntity.delete(c.env, c.req.param('id')) }));
  app.post('/api/users/deleteMany', async (c) => {
    const { ids } = (await c.req.json()) as { ids?: string[] };
    const list = ids?.filter(isStr) ?? [];
    if (list.length === 0) return bad(c, 'ids required');
    return ok(c, { deletedCount: await UserEntity.deleteMany(c.env, list), ids: list });
  });
  // DELETE: Chats
  app.delete('/api/chats/:id', async (c) => ok(c, { id: c.req.param('id'), deleted: await ChatBoardEntity.delete(c.env, c.req.param('id')) }));
  app.post('/api/chats/deleteMany', async (c) => {
    const { ids } = (await c.req.json()) as { ids?: string[] };
    const list = ids?.filter(isStr) ?? [];
    if (list.length === 0) return bad(c, 'ids required');
    return ok(c, { deletedCount: await ChatBoardEntity.deleteMany(c.env, list), ids: list });
  });
}