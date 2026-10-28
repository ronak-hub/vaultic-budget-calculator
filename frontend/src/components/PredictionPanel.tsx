import { useEffect, useState } from "react";
import { API_BASE_URL } from "../services/config";

interface PredictionData {

  prediction_metrics: {
    predicted_daily_spend: number;
    predicted_monthly_spend: number;
    expected_savings: number;
  };

  forecast_metrics: {
    months_required: number;
    years_remaining: number;
    target_exit_date: string;
  };

  ai_anomaly_insight: {
    risk_score: number;
    burn_anomaly_detected: boolean;
    confidence_interval: number;
    nudge_string: string;
  };
}

export default function PredictionPanel() {

  const [data, setData] =
    useState<PredictionData | null>(null);

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {

    const user = localStorage.getItem("user");

    if (!user) return;

    const userId = JSON.parse(user).id;

    const fetchPrediction = async () => {

      try {

        setLoading(true);

        const res = await fetch(
          `${API_BASE_URL}/api/calculate-budget`,
          {
            method: "POST",

            headers: {
              "Content-Type": "application/json"
            },

            body: JSON.stringify({
              user_id: userId,

              // temporary income value
              // later connect from slider/global state
              monthly_income: 50000
            })
          }
        );

        const result = await res.json();

        setData(result.data);

      } catch (err) {

        console.error(
          "Prediction error:",
          err
        );

      } finally {

        setLoading(false);
      }
    };

    fetchPrediction();

  }, []);

  if (loading) {

    return (
      <div className="text-white">
        Loading AI telemetry...
      </div>
    );
  }

  return (

    <div className="space-y-6">

      {/* ===================================== */}
      {/* PHASE 3 TELEMETRY BANNER */}
      {/* ===================================== */}

      <div className="
        bg-[#0a0a0a]
        border
        border-white/10
        border-l-4
        border-l-[#FF4500]
        rounded-2xl
        p-6
      ">

        <h2 className="
          text-2xl
          font-bold
          tracking-wide
          text-white
        ">

          Neural Forecast:

          <span className="
            text-[#FF4500]
            ml-2
          ">

            Exit Gate locked for {
              data?.forecast_metrics
                .target_exit_date
            }

          </span>

        </h2>

        <p className="
          text-gray-400
          mt-2
        ">

          Financial independence projection:
          {" "}
          {
            data?.forecast_metrics
              .years_remaining
          }
          {" "}
          years remaining

        </p>

        {/* =============================== */}
        {/* AI WARNING */}
        {/* =============================== */}

        {
          data?.ai_anomaly_insight
            ?.burn_anomaly_detected && (

            <div className="
              mt-5
              bg-orange-500/10
              border
              border-orange-500/20
              rounded-xl
              p-4
            ">

              <p className="
                text-orange-400
                font-medium
              ">

                {
                  data.ai_anomaly_insight
                    .nudge_string
                }

              </p>

            </div>
          )
        }

      </div>

      {/* ===================================== */}
      {/* METRIC CARDS */}
      {/* ===================================== */}

      <div className="
        grid
        grid-cols-1
        md:grid-cols-3
        gap-4
      ">

        {/* DAILY */}

        <div className="
          bg-[#111]
          p-5
          rounded-xl
          border
          border-white/10
        ">

          <p className="text-gray-400">
            Daily Spend Prediction
          </p>

          <h2 className="
            text-2xl
            font-bold
            text-orange-400
          ">

            ₹{
              data?.prediction_metrics
                .predicted_daily_spend
                  ?.toLocaleString("en-IN")
            }

          </h2>

        </div>

        {/* MONTHLY */}

        <div className="
          bg-[#111]
          p-5
          rounded-xl
          border
          border-white/10
        ">

          <p className="text-gray-400">
            Monthly Spend Prediction
          </p>

          <h2 className="
            text-2xl
            font-bold
            text-red-400
          ">

            ₹{
              data?.prediction_metrics
                .predicted_monthly_spend
                  ?.toLocaleString("en-IN")
            }

          </h2>

        </div>

        {/* SAVINGS */}

        <div className="
          bg-[#111]
          p-5
          rounded-xl
          border
          border-white/10
        ">

          <p className="text-gray-400">
            Expected Savings
          </p>

          <h2 className="
            text-2xl
            font-bold
            text-green-400
          ">

            ₹{
              data?.prediction_metrics
                .expected_savings
                  ?.toLocaleString("en-IN")
            }

          </h2>

        </div>

      </div>

      {/* ===================================== */}
      {/* AI ANALYTICS */}
      {/* ===================================== */}

      <div className="
        grid
        grid-cols-1
        md:grid-cols-2
        gap-4
      ">

        {/* RISK SCORE */}

        <div className="
          bg-[#111]
          p-5
          rounded-xl
          border
          border-white/10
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
              data?.ai_anomaly_insight
                .risk_score
            }%

          </h2>

        </div>

        {/* CONFIDENCE */}

        <div className="
          bg-[#111]
          p-5
          rounded-xl
          border
          border-white/10
        ">

          <p className="text-gray-400">
            AI Confidence Interval
          </p>

          <h2 className="
            text-3xl
            font-bold
            text-cyan-400
          ">

            {
              (
                data?.ai_anomaly_insight
                  .confidence_interval || 0
              ) * 100
            }%

          </h2>

        </div>

      </div>

    </div>
  );
}
