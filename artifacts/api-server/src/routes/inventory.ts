import { Router, type IRouter } from "express";
import { eq, and, type SQL } from "drizzle-orm";
import { db, inventoryTable, usersTable, productsTable } from "@workspace/db";
import {
  CreateInventoryItemBody,
  UpdateInventoryItemBody,
  GetInventoryItemParams,
  UpdateInventoryItemParams,
  DeleteInventoryItemParams,
  ListInventoryQueryParams,
} from "@workspace/api-zod";
import { getUserIdFromRequest } from "./auth";

const router: IRouter = Router();

async function enrichInventory(item: typeof inventoryTable.$inferSelect) {
  const [dealer] = await db.select({ name: usersTable.name }).from(usersTable).where(eq(usersTable.id, item.dealerId));
  const [product] = await db.select({ name: productsTable.name }).from(productsTable).where(eq(productsTable.id, item.productId));

  return {
    ...item,
    unitCost: item.unitCost != null ? Number(item.unitCost) : null,
    dealerName: dealer?.name ?? null,
    productName: product?.name ?? null,
  };
}

router.get("/inventory", async (req, res): Promise<void> => {
  const params = ListInventoryQueryParams.safeParse(req.query);
  const conditions: SQL[] = [];

  if (params.success) {
    if (params.data.dealerId) {
      conditions.push(eq(inventoryTable.dealerId, params.data.dealerId));
    }
    if (params.data.productId) {
      conditions.push(eq(inventoryTable.productId, params.data.productId));
    }
  }

  const items = await db.select().from(inventoryTable).where(conditions.length > 0 ? and(...conditions) : undefined);
  const enriched = await Promise.all(items.map(enrichInventory));
  res.json(enriched);
});

router.post("/inventory", async (req, res): Promise<void> => {
  const parsed = CreateInventoryItemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const dealerId = (parsed.data as Record<string, unknown>).dealerId as number | undefined
    ?? getUserIdFromRequest(req);

  if (!dealerId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const [item] = await db.insert(inventoryTable).values({
    dealerId,
    productId: parsed.data.productId,
    quantity: parsed.data.quantity,
    unitCost: parsed.data.unitCost?.toString(),
  }).returning();

  const enriched = await enrichInventory(item);
  res.status(201).json(enriched);
});

router.get("/inventory/:id", async (req, res): Promise<void> => {
  const params = GetInventoryItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [item] = await db.select().from(inventoryTable).where(eq(inventoryTable.id, params.data.id));
  if (!item) {
    res.status(404).json({ error: "Inventory item not found" });
    return;
  }

  const enriched = await enrichInventory(item);
  res.json(enriched);
});

router.patch("/inventory/:id", async (req, res): Promise<void> => {
  const params = UpdateInventoryItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateInventoryItemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updateData: Record<string, unknown> = { lastUpdated: new Date() };
  if (parsed.data.quantity !== undefined) updateData.quantity = parsed.data.quantity;
  if (parsed.data.unitCost !== undefined) updateData.unitCost = parsed.data.unitCost?.toString();

  const [item] = await db.update(inventoryTable).set(updateData).where(eq(inventoryTable.id, params.data.id)).returning();
  if (!item) {
    res.status(404).json({ error: "Inventory item not found" });
    return;
  }

  const enriched = await enrichInventory(item);
  res.json(enriched);
});

router.delete("/inventory/:id", async (req, res): Promise<void> => {
  const params = DeleteInventoryItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [item] = await db.delete(inventoryTable).where(eq(inventoryTable.id, params.data.id)).returning();
  if (!item) {
    res.status(404).json({ error: "Inventory item not found" });
    return;
  }

  res.json({ message: "Inventory item deleted" });
});

export default router;
