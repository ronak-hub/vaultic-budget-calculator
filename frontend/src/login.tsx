import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { API_BASE_URL } from "./services/config";

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [error, setError] =
    useState("");

  const login = async () => {
    setError("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/auth/login`,
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            email,
            password,
          }),
        }
      );

      const result =
        await response.json();

      if (
        result.status === "success"
      ) {
        localStorage.setItem(
          "token",
          result.access_token
        );

        localStorage.setItem(
          "user",
          JSON.stringify(
            result.user
          )
        );

        navigate(
          "/dashboard"
        );
      } else {
        setError(
          result.message
        );
      }
    } catch {
      setError(
        "Login failed"
      );
    }
  };

  return (
    <div className="min-h-screen bg-[#0d0d0d] flex items-center justify-center text-white">
      <div className="w-full max-w-md border border-white/10 rounded-xl p-8">

        <h1 className="text-4xl font-bold text-center text-[#FF4500] mb-8">
          Vaultic
        </h1>

        <div className="space-y-4">

          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) =>
              setEmail(
                e.target.value
              )
            }
            className="w-full bg-black border border-white/10 rounded-lg p-3"
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) =>
              setPassword(
                e.target.value
              )
            }
            className="w-full bg-black border border-white/10 rounded-lg p-3"
          />

          {error && (
            <p className="text-red-500">
              {error}
            </p>
          )}

          <button
            onClick={login}
            className="w-full bg-[#FF4500] p-3 rounded-lg font-semibold"
          >
            Login
          </button>

          <p className="text-center text-gray-400">
            Don't have an account?
            {" "}
            <Link
              to="/register"
              className="text-[#FF4500]"
            >
              Register
            </Link>
          </p>

        </div>

      </div>
    </div>
  );
}