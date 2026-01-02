"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";

interface User {
  id: string;
  email: string;
  name?: string;
  role?: string;
}

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editingCurrentUser, setEditingCurrentUser] = useState(false);
  const [editFormData, setEditFormData] = useState({
    email: "",
    name: "",
    password: "",
    confirmPassword: "",
  });
  const [updating, setUpdating] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const loadUsers = async () => {
    try {
      const res = await fetch("http://localhost:4000/graphql", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          query: `
            query {
              users {
                id
                email
                name
                role
              }
            }
          `,
        }),
      });

      const result = await res.json();

      if (result.errors) {
        console.error(result.errors);
        throw new Error("GraphQL error");
      }

      setUsers(result.data.users);
      
      // Set first user as current user (in production, get from auth session)
      if (result.data.users && result.data.users.length > 0) {
        setCurrentUser(result.data.users[0]);
      }
    } catch (e) {
      console.error("Failed to load users:", e);
    } finally {
      setLoading(false);
    }
  };

  const startEdit = (user: User) => {
    setEditingUser(user);
    setEditFormData({
      email: user.email,
      name: "",
      password: "",
      confirmPassword: "",
    });
  };

  const startEditCurrentUser = () => {
    if (currentUser) {
      setEditingCurrentUser(true);
      setEditFormData({
        email: currentUser.email,
        name: currentUser.name || "",
        password: "",
        confirmPassword: "",
      });
    }
  };

  const cancelEdit = () => {
    setEditingUser(null);
    setEditFormData({ email: "", name: "", password: "", confirmPassword: "" });
  };

  const cancelEditCurrentUser = () => {
    setEditingCurrentUser(false);
    if (currentUser) {
      setEditFormData({
        email: currentUser.email,
        name: currentUser.name || "",
        password: "",
        confirmPassword: "",
      });
    }
  };

  const updateUser = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    setUpdating(true);
    setStatusMessage(null);
    try {
      const res = await fetch("http://localhost:4000/graphql", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          query: `
            mutation UpdateUser($id: ID!, $input: UpdateUserInput!) {
              updateUser(id: $id, input: $input) {
                id
                email
                name
                role
              }
            }
          `,
          variables: {
            id: editingUser.id,
            input: {
              email: editFormData.email,
            },
          },
        }),
      });

      const result = await res.json();

      if (result.errors) {
        console.error(result.errors);
        setStatusMessage({ type: "error", text: result.errors[0].message || "Failed to update user" });
        return;
      }

      cancelEdit();
      setStatusMessage({ type: "success", text: "User updated successfully" });
      loadUsers();
    } catch (e) {
      console.error("Failed to update user:", e);
      setStatusMessage({ type: "error", text: "Failed to update user" });
    } finally {
      setUpdating(false);
    }
  };

  const deleteUser = async (id: string) => {
    if (!confirm("Are you sure you want to delete this user?")) {
      return;
    }

    try {
      setStatusMessage(null);
      const res = await fetch("http://localhost:4000/graphql", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          query: `
            mutation DeleteUser($id: ID!) {
              removeUser(id: $id)
            }
          `,
          variables: { id },
        }),
      });

      const result = await res.json();

      if (result.errors) {
        console.error(result.errors);
        setStatusMessage({ type: "error", text: result.errors[0].message || "Failed to delete user" });
        return;
      }

      setStatusMessage({ type: "success", text: "User deleted successfully" });
      loadUsers();
    } catch (e) {
      console.error("Failed to delete user:", e);
      setStatusMessage({ type: "error", text: "Failed to delete user" });
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const filteredUsers = useMemo(() => {
    if (!searchTerm.trim()) return users;
    return users.filter((u) =>
      u.email.toLowerCase().includes(searchTerm.trim().toLowerCase())
    );
  }, [users, searchTerm]);

  if (loading) {
    return (
      <div className="p-6">
        <Link
          href="/dashboard"
          className="text-blue-600 hover:underline mb-4 inline-block"
        >
          ← Back to Dashboard
        </Link>
        <p>Loading...</p>
      </div>
    );
  }

  if (users.length === 0) {
    return (
      <div className="p-6">
        <Link
          href="/dashboard"
          className="text-blue-600 hover:underline mb-4 inline-block"
        >
          ← Back to Dashboard
        </Link>
        <p className="text-lg">No users found.</p>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <Link
          href="/dashboard"
          className="text-blue-600 hover:underline inline-flex items-center gap-1 font-medium"
        >
          ← Back to Dashboard
        </Link>
        <input
          type="text"
          placeholder="Search by email"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full sm:w-72 border rounded px-3 py-2 text-sm"
        />
      </div>

      {statusMessage && (
        <div
          className={`rounded border px-3 py-2 text-sm ${
            statusMessage.type === "error"
              ? "border-red-200 bg-red-50 text-red-700"
              : "border-green-200 bg-green-50 text-green-700"
          }`}
        >
          {statusMessage.text}
        </div>
      )}

      <div className="overflow-x-auto bg-white rounded shadow">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Email
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Name
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Role
              </th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredUsers.map((user) => (
              <tr key={user.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm text-gray-900">
                  {editingUser?.id === user.id ? (
                    <input
                      type="email"
                      required
                      value={editFormData.email}
                      onChange={(e) =>
                        setEditFormData({ ...editFormData, email: e.target.value })
                      }
                      className="w-full border rounded px-2 py-1 text-sm"
                    />
                  ) : (
                    user.email
                  )}
                </td>
                <td className="px-4 py-3 text-sm text-gray-700">
                  {user.name || "—"}
                </td>
                <td className="px-4 py-3 text-sm text-gray-700">
                  {user.role || "—"}
                </td>
                <td className="px-4 py-3 text-sm text-right space-x-2 whitespace-nowrap">
                  {editingUser?.id === user.id ? (
                    <>
                      <button
                        onClick={updateUser}
                        disabled={updating}
                        className="inline-flex items-center px-3 py-1 rounded bg-green-600 text-white hover:bg-green-700 disabled:opacity-60"
                      >
                        {updating ? "Saving..." : "Save"}
                      </button>
                      <button
                        onClick={cancelEdit}
                        className="inline-flex items-center px-3 py-1 rounded bg-gray-500 text-white hover:bg-gray-600"
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => startEdit(user)}
                        className="inline-flex items-center px-3 py-1 rounded bg-blue-600 text-white hover:bg-blue-700"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => deleteUser(user.id)}
                        className="inline-flex items-center px-3 py-1 rounded bg-red-600 text-white hover:bg-red-700"
                      >
                        Delete
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}

            {filteredUsers.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-sm text-gray-500">
                  No users match this email.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
