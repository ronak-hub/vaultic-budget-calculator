import { API_BASE_URL } from "./config";

export const api = {
  getUser() {
    const user = localStorage.getItem("user");
    return user ? JSON.parse(user) : null;
  },

  async getExpenses(userId: number) {
    const response = await fetch(
      `${API_BASE_URL}/api/expenses/${userId}`
    );

    return response.json();
  },

  async getAnalytics(userId: number) {
    const response = await fetch(
      `${API_BASE_URL}/api/analytics/${userId}`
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
      `${API_BASE_URL}/api/expenses`,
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