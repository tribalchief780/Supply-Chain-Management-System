import { useState } from "react";
import AppLayout from "../../layouts/AppLayout";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  ReferenceLine,
} from "recharts";
import {
  Sparkles,
  TrendingUp,
  TrendingDown,
  Minus,
  RefreshCw,
  AlertCircle,
  BarChart3,
  Lightbulb,
  CheckCircle2,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface MonthData {
  month: string;
  quantity: number;
  revenue: number;
}

interface ProductForecast {
  productId: number;
  productName: string;
  category: string;
  avgMonthlyQty: number;
  unitPrice: number;
  history: MonthData[];
  predicted: MonthData[];
  trend: "increasing" | "decreasing" | "stable";
  confidence: "high" | "medium" | "low";
  recommendation: string;
}

interface ForecastResult {
  forecasts: ProductForecast[];
  summary: string;
  generatedAt: string;
}

const TREND_CONFIG = {
  increasing: { icon: TrendingUp, color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/20", label: "Growing" },
  decreasing: { icon: TrendingDown, color: "text-red-400", bg: "bg-red-500/10 border-red-500/20", label: "Declining" },
  stable: { icon: Minus, color: "text-sky-400", bg: "bg-sky-500/10 border-sky-500/20", label: "Stable" },
};

const CONFIDENCE_CONFIG = {
  high: { color: "text-emerald-400", dot: "bg-emerald-400", label: "High confidence" },
  medium: { color: "text-amber-400", dot: "bg-amber-400", label: "Medium confidence" },
  low: { color: "text-red-400", dot: "bg-red-400", label: "Low confidence" },
};

function formatMonth(m: string) {
  const [y, mo] = m.split("-");
  const d = new Date(Number(y), Number(mo) - 1, 1);
  return d.toLocaleString("default", { month: "short", year: "2-digit" });
}

function buildChartData(forecast: ProductForecast) {
  const hist = forecast.history.map((h) => ({
    month: formatMonth(h.month),
    actual: h.quantity,
    predicted: undefined as number | undefined,
    type: "historical",
  }));
  const pred = forecast.predicted.map((p) => ({
    month: formatMonth(p.month),
    actual: undefined as number | undefined,
    predicted: p.quantity,
    type: "forecast",
  }));
  return [...hist, ...pred];
}

function ForecastCard({ forecast, index }: { forecast: ProductForecast; index: number }) {
  const trend = TREND_CONFIG[forecast.trend];
  const TrendIcon = trend.icon;
  const conf = CONFIDENCE_CONFIG[forecast.confidence];
  const chartData = buildChartData(forecast);
  const totalPredictedQty = forecast.predicted.reduce((s, p) => s + p.quantity, 0);
  const totalPredictedRev = forecast.predicted.reduce((s, p) => s + p.revenue, 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07 }}
      className="bg-white rounded-xl border border-[hsl(215,20%,90%)] overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-start justify-between p-4 border-b border-[hsl(215,20%,93%)]">
        <div>
          <h3 className="font-semibold text-[hsl(215,28%,17%)] text-sm">{forecast.productName}</h3>
          <span className="text-xs text-[hsl(215,15%,55%)]">{forecast.category}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className={`flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border ${trend.bg} ${trend.color} font-medium`}>
            <TrendIcon size={11} />
            {trend.label}
          </span>
          <span className={`flex items-center gap-1.5 text-xs ${conf.color}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${conf.dot}`} />
            {conf.label}
          </span>
        </div>
      </div>

      {/* Chart */}
      <div className="p-4 pb-2">
        <p className="text-[10px] text-[hsl(215,15%,55%)] mb-2 font-medium uppercase tracking-wider">
          Historical vs Forecast (units)
        </p>
        <ResponsiveContainer width="100%" height={130}>
          <AreaChart data={chartData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id={`grad-actual-${forecast.productId}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
              </linearGradient>
              <linearGradient id={`grad-pred-${forecast.productId}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#a855f7" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#a855f7" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(215,20%,93%)" vertical={false} />
            <XAxis dataKey="month" tick={{ fontSize: 10, fill: "hsl(215,15%,55%)" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 10, fill: "hsl(215,15%,55%)" }} axisLine={false} tickLine={false} allowDecimals={false} />
            <Tooltip
              contentStyle={{ fontSize: 11, borderRadius: 8, border: "1px solid hsl(215,20%,88%)", background: "white" }}
              labelStyle={{ fontWeight: 600, marginBottom: 2 }}
            />
            {chartData.some((d) => d.actual !== undefined) && (
              <>
                <ReferenceLine x={formatMonth(forecast.predicted[0]?.month ?? "")} stroke="hsl(215,20%,75%)" strokeDasharray="4 3" label={{ value: "Forecast →", position: "insideTopRight", fontSize: 9, fill: "hsl(215,15%,55%)" }} />
                <Area type="monotone" dataKey="actual" stroke="#3b82f6" strokeWidth={2} fill={`url(#grad-actual-${forecast.productId})`} name="Actual" connectNulls dot={false} />
              </>
            )}
            <Area type="monotone" dataKey="predicted" stroke="#a855f7" strokeWidth={2} strokeDasharray="5 3" fill={`url(#grad-pred-${forecast.productId})`} name="Predicted" connectNulls dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-px bg-[hsl(215,20%,92%)] border-t border-[hsl(215,20%,92%)]">
        <div className="bg-white px-4 py-2.5 text-center">
          <p className="text-[10px] text-[hsl(215,15%,55%)] font-medium">Avg Monthly</p>
          <p className="text-sm font-bold text-[hsl(215,28%,17%)]">{forecast.avgMonthlyQty.toFixed(1)} units</p>
        </div>
        <div className="bg-white px-4 py-2.5 text-center">
          <p className="text-[10px] text-[hsl(215,15%,55%)] font-medium">Q3 Forecast</p>
          <p className="text-sm font-bold text-[hsl(215,28%,17%)]">{totalPredictedQty} units</p>
        </div>
        <div className="bg-white px-4 py-2.5 text-center">
          <p className="text-[10px] text-[hsl(215,15%,55%)] font-medium">Est. Revenue</p>
          <p className="text-sm font-bold text-[hsl(215,28%,17%)]">£{totalPredictedRev.toLocaleString()}</p>
        </div>
      </div>

      {/* Recommendation */}
      <div className="px-4 py-3 bg-[hsl(215,33%,98%)] border-t border-[hsl(215,20%,93%)] flex items-start gap-2">
        <Lightbulb size={13} className="text-amber-500 mt-0.5 flex-shrink-0" />
        <p className="text-xs text-[hsl(215,15%,40%)] leading-relaxed">{forecast.recommendation}</p>
      </div>
    </motion.div>
  );
}

export default function AdminForecasting() {
  const [result, setResult] = useState<ForecastResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generate = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem("scms_auth_token");
      const res = await fetch("/api/forecasting", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error(`Server error: ${res.status}`);
      const data = await res.json();
      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AppLayout>
      <div className="p-6 max-w-7xl mx-auto space-y-6">
        {/* Page header */}
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-8 h-8 rounded-lg bg-violet-500/15 flex items-center justify-center">
                <Sparkles size={16} className="text-violet-500" />
              </div>
              <h1 className="text-xl font-bold text-[hsl(215,28%,17%)]">AI Demand Forecasting</h1>
            </div>
            <p className="text-sm text-[hsl(215,15%,50%)]">
              GPT-powered 3-month demand predictions based on your real order history
            </p>
          </div>
          <button
            onClick={generate}
            disabled={isLoading}
            className="flex items-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-700 disabled:opacity-60 text-white text-sm font-medium rounded-lg transition-colors"
          >
            {isLoading ? (
              <RefreshCw size={14} className="animate-spin" />
            ) : (
              <Sparkles size={14} />
            )}
            {isLoading ? "Analysing data…" : result ? "Regenerate Forecast" : "Generate Forecast"}
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3">
            <AlertCircle size={15} />
            {error}
          </div>
        )}

        {/* Empty / Loading state */}
        {!result && !isLoading && !error && (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-16 h-16 rounded-2xl bg-violet-50 border border-violet-100 flex items-center justify-center mb-4">
              <BarChart3 size={28} className="text-violet-400" />
            </div>
            <h2 className="text-base font-semibold text-[hsl(215,28%,17%)] mb-1">No forecast yet</h2>
            <p className="text-sm text-[hsl(215,15%,55%)] max-w-xs">
              Click <strong>Generate Forecast</strong> to let the AI analyse your order history and predict the next 3 months of demand.
            </p>
          </div>
        )}

        {isLoading && (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <div className="relative">
              <div className="w-14 h-14 rounded-full border-2 border-violet-100 border-t-violet-500 animate-spin" />
              <Sparkles size={18} className="text-violet-500 absolute inset-0 m-auto" />
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-[hsl(215,28%,17%)]">Analysing order history…</p>
              <p className="text-xs text-[hsl(215,15%,55%)] mt-1">The AI is reviewing your data and building predictions</p>
            </div>
          </div>
        )}

        <AnimatePresence>
          {result && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">
              {/* Summary card */}
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-gradient-to-br from-violet-50 to-purple-50 border border-violet-100 rounded-xl p-5 flex items-start gap-3"
              >
                <div className="w-9 h-9 rounded-lg bg-violet-500/15 flex items-center justify-center flex-shrink-0">
                  <CheckCircle2 size={18} className="text-violet-600" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-violet-700 uppercase tracking-wider mb-1">Executive Summary</p>
                  <p className="text-sm text-[hsl(215,20%,28%)] leading-relaxed">{result.summary}</p>
                  <p className="text-[10px] text-[hsl(215,15%,55%)] mt-2">
                    Generated {new Date(result.generatedAt).toLocaleString()}
                  </p>
                </div>
              </motion.div>

              {/* Product grid */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
                {result.forecasts.map((f, i) => (
                  <ForecastCard key={f.productId} forecast={f} index={i} />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AppLayout>
  );
}
