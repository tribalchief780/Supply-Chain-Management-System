import { Router, type IRouter } from "express";
import { eq, and, type SQL } from "drizzle-orm";
import { db, ordersTable, usersTable, productsTable } from "@workspace/db";
import {
  CreateOrderBody,
  UpdateOrderBody,
  GetOrderParams,
  UpdateOrderParams,
  DeleteOrderParams,
  ListOrdersQueryParams,
} from "@workspace/api-zod";
import { getUserIdFromRequest } from "./auth";

const router: IRouter = Router();

async function enrichOrder(order: typeof ordersTable.$inferSelect) {
  const [client] = await db.select({ name: usersTable.name }).from(usersTable).where(eq(usersTable.id, order.clientId));
  const [product] = await db.select({ name: productsTable.name }).from(productsTable).where(eq(productsTable.id, order.productId));

  let dealerName: string | null = null;
  if (order.dealerId) {
    const [dealer] = await db.select({ name: usersTable.name }).from(usersTable).where(eq(usersTable.id, order.dealerId));
    dealerName = dealer?.name ?? null;
  }

  return {
    ...order,
    totalPrice: Number(order.totalPrice),
    clientName: client?.name ?? null,
    dealerName,
    productName: product?.name ?? null,
  };
}

router.get("/orders", async (req, res): Promise<void> => {
  const params = ListOrdersQueryParams.safeParse(req.query);
  const conditions: SQL[] = [];

  if (params.success) {
    if (params.data.status) {
      conditions.push(eq(ordersTable.status, params.data.status));
    }
    if (params.data.clientId) {
      conditions.push(eq(ordersTable.clientId, params.data.clientId));
    }
    if (params.data.dealerId) {
      conditions.push(eq(ordersTable.dealerId, params.data.dealerId));
    }
  }

  const orders = await db
    .select()
    .from(ordersTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(ordersTable.createdAt);

  const enriched = await Promise.all(orders.map(enrichOrder));
  res.json(enriched);
});

router.post("/orders", async (req, res): Promise<void> => {
  const parsed = CreateOrderBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const clientId = getUserIdFromRequest(req);
  if (!clientId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, parsed.data.productId));
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  const totalPrice = Number(product.price) * parsed.data.quantity;

  const [order] = await db.insert(ordersTable).values({
    clientId,
    productId: parsed.data.productId,
    quantity: parsed.data.quantity,
    specifications: parsed.data.specifications,
    totalPrice: totalPrice.toString(),
  }).returning();

  const enriched = await enrichOrder(order);
  res.status(201).json(enriched);
});

router.get("/orders/:id", async (req, res): Promise<void> => {
  const params = GetOrderParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [order] = await db.select().from(ordersTable).where(eq(ordersTable.id, params.data.id));
  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  const enriched = await enrichOrder(order);
  res.json(enriched);
});

router.patch("/orders/:id", async (req, res): Promise<void> => {
  const params = UpdateOrderParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateOrderBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updateData: Record<string, unknown> = {};
  if (parsed.data.status) updateData.status = parsed.data.status;
  if (parsed.data.dealerId !== undefined) updateData.dealerId = parsed.data.dealerId;
  if (parsed.data.estimatedDelivery) updateData.estimatedDelivery = parsed.data.estimatedDelivery;

  const [order] = await db.update(ordersTable).set(updateData).where(eq(ordersTable.id, params.data.id)).returning();
  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  const enriched = await enrichOrder(order);
  res.json(enriched);
});

router.delete("/orders/:id", async (req, res): Promise<void> => {
  const params = DeleteOrderParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [order] = await db.delete(ordersTable).where(eq(ordersTable.id, params.data.id)).returning();
  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  res.json({ message: "Order deleted" });
});

export default router;
