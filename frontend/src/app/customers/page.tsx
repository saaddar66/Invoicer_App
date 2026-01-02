"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface Customer {
  id: string;
  name: string;
  contact?: string;
  email?: string;
  address?: string;
}

export default function CustomersPage() {
  const router = useRouter();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    contact: "",
    email: "",
    address: "",
  });
  const [creating, setCreating] = useState(false);
  const [editingCustomerId, setEditingCustomerId] = useState<string | null>(null);
  const [editingCustomerData, setEditingCustomerData] = useState({
    name: "",
    contact: "",
    email: "",
    address: "",
  });
  const [updatingCustomer, setUpdatingCustomer] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const loadCustomers = async () => {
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
              customers {
                id
                name
                contact
                email
                address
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

      setCustomers(result.data.customers);
    } catch (e) {
      console.error("Failed to load customers:", e);
    } finally {
      setLoading(false);
    }
  };

  const handleEditCustomer = (customer: Customer) => {
    setEditingCustomerId(customer.id);
    setEditingCustomerData({
      name: customer.name || "",
      contact: customer.contact || "",
      email: customer.email || "",
      address: customer.address || "",
    });
  };

  const cancelEditCustomer = () => {
    setEditingCustomerId(null);
    setEditingCustomerData({ name: "", contact: "", email: "", address: "" });
  };

  const submitCustomerUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCustomerId) return;

    setUpdatingCustomer(true);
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
            mutation UpdateCustomer($id: ID!, $input: UpdateCustomerInput!) {
              updateCustomer(id: $id, input: $input) {
                id
                name
                contact
                email
                address
              }
            }
          `,
          variables: {
            id: editingCustomerId,
            input: {
              name: editingCustomerData.name,
              contact: editingCustomerData.contact || undefined,
              email: editingCustomerData.email || undefined,
              address: editingCustomerData.address || undefined,
            },
          },
        }),
      });

      const result = await res.json();
      if (result.errors) {
        console.error(result.errors);
        setStatusMessage({ type: "error", text: result.errors[0].message || "Failed to update customer" });
        return;
      }

      cancelEditCustomer();
      setStatusMessage({ type: "success", text: "Customer updated successfully" });
      loadCustomers();
    } catch (error) {
      console.error("Failed to update customer:", error);
      setStatusMessage({ type: "error", text: "Failed to update customer" });
    } finally {
      setUpdatingCustomer(false);
    }
  };

  const createCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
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
            mutation CreateCustomer($input: CreateCustomerInput!) {
              createCustomer(input: $input) {
                id
                name
                contact
                email
                address
              }
            }
          `,
          variables: {
            input: {
              name: formData.name,
              contact: formData.contact || undefined,
              email: formData.email || undefined,
              address: formData.address || undefined,
            },
          },
        }),
      });

      const result = await res.json();

      if (result.errors) {
        console.error(result.errors);
        setStatusMessage({ type: "error", text: result.errors[0].message || "Failed to create customer" });
        return;
      }

      // Reset form and reload customers
      setFormData({ name: "", contact: "", email: "", address: "" });
      setShowForm(false);
      setStatusMessage({ type: "success", text: "Customer created successfully" });
      loadCustomers();
    } catch (e) {
      console.error("Failed to create customer:", e);
      setStatusMessage({ type: "error", text: "Failed to create customer" });
    } finally {
      setCreating(false);
    }
  };

  const deleteCustomer = async (id: string) => {
    setStatusMessage(null);
    await fetch("http://localhost:4000/graphql", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({
        query: `
          mutation DeleteCustomer($id: ID!) {
            removeCustomer(id: $id)
          }
        `,
        variables: { id },
      }),
    });

    setStatusMessage({ type: "success", text: "Customer deleted successfully" });
    loadCustomers();
  };

  useEffect(() => {
    loadCustomers();
  }, []);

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

  return (
    <div className="p-6 space-y-4">
      <Link
        href="/dashboard"
        className="text-blue-600 hover:underline mb-4 inline-block"
      >
        ← Back to Dashboard
      </Link>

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

      {/* Add Customer Section */}
      <div className="mb-6">
        <button
          onClick={() => setShowForm(!showForm)}
          className="mb-4 bg-green-500 text-white px-4 py-2 rounded font-semibold shadow hover:bg-green-600 transition"
        >
          {showForm ? "Cancel" : "+ Add New Customer"}
        </button>

        {showForm && (
          <form
            onSubmit={createCustomer}
            className="bg-white border border-gray-200 rounded shadow p-4 mb-4 max-w-md"
          >
            <h3 className="text-lg font-semibold mb-4 text-black">Create New Customer</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded px-3 py-2 text-black focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder:text-gray-400"
                  placeholder="Customer name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Contact (Phone)
                </label>
                <input
                  type="text"
                  value={formData.contact}
                  onChange={(e) =>
                    setFormData({ ...formData, contact: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded px-3 py-2 text-black focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder:text-gray-400"
                  placeholder="Phone number (optional)"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded px-3 py-2 text-black focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder:text-gray-400"
                  placeholder="Email address (optional)"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Address
                </label>
                <textarea
                  value={formData.address}
                  onChange={(e) =>
                    setFormData({ ...formData, address: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded px-3 py-2 text-black focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder:text-gray-400"
                  placeholder="Address (optional)"
                  rows={3}
                />
              </div>
              <button
                type="submit"
                disabled={creating}
                className="w-full bg-blue-600 text-white px-4 py-2 rounded font-semibold shadow hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {creating ? "Creating..." : "Create Customer"}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Customers Grid */}
      {customers.length === 0 ? (
        <p className="text-lg">No customers found.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {customers.map((customer) => (
        <div
          key={customer.id}
          className="p-4 bg-blue-600 text-white rounded shadow flex flex-col gap-2"
        >
          <h2 
            className="text-sm font-semibold cursor-pointer hover:underline"
            onClick={() => router.push(`/dashboard/customers/${customer.id}`)}
          >
            {customer.name}
          </h2>

          {customer.contact && (
            <p className="text-md">Phone: {customer.contact}</p>
          )}

          {customer.email && (
            <p className="text-md">Email: {customer.email}</p>
          )}

          {customer.address && (
            <p className="text-md text-xs">Address: {customer.address}</p>
          )}

          <button
            className="bg-green-500 text-white px-3 py-1 rounded font-semibold shadow hover:bg-green-600"
            onClick={() => router.push(`/dashboard/customers/${customer.id}`)}
          >
            View Details
          </button>

          {editingCustomerId === customer.id ? (
            <form onSubmit={submitCustomerUpdate} className="space-y-2 text-gray-900 bg-white rounded p-3">
              <div>
                <label className="block text-xs font-semibold mb-1 text-gray-700">Name</label>
                <input
                  type="text"
                  value={editingCustomerData.name}
                  onChange={(e) =>
                    setEditingCustomerData({ ...editingCustomerData, name: e.target.value })
                  }
                  className="w-full border rounded px-2 py-1 text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1 text-gray-700">Contact</label>
                <input
                  type="text"
                  value={editingCustomerData.contact}
                  onChange={(e) =>
                    setEditingCustomerData({ ...editingCustomerData, contact: e.target.value })
                  }
                  className="w-full border rounded px-2 py-1 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1 text-gray-700">Email</label>
                <input
                  type="email"
                  value={editingCustomerData.email}
                  onChange={(e) =>
                    setEditingCustomerData({ ...editingCustomerData, email: e.target.value })
                  }
                  className="w-full border rounded px-2 py-1 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1 text-gray-700">Address</label>
                <textarea
                  value={editingCustomerData.address}
                  onChange={(e) =>
                    setEditingCustomerData({ ...editingCustomerData, address: e.target.value })
                  }
                  className="w-full border rounded px-2 py-1 text-sm"
                  rows={2}
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={updatingCustomer}
                  className="flex-1 bg-blue-600 text-white px-2 py-1 rounded text-sm font-semibold hover:bg-blue-700 disabled:opacity-60"
                >
                  {updatingCustomer ? "Saving..." : "Save"}
                </button>
                <button
                  type="button"
                  onClick={cancelEditCustomer}
                  className="flex-1 bg-gray-500 text-white px-2 py-1 rounded text-sm font-semibold hover:bg-gray-600"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <>
              <button
                className="bg-white text-blue-600 px-3 py-1 rounded font-semibold shadow hover:bg-gray-100"
                onClick={() => handleEditCustomer(customer)}
              >
                Update
              </button>

              <button
                className="bg-red-500 text-white px-3 py-1 rounded font-semibold shadow hover:bg-red-600"
                onClick={() => deleteCustomer(customer.id)}
              >
                Delete
              </button>
            </>
          )}
        </div>
      ))}
        </div>
      )}
    </div>
  );
}
