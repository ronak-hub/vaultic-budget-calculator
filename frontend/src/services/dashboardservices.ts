const API =
  "http://127.0.0.1:8000";


// =====================================
// FETCH BUDGET
// =====================================

export async function fetchBudgetData(
  userId: number,
  monthlyIncome: number
) {

  const res = await fetch(
    `${API}/api/calculate-budget`,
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
    `${API}/api/analytics/${userId}`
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
    `${API}/api/category-summary/${userId}`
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
    `${API}/api/monthly-trend/${userId}`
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
    `${API}/api/prediction/${userId}`
  );

  return await res.json();
}
