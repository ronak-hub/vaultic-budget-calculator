import { API_BASE_URL } from "./config";


// =====================================
// FETCH BUDGET
// =====================================

export async function fetchBudgetData(
  userId: number,
  monthlyIncome: number
) {

  const res = await fetch(
    `${API_BASE_URL}/api/calculate-budget`,
    {
      method: "POST",

      headers: {
        "Content-Type":
          "application/json",
      },

      body: JSON.stringify({

        user_id: userId,

        monthly_income:
          monthlyIncome,

      }),
    }
  );

  return await res.json();
}


// =====================================
// FETCH ANALYTICS
// =====================================

export async function fetchAnalytics(
  userId: number
) {

  const res = await fetch(
    `${API_BASE_URL}/api/analytics/${userId}`
  );

  return await res.json();
}


// =====================================
// CATEGORY SUMMARY
// =====================================

export async function fetchCategorySummary(
  userId: number
) {

  const res = await fetch(
    `${API_BASE_URL}/api/category-summary/${userId}`
  );

  return await res.json();
}


// =====================================
// MONTHLY TREND
// =====================================

export async function fetchMonthlyTrend(
  userId: number
) {

  const res = await fetch(
    `${API_BASE_URL}/api/monthly-trend/${userId}`
  );

  return await res.json();
}


// =====================================
// AI PREDICTION
// =====================================

export async function fetchPrediction(
  userId: number
) {

  const res = await fetch(
    `${API_BASE_URL}/api/prediction/${userId}`
  );

  return await res.json();
}
