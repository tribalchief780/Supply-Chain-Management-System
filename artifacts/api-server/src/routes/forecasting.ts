import { Router, type IRouter } from "express";
import { db, ordersTable, productsTable } from "@workspace/db";
import { openai } from "@workspace/integrations-openai-ai-server";
import { getUserIdFromRequest } from "./auth";

const router: IRouter = Router();

router.get("/forecasting", async (req, res): Promise<void> => {
  const userId = getUserIdFromRequest(req);
  if (!userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  try {
    // Gather all orders with product info
    const orders = await db
      .select({
        orderId: ordersTable.id,
        productId: ordersTable.productId,
        quantity: ordersTable.quantity,
        status: ordersTable.status,
        createdAt: ordersTable.createdAt,
        totalPrice: ordersTable.totalPrice,
      })
      .from(ordersTable);

    const products = await db
      .select({
        id: productsTable.id,
        name: productsTable.name,
        category: productsTable.category,
        price: productsTable.price,
      })
      .from(productsTable);

    // Build per-product order history
    const productMap = new Map(products.map((p) => [p.id, p]));

    const productOrders: Record<
      number,
      { month: string; quantity: number; revenue: number }[]
    > = {};

    for (const order of orders) {
      if (order.status === "cancelled") continue;
      const key = order.productId;
      if (!productOrders[key]) productOrders[key] = [];

      const d = new Date(order.createdAt!);
      const monthLabel = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const existing = productOrders[key].find((e) => e.month === monthLabel);
      if (existing) {
        existing.quantity += order.quantity;
        existing.revenue += Number(order.totalPrice);
      } else {
        productOrders[key].push({
          month: monthLabel,
          quantity: order.quantity,
          revenue: Number(order.totalPrice),
        });
      }
    }

    // Build summary for OpenAI
    const productSummaries = products.map((p) => {
      const history = (productOrders[p.id] ?? []).sort((a, b) =>
        a.month.localeCompare(b.month)
      );
      const totalQty = history.reduce((s, h) => s + h.quantity, 0);
      const avgMonthlyQty =
        history.length > 0 ? (totalQty / history.length).toFixed(1) : "0";
      return {
        id: p.id,
        name: p.name,
        category: p.category,
        unitPrice: Number(p.price),
        history,
        avgMonthlyQty: Number(avgMonthlyQty),
        totalOrdered: totalQty,
      };
    });

    const today = new Date();
    const nextMonths = [1, 2, 3].map((offset) => {
      const d = new Date(today.getFullYear(), today.getMonth() + offset, 1);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    });

    const prompt = `You are an expert supply chain demand forecasting analyst. 
Analyze the following product order history and generate a 3-month demand forecast.

TODAY: ${today.toISOString().slice(0, 10)}
FORECAST MONTHS: ${nextMonths.join(", ")}

PRODUCT HISTORY (JSON):
${JSON.stringify(productSummaries, null, 2)}

Respond ONLY with valid JSON in this exact schema:
{
  "forecasts": [
    {
      "productId": <number>,
      "productName": "<string>",
      "category": "<string>",
      "avgMonthlyQty": <number>,
      "predicted": [
        { "month": "<YYYY-MM>", "quantity": <number>, "revenue": <number> },
        { "month": "<YYYY-MM>", "quantity": <number>, "revenue": <number> },
        { "month": "<YYYY-MM>", "quantity": <number>, "revenue": <number> }
      ],
      "trend": "increasing" | "decreasing" | "stable",
      "confidence": "high" | "medium" | "low",
      "recommendation": "<one actionable sentence for inventory planning>"
    }
  ],
  "summary": "<2-3 sentence executive summary of overall demand outlook>",
  "generatedAt": "<ISO timestamp>"
}

Rules:
- Base predictions on real trends in the history data
- If little or no history, use category benchmarks and note low confidence
- revenue = predicted quantity × unit price
- Keep recommendations concise and actionable
- generatedAt must be the current UTC timestamp`;

    const response = await openai.chat.completions.create({
      model: "gpt-5.1",
      max_completion_tokens: 4096,
      messages: [
        { role: "system", content: "You are a supply chain AI analyst. Always respond with valid JSON only." },
        { role: "user", content: prompt },
      ],
      response_format: { type: "json_object" },
    });

    const raw = response.choices[0]?.message?.content ?? "{}";
    const parsed = JSON.parse(raw);

    // Attach historical data to each forecast for chart rendering
    const enrichedForecasts = (parsed.forecasts ?? []).map((f: Record<string, unknown>) => {
      const summary = productSummaries.find((p) => p.id === f.productId);
      return {
        ...f,
        history: summary?.history ?? [],
        unitPrice: summary?.unitPrice ?? 0,
      };
    });

    res.json({
      ...parsed,
      forecasts: enrichedForecasts,
    });
  } catch (err) {
    req.log.error(err, "Forecasting error");
    res.status(500).json({ error: "Failed to generate forecast" });
  }
});

export default router;
