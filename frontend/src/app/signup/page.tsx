"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { api } from "@/lib/api";

// 1️⃣ Zod schema for validation, now includes role
const signupSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["ADMIN", "LIBRARIAN", "MEMBER"], "Role must be ADMIN, LIBRARIAN, or MEMBER"),
});

type SignupFormData = z.infer<typeof signupSchema>;

export default function SignupPage() {
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupFormData>({
    resolver: zodResolver(signupSchema),
  });

  const onSubmit = async (data: SignupFormData) => {
    setLoading(true);
    setFormError(null);
    setFormSuccess(null);
    try {
      const SIGNUP_MUTATION = `
        mutation Signup($input: SignupInput!) {
          signup(input: $input) {
            id
            name
            email
            role
          }
        }
      `;

      const result = await api.post("/graphql", {
        query: SIGNUP_MUTATION,
        variables: { input: data },
      });

      if (result.data.errors) {
        console.error(result.data.errors);
        setFormError(result.data.errors[0].message || "Signup failed!");
        return;
      }

      setFormSuccess("Signup successful! You can now login.");
      window.location.href = "/login";
    } catch (err: any) {
      console.error(err);
      const errorMessage = err.response?.data?.errors?.[0]?.message || 
                          err.message || 
                          "Signup failed!";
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
          Create Your Account
        </h1>
        {formError && (
          <div className="rounded border border-red-200 bg-red-50 text-red-700 text-sm px-3 py-2">
            {formError}
          </div>
        )}
        {formSuccess && (
          <div className="rounded border border-green-200 bg-green-50 text-green-700 text-sm px-3 py-2">
            {formSuccess}
          </div>
        )}

        {/* Name */}
        <div className="flex flex-col">
          <input
            type="text"
            placeholder="Full Name"
            className="border p-2 rounded-md dark:bg-zinc-800 dark:text-white"
            {...register("name")}
          />
          {errors.name && (
            <span className="text-red-500 text-sm">{errors.name.message}</span>
          )}
        </div>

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

        {/* Role */}
        <div className="flex flex-col">
          <select
            className="border p-2 rounded-md dark:bg-zinc-800 dark:text-white"
            {...register("role")}
          >
            <option value="ADMIN">Admin</option>
            <option value="LIBRARIAN">Librarian</option>
            <option value="MEMBER">Member</option>
          </select>
          {errors.role && (
            <span className="text-red-500 text-sm">{errors.role.message}</span>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white p-2 rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50"
        >
          {loading ? "Signing up..." : "Sign Up"}
        </button>

        <p className="text-center text-sm text-zinc-500 dark:text-zinc-400">
          Already have an account?{" "}
          <a href="/login" className="text-blue-600 hover:underline">
            Login
          </a>
        </p>
      </form>
    </div>
  );
}
