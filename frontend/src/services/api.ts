const API = "http://127.0.0.1:8000";

export const api = {
  getUser() {
    const user = localStorage.getItem("user");
    return user ? JSON.parse(user) : null;
  },

  async getExpenses(userId: number) {
    const response = await fetch(
      `${API}/api/expenses/${userId}`
    );

    return response.json();
  },

  async getAnalytics(userId: number) {
    const response = await fetch(
      `${API}/api/analytics/${userId}`
    );

    return response.json();
  },

  async addExpense(data: {
    user_id: number;
    title: string;
    amount: number;
    category: string;
  }) {
    const response = await fetch(
      `${API}/api/expenses`,
      {
        method: "POST",
        headers: {
          "Content-Type":
            "application/json",
        },
        body: JSON.stringify(data),
      }
    );

    return response.json();
  },
};