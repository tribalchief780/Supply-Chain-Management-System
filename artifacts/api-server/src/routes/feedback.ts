import { Router, type IRouter } from "express";
import { eq, and, type SQL } from "drizzle-orm";
import { db, feedbackTable, usersTable, productsTable } from "@workspace/db";
import {
  CreateFeedbackBody,
  UpdateFeedbackBody,
  GetFeedbackParams,
  UpdateFeedbackParams,
  ListFeedbackQueryParams,
} from "@workspace/api-zod";
import { getUserIdFromRequest } from "./auth";

const router: IRouter = Router();

async function enrichFeedback(fb: typeof feedbackTable.$inferSelect) {
  const [client] = await db.select({ name: usersTable.name }).from(usersTable).where(eq(usersTable.id, fb.clientId));

  let productName: string | null = null;
  if (fb.productId) {
    const [product] = await db.select({ name: productsTable.name }).from(productsTable).where(eq(productsTable.id, fb.productId));
    productName = product?.name ?? null;
  }

  return {
    ...fb,
    clientName: client?.name ?? null,
    productName,
  };
}

router.get("/feedback", async (req, res): Promise<void> => {
  const params = ListFeedbackQueryParams.safeParse(req.query);
  const conditions: SQL[] = [];

  if (params.success) {
    if (params.data.clientId) {
      conditions.push(eq(feedbackTable.clientId, params.data.clientId));
    }
    if (params.data.orderId) {
      conditions.push(eq(feedbackTable.orderId, params.data.orderId));
    }
    if (params.data.status) {
      conditions.push(eq(feedbackTable.status, params.data.status));
    }
  }

  const items = await db.select().from(feedbackTable).where(conditions.length > 0 ? and(...conditions) : undefined).orderBy(feedbackTable.createdAt);
  const enriched = await Promise.all(items.map(enrichFeedback));
  res.json(enriched);
});

router.post("/feedback", async (req, res): Promise<void> => {
  const parsed = CreateFeedbackBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const clientId = getUserIdFromRequest(req);
  if (!clientId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const [fb] = await db.insert(feedbackTable).values({
    clientId,
    orderId: parsed.data.orderId,
    productId: parsed.data.productId,
    rating: parsed.data.rating,
    comment: parsed.data.comment,
  }).returning();

  const enriched = await enrichFeedback(fb);
  res.status(201).json(enriched);
});

router.get("/feedback/:id", async (req, res): Promise<void> => {
  const params = GetFeedbackParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [fb] = await db.select().from(feedbackTable).where(eq(feedbackTable.id, params.data.id));
  if (!fb) {
    res.status(404).json({ error: "Feedback not found" });
    return;
  }

  const enriched = await enrichFeedback(fb);
  res.json(enriched);
});

router.patch("/feedback/:id", async (req, res): Promise<void> => {
  const params = UpdateFeedbackParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateFeedbackBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updateData: Record<string, unknown> = {};
  if (parsed.data.status) updateData.status = parsed.data.status;
  if (parsed.data.adminResponse !== undefined) updateData.adminResponse = parsed.data.adminResponse;

  const [fb] = await db.update(feedbackTable).set(updateData).where(eq(feedbackTable.id, params.data.id)).returning();
  if (!fb) {
    res.status(404).json({ error: "Feedback not found" });
    return;
  }

  const enriched = await enrichFeedback(fb);
  res.json(enriched);
});

export default router;
