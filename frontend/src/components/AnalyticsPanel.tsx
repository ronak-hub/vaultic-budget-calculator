import { useEffect, useState } from "react";
import { API_BASE_URL } from "../services/config";

import {
  PieChart,
  Pie,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

import { useFinanceStore }
from "../store/useFinanceStore";

const COLORS = [
  "#FF4500",
  "#00C49F",
  "#FFBB28",
  "#0088FE",
  "#A855F7",
  "#14B8A6",
];

interface CategoryData {
  name: string;
  value: number;
  fill?: string;
}

interface TrendData {
  date: string;
  amount: number;
  category: string;
}

interface AnalyticsData {
  total_expenses: number;
  expense_count: number;
  average_expense: number;

  highest_expense?: {
    title: string;
    amount: number;
  };
}

export default function AnalyticsPanel() {

  // =====================================
  // GLOBAL STORE
  // =====================================

  const { budgetData } =
    useFinanceStore();

  // =====================================
  // LOCAL STATE
  // =====================================

  const [categoryData, setCategoryData] =
    useState<CategoryData[]>([]);

  const [trendData, setTrendData] =
    useState<TrendData[]>([]);

  const [analytics, setAnalytics] =
    useState<AnalyticsData | null>(null);

  const [loading, setLoading] =
    useState(true);

  // =====================================
  // FETCH ANALYTICS
  // =====================================

  useEffect(() => {

    const user =
      localStorage.getItem("user");

    if (!user) return;

    const userId =
      JSON.parse(user).id;

    const fetchData = async () => {

      try {

        setLoading(true);

        // ============================
        // CATEGORY SUMMARY
        // ============================

        const catRes = await fetch(
          `${API_BASE_URL}/api/category-summary/${userId}`
        );

        const catJson =
          await catRes.json();

        const formattedCategory =
          Object.entries(
            catJson.data || {}
          ).map(([key, value], index) => ({
            name: key,
            value: value as number,
            fill: COLORS[index % COLORS.length],
          }));

        setCategoryData(
          formattedCategory
        );

        // ============================
        // MONTHLY TREND
        // ============================

        const trendRes = await fetch(
          `${API_BASE_URL}/api/monthly-trend/${userId}`
        );

        const trendJson =
          await trendRes.json();

        setTrendData(
          trendJson.data || []
        );

        // ============================
        // ANALYTICS
        // ============================

        const analyticsRes =
          await fetch(
            `${API_BASE_URL}/api/analytics/${userId}`
          );

        const analyticsJson =
          await analyticsRes.json();

        setAnalytics(
          analyticsJson.data
        );

      } catch (error) {

        console.error(
          "Analytics error:",
          error
        );

      } finally {

        setLoading(false);
      }
    };

    fetchData();

  }, []);

  // =====================================
  // LOADING
  // =====================================

  if (loading) {

    return (

      <div className="
        text-white
        text-lg
      ">

        Loading analytics telemetry...

      </div>
    );
  }

  return (

    <div className="space-y-8">

      {/* ================================= */}
      {/* EXPENSE INSIGHT CARDS */}
      {/* ================================= */}

      <div className="
        grid
        grid-cols-1
        md:grid-cols-3
        gap-4
      ">

        {/* TOTAL */}

        <div className="
          bg-[#111]
          p-5
          rounded-xl
          border
          border-white/10
        ">

          <p className="text-gray-400">
            Total Expenses
          </p>

          <h2 className="
            text-2xl
            font-bold
            text-[#FF4500]
          ">

            ₹{
              analytics?.total_expenses
                ?.toLocaleString("en-IN")
            }

          </h2>

        </div>

        {/* AVG */}

        <div className="
          bg-[#111]
          p-5
          rounded-xl
          border
          border-white/10
        ">

          <p className="text-gray-400">
            Average Expense
          </p>

          <h2 className="
            text-2xl
            font-bold
            text-yellow-400
          ">

            ₹{
              analytics?.average_expense
                ?.toLocaleString("en-IN")
            }

          </h2>

        </div>

        {/* COUNT */}

        <div className="
          bg-[#111]
          p-5
          rounded-xl
          border
          border-white/10
        ">

          <p className="text-gray-400">
            Transactions
          </p>

          <h2 className="
            text-2xl
            font-bold
            text-green-400
          ">

            {
              analytics?.expense_count
            }

          </h2>

        </div>

      </div>

      {/* ================================= */}
      {/* AI TELEMETRY */}
      {/* ================================= */}

      {
        budgetData && (

          <div className="
            grid
            grid-cols-1
            md:grid-cols-2
            lg:grid-cols-4
            gap-4
          ">

            {/* RISK SCORE */}

            <div className="
              bg-[#111]
              p-5
              rounded-xl
              border
              border-orange-500/20
            ">

              <p className="text-gray-400">
                Burn Risk Score
              </p>

              <h2 className="
                text-3xl
                font-bold
                text-orange-400
              ">

                {
                  budgetData
                    .ai_anomaly_insight
                    ?.risk_score
                }%

              </h2>

            </div>

            {/* CONFIDENCE */}

            <div className="
              bg-[#111]
              p-5
              rounded-xl
              border
              border-cyan-500/20
            ">

              <p className="text-gray-400">
                AI Confidence
              </p>

              <h2 className="
                text-3xl
                font-bold
                text-cyan-400
              ">

                {
                  (
                    budgetData
                      .ai_anomaly_insight
                      ?.confidence_interval || 0
                  ) * 100
                }%

              </h2>

            </div>

            {/* YEARS */}

            <div className="
              bg-[#111]
              p-5
              rounded-xl
              border
              border-green-500/20
            ">

              <p className="text-gray-400">
                Years Remaining
              </p>

              <h2 className="
                text-3xl
                font-bold
                text-green-400
              ">

                {
                  budgetData
                    .forecast_metrics
                    ?.years_remaining
                }

              </h2>

            </div>

            {/* TARGET POOL */}

            <div className="
              bg-[#111]
              p-5
              rounded-xl
              border
              border-purple-500/20
            ">

              <p className="text-gray-400">
                Freedom Pool
              </p>

              <h2 className="
                text-2xl
                font-bold
                text-purple-400
              ">

                ₹{
                  budgetData
                    .target_financial_freedom_pool
                    ?.toLocaleString("en-IN")
                }

              </h2>

            </div>

          </div>
        )
      }

      {/* ================================= */}
      {/* PIE CHART */}
      {/* ================================= */}

      <div className="
        bg-[#111]
        p-6
        rounded-xl
        border
        border-white/10
      ">

        <h2 className="
          text-xl
          mb-4
          font-bold
        ">

          Category Breakdown

        </h2>

        <ResponsiveContainer
          width="100%"
          height={300}
        >

          <PieChart>

            <Pie
              data={categoryData}
              dataKey="value"
              nameKey="name"
              outerRadius={120}
            />

            <Tooltip />

          </PieChart>

        </ResponsiveContainer>

      </div>

      {/* ================================= */}
      {/* TREND CHART */}
      {/* ================================= */}

      <div className="
        bg-[#111]
        p-6
        rounded-xl
        border
        border-white/10
      ">

        <h2 className="
          text-xl
          mb-4
          font-bold
        ">

          Spending Trend

        </h2>

        <ResponsiveContainer
          width="100%"
          height={300}
        >

          <LineChart data={trendData}>

            <CartesianGrid
              strokeDasharray="3 3"
            />

            <XAxis dataKey="date" />

            <YAxis />

            <Tooltip />

            <Line
              type="monotone"
              dataKey="amount"
              stroke="#FF4500"
              strokeWidth={2}
            />

          </LineChart>

        </ResponsiveContainer>

      </div>

    </div>
  );
}