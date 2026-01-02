"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

// 1️⃣ Zod schema for login validation
const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // 2️⃣ React Hook Form setup
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  // 3️⃣ Form submission
  const onSubmit = async (data: LoginFormData) => {
    setLoading(true);
    setFormError(null);
    try {
      const redirectPath = searchParams.get("redirect") || "/dashboard";

      const LOGIN_MUTATION = `
        mutation Login($input: LoginInput!) {
          login(input: $input) {
            accessToken
            user {
              id
              email
              name
              role
            }
          }
        }
      `;

      const result = await api.post("/graphql", {
        query: LOGIN_MUTATION,
        variables: {
          input: {
            email: data.email,
            password: data.password,
          },
        },
      });

      if (result.data.errors) {
        throw new Error(result.data.errors[0].message || "Login failed!");
      }

      // If backend sets httpOnly cookie, great. If not, fall back to client cookie so middleware sees it.
      const token = result.data?.data?.login?.accessToken;
      if (token) {
        document.cookie = `token=${token}; path=/; SameSite=Lax`;
      }

      // Login successful - cookie is automatically set by backend
      await router.replace(redirectPath);
      router.refresh(); // ensure middleware sees fresh auth cookie
    } catch (err: any) {
      console.error("Login error:", err);
      console.error("Error response:", err.response?.data);
      let errorMessage = "Login failed!";
      if (err.response?.data) {
        if (err.response.data.errors && err.response.data.errors.length > 0) {
          errorMessage = err.response.data.errors[0].message || errorMessage;
        } else if (err.response.data.message) {
          errorMessage = err.response.data.message;
        } else if (err.response.data.error) {
          errorMessage = typeof err.response.data.error === "string"
            ? err.response.data.error
            : err.response.data.error.message || errorMessage;
        }
      } else if (err.message) {
        errorMessage = err.message;
      }
      setFormError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-black font-sans p-4">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="w-full max-w-md bg-white dark:bg-zinc-900 rounded-lg p-8 shadow-lg space-y-4"
      >
        <h1 className="text-2xl font-bold text-black dark:text-white text-center">
          Login to Your Account
        </h1>
        {formError && (
          <div className="rounded border border-red-200 bg-red-50 text-red-700 text-sm px-3 py-2">
            {formError}
          </div>
        )}

        {/* Email */}
        <div className="flex flex-col">
          <input
            type="email"
            placeholder="Email"
            className="border p-2 rounded-md dark:bg-zinc-800 dark:text-white"
            {...register("email")}
          />
          {errors.email && (
            <span className="text-red-500 text-sm">{errors.email.message}</span>
          )}
        </div>

        {/* Password */}
        <div className="flex flex-col">
          <input
            type="password"
            placeholder="Password"
            className="border p-2 rounded-md dark:bg-zinc-800 dark:text-white"
            {...register("password")}
          />
          {errors.password && (
            <span className="text-red-500 text-sm">{errors.password.message}</span>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white p-2 rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50"
        >
          {loading ? "Logging in..." : "Login"}
        </button>

        <p className="text-center text-sm text-zinc-500 dark:text-zinc-400">
          Don't have an account?{" "}
          <a href="/signup" className="text-blue-600 hover:underline">
            Sign Up
          </a>
        </p>
      </form>
    </div>
  );
}
