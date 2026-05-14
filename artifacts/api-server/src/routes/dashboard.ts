import { Router, type IRouter } from "express";
import { eq, count, sql } from "drizzle-orm";
import { db, usersTable, productsTable, ordersTable, feedbackTable } from "@workspace/db";
const router: IRouter = Router();

router.get("/dashboard/summary", async (_req, res): Promise<void> => {
  const [userCounts] = await db
    .select({
      total: count(),
      dealers: sql<number>`count(*) filter (where ${usersTable.role} = 'dealer')`,
      clients: sql<number>`count(*) filter (where ${usersTable.role} = 'client')`,
    })
    .from(usersTable);

  const [productCount] = await db.select({ total: count() }).from(productsTable);

  const [orderCounts] = await db
    .select({
      total: count(),
      pending: sql<number>`count(*) filter (where ${ordersTable.status} = 'pending')`,
      delivered: sql<number>`count(*) filter (where ${ordersTable.status} = 'delivered')`,
    })
    .from(ordersTable);

  const [revenueResult] = await db
    .select({ total: sql<number>`coalesce(sum(${ordersTable.totalPrice}), 0)` })
    .from(ordersTable)
    .where(eq(ordersTable.status, "delivered"));

  const [lowStockCount] = await db
    .select({ total: count() })
    .from(productsTable)
    .where(eq(productsTable.status, "low_stock"));

  const [pendingFeedback] = await db
    .select({ total: count() })
    .from(feedbackTable)
    .where(eq(feedbackTable.status, "pending"));

  res.json({
    totalProducts: Number(productCount.total),
    totalOrders: Number(orderCounts.total),
    totalUsers: Number(userCounts.total),
    totalDealers: Number(userCounts.dealers),
    totalClients: Number(userCounts.clients),
    pendingOrders: Number(orderCounts.pending),
    deliveredOrders: Number(orderCounts.delivered),
    lowStockCount: Number(lowStockCount.total),
    pendingFeedback: Number(pendingFeedback.total),
    totalRevenue: Number(revenueResult.total),
  });
});

router.get("/dashboard/order-status-breakdown", async (_req, res): Promise<void> => {
  const breakdown = await db
    .select({
      status: ordersTable.status,
      count: count(),
    })
    .from(ordersTable)
    .groupBy(ordersTable.status);

  res.json(breakdown.map(b => ({ status: b.status, count: Number(b.count) })));
});

router.get("/dashboard/recent-orders", async (req, res): Promise<void> => {
  const limit = req.query.limit ? parseInt(String(req.query.limit)) : 5;

  const orders = await db
    .select({
      id: ordersTable.id,
      clientId: ordersTable.clientId,
      clientName: usersTable.name,
      dealerId: ordersTable.dealerId,
      productId: ordersTable.productId,
      productName: productsTable.name,
      quantity: ordersTable.quantity,
      totalPrice: ordersTable.totalPrice,
      status: ordersTable.status,
      specifications: ordersTable.specifications,
      estimatedDelivery: ordersTable.estimatedDelivery,
      createdAt: ordersTable.createdAt,
    })
    .from(ordersTable)
    .leftJoin(usersTable, eq(ordersTable.clientId, usersTable.id))
    .leftJoin(productsTable, eq(ordersTable.productId, productsTable.id))
    .orderBy(sql`${ordersTable.createdAt} desc`)
    .limit(limit);

  res.json(orders.map(o => ({
    ...o,
    totalPrice: Number(o.totalPrice),
    dealerName: null,
  })));
});

router.get("/dashboard/low-stock", async (_req, res): Promise<void> => {
  const products = await db
    .select()
    .from(productsTable)
    .where(eq(productsTable.status, "low_stock"));

  res.json(products.map(p => ({ ...p, price: Number(p.price) })));
});

router.get("/dashboard/recent-feedback", async (req, res): Promise<void> => {
  const limit = req.query.limit ? parseInt(String(req.query.limit)) : 5;

  const items = await db
    .select({
      id: feedbackTable.id,
      clientId: feedbackTable.clientId,
      clientName: usersTable.name,
      orderId: feedbackTable.orderId,
      productId: feedbackTable.productId,
      productName: productsTable.name,
      rating: feedbackTable.rating,
      comment: feedbackTable.comment,
      status: feedbackTable.status,
      adminResponse: feedbackTable.adminResponse,
      createdAt: feedbackTable.createdAt,
    })
    .from(feedbackTable)
    .leftJoin(usersTable, eq(feedbackTable.clientId, usersTable.id))
    .leftJoin(productsTable, eq(feedbackTable.productId, productsTable.id))
    .orderBy(sql`${feedbackTable.createdAt} desc`)
    .limit(limit);

  res.json(items);
});

export default router;
