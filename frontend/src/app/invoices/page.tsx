"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface InvoiceItem {
  id?: string;
  productId: string;
  productName?: string;
  quantity: number;
  price: number;
  total: number;
}

interface Invoice {
  id: string;
  customerId: string;
  customer?: {
    id: string;
    name: string;
    contact?: string;
  };
  date?: string;
  total: number;
  items?: InvoiceItem[];
}

interface Customer {
  id: string;
  name: string;
}

interface Product {
  id: string;
  name: string;
  price: number;
}

export default function InvoicesPage() {
  const router = useRouter();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);
  const [createFormData, setCreateFormData] = useState({
    customerId: "",
    date: new Date().toISOString().split("T")[0],
    items: [] as InvoiceItem[],
  });
  const [editFormData, setEditFormData] = useState({
    customerId: "",
    date: "",
    items: [] as InvoiceItem[],
  });
  const [creating, setCreating] = useState(false);
  const [updating, setUpdating] = useState(false);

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
              }
            }
          `,
        }),
      });

      const result = await res.json();

      if (result.errors) {
        console.error(result.errors);
        return;
      }

      setCustomers(result.data.customers);
    } catch (e) {
      console.error("Failed to load customers:", e);
    }
  };

  const loadProducts = async () => {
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
              products {
                id
                name
                price
              }
            }
          `,
        }),
      });

      const result = await res.json();

      if (result.errors) {
        console.error(result.errors);
        return;
      }

      setProducts(result.data.products);
    } catch (e) {
      console.error("Failed to load products:", e);
    }
  };

  const loadInvoices = async () => {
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
              invoices {
                id
                customerId
                customer {
                  id
                  name
                  contact
                }
                date
                total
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

      // Map invoices and initialize empty items array if not present
      const invoicesWithItems = result.data.invoices.map((invoice: Invoice) => ({
        ...invoice,
        items: invoice.items || [],
      }));

      setInvoices(invoicesWithItems);
    } catch (e) {
      console.error("Failed to load invoices:", e);
    } finally {
      setLoading(false);
    }
  };

  const calculateTotal = (items: InvoiceItem[]): number => {
    return items.reduce((sum, item) => sum + item.total, 0);
  };

  const addItemToCreate = () => {
    setCreateFormData({
      ...createFormData,
      items: [
        ...createFormData.items,
        {
          productId: "",
          quantity: 1,
          price: 0,
          total: 0,
        },
      ],
    });
  };

  const removeItemFromCreate = (index: number) => {
    setCreateFormData({
      ...createFormData,
      items: createFormData.items.filter((_, i) => i !== index),
    });
  };

  const updateCreateItem = (index: number, field: keyof InvoiceItem, value: any) => {
    const newItems = [...createFormData.items];
    const item = { ...newItems[index] };
    
    if (field === "productId") {
      const product = products.find((p) => p.id === value);
      if (product) {
        item.productId = value;
        item.productName = product.name;
        item.price = product.price;
        item.total = item.quantity * item.price;
      }
    } else if (field === "quantity") {
      item.quantity = parseFloat(value) || 1;
      item.total = item.quantity * item.price;
    } else if (field === "price") {
      item.price = parseFloat(value) || 0;
      item.total = item.quantity * item.price;
    }
    
    newItems[index] = item;
    setCreateFormData({ ...createFormData, items: newItems });
  };

  const addItemToEdit = () => {
    setEditFormData({
      ...editFormData,
      items: [
        ...editFormData.items,
        {
          productId: "",
          quantity: 1,
          price: 0,
          total: 0,
        },
      ],
    });
  };

  const removeItemFromEdit = (index: number) => {
    setEditFormData({
      ...editFormData,
      items: editFormData.items.filter((_, i) => i !== index),
    });
  };

  const updateEditItem = (index: number, field: keyof InvoiceItem, value: any) => {
    const newItems = [...editFormData.items];
    const item = { ...newItems[index] };
    
    if (field === "productId") {
      const product = products.find((p) => p.id === value);
      if (product) {
        item.productId = value;
        item.productName = product.name;
        item.price = product.price;
        item.total = item.quantity * item.price;
      }
    } else if (field === "quantity") {
      item.quantity = parseFloat(value) || 1;
      item.total = item.quantity * item.price;
    } else if (field === "price") {
      item.price = parseFloat(value) || 0;
      item.total = item.quantity * item.price;
    }
    
    newItems[index] = item;
    setEditFormData({ ...editFormData, items: newItems });
  };

  const createInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (createFormData.items.length === 0) {
      alert("Please add at least one item to the invoice");
      return;
    }

    setCreating(true);
    try {
      const total = calculateTotal(createFormData.items);
      const res = await fetch("http://localhost:4000/graphql", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          query: `
            mutation CreateInvoice($input: CreateInvoiceInput!) {
              createInvoice(input: $input) {
                id
                customerId
                customer {
                  id
                  name
                  contact
                }
                date
                total
              }
            }
          `,
          variables: {
            input: {
              customerId: createFormData.customerId,
              date: createFormData.date || undefined,
              total: total,
            },
          },
        }),
      });

      const result = await res.json();

      if (result.errors) {
        console.error(result.errors);
        alert(result.errors[0].message || "Failed to create invoice");
        return;
      }

      // Store items locally for the created invoice
      const newInvoice: Invoice = {
        ...result.data.createInvoice,
        items: createFormData.items.map((item) => ({
          productId: item.productId,
          productName: item.productName || products.find(p => p.id === item.productId)?.name || "Product",
          quantity: item.quantity,
          price: item.price,
          total: item.total,
        })),
      };

      // Add the invoice with items directly to state (don't reload to avoid duplicates)
      setInvoices((prev) => [...prev, newInvoice]);

      setCreateFormData({
        customerId: "",
        date: new Date().toISOString().split("T")[0],
        items: [],
      });
      setShowCreateForm(false);
    } catch (e) {
      console.error("Failed to create invoice:", e);
      alert("Failed to create invoice");
    } finally {
      setCreating(false);
    }
  };

  const startEdit = (invoice: Invoice) => {
    setEditingInvoice(invoice);
    setEditFormData({
      customerId: invoice.customerId,
      date: invoice.date ? new Date(invoice.date).toISOString().split("T")[0] : "",
      items: (invoice.items && invoice.items.length > 0) 
        ? invoice.items.map((item) => ({
            id: item.id,
            productId: item.productId,
            productName: item.productName,
            quantity: item.quantity,
            price: item.price,
            total: item.total,
          }))
        : [],
    });
  };

  const cancelEdit = () => {
    setEditingInvoice(null);
    setEditFormData({ customerId: "", date: "", items: [] });
  };

  const updateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingInvoice) return;

    if (editFormData.items.length === 0) {
      alert("Please add at least one item to the invoice");
      return;
    }

    setUpdating(true);
    try {
      const total = calculateTotal(editFormData.items);
      const res = await fetch("http://localhost:4000/graphql", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({
        query: `
          mutation UpdateInvoice($id: ID!, $input: UpdateInvoiceInput!) {
            updateInvoice(id: $id, input: $input) {
              id
              customerId
                customer {
                  id
                  name
                  contact
                }
              date
              total
            }
          }
        `,
          variables: {
            id: editingInvoice.id,
            input: {
              customerId: editFormData.customerId,
              date: editFormData.date || undefined,
              total: total,
            },
          },
      }),
    });

      const result = await res.json();

      if (result.errors) {
        console.error(result.errors);
        alert(result.errors[0].message || "Failed to update invoice");
        return;
      }

      // Store items locally for the updated invoice
      const updatedInvoice: Invoice = {
        ...result.data.updateInvoice,
        items: editFormData.items.map((item) => ({
          productId: item.productId,
          productName: item.productName || products.find(p => p.id === item.productId)?.name || "Product",
          quantity: item.quantity,
          price: item.price,
          total: item.total,
        })),
      };

      cancelEdit();
      
      // Update the invoice in state with items (don't reload to avoid losing items)
      setInvoices((prev) =>
        prev.map((inv) => (inv.id === updatedInvoice.id ? updatedInvoice : inv))
      );
    } catch (e) {
      console.error("Failed to update invoice:", e);
      alert("Failed to update invoice");
    } finally {
      setUpdating(false);
    }
  };

  const deleteInvoice = async (id: string) => {
    if (!confirm("Are you sure you want to delete this invoice?")) {
      return;
    }

    try {
      const res = await fetch("http://localhost:4000/graphql", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({
        query: `
          mutation DeleteInvoice($id: ID!) {
            removeInvoice(id: $id)
          }
        `,
        variables: { id },
      }),
    });

      const result = await res.json();

      if (result.errors) {
        console.error(result.errors);
        alert(result.errors[0].message || "Failed to delete invoice");
        return;
      }

    loadInvoices();
    } catch (e) {
      console.error("Failed to delete invoice:", e);
      alert("Failed to delete invoice");
    }
  };

  useEffect(() => {
    loadCustomers();
    loadProducts();
    loadInvoices();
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
    <div className="p-6">
      <Link
        href="/dashboard"
        className="text-blue-600 hover:underline mb-4 inline-block"
      >
        ← Back to Dashboard
      </Link>

      {/* Add Invoice Section */}
      <div className="mb-6">
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="mb-4 bg-green-500 text-white px-4 py-2 rounded font-semibold shadow hover:bg-green-600 transition"
        >
          {showCreateForm ? "Cancel" : "+ Create New Invoice"}
        </button>

        {showCreateForm && (
          <form
            onSubmit={createInvoice}
            className="bg-white border border-gray-200 rounded shadow p-4 mb-4 max-w-md"
          >
            <h3 className="text-lg font-semibold mb-4 text-black">
              Create New Invoice
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Customer <span className="text-red-500">*</span>
                </label>
                <select
                  required
                  value={createFormData.customerId}
                  onChange={(e) =>
                    setCreateFormData({
                      ...createFormData,
                      customerId: e.target.value,
                    })
                  }
                  className="w-full border border-gray-300 rounded px-3 py-2 text-black focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select a customer</option>
                  {customers.map((customer) => (
                    <option key={customer.id} value={customer.id}>
                      {customer.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date
                </label>
                <input
                  type="date"
                  value={createFormData.date}
                  onChange={(e) =>
                    setCreateFormData({
                      ...createFormData,
                      date: e.target.value,
                    })
                  }
                  className="w-full border border-gray-300 rounded px-3 py-2 text-black focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder:text-gray-400"
                />
              </div>
              
              {/* Invoice Items */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Items <span className="text-red-500">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={addItemToCreate}
                    className="text-sm bg-green-500 text-white px-2 py-1 rounded hover:bg-green-600"
                  >
                    + Add Item
                  </button>
                </div>
                {createFormData.items.length === 0 ? (
                  <p className="text-sm text-gray-500 mb-2">No items added yet</p>
                ) : (
                  <div className="space-y-2 mb-2">
                    {createFormData.items.map((item, index) => (
                      <div
                        key={index}
                        className="border border-gray-300 rounded p-2 bg-gray-50"
                      >
                        <div className="flex justify-between items-start mb-2">
                          <span className="text-sm font-medium">Item {index + 1}</span>
                          <button
                            type="button"
                            onClick={() => removeItemFromCreate(index)}
                            className="text-red-500 hover:text-red-700 text-sm"
                          >
                            Remove
                          </button>
                        </div>
                        <div className="space-y-2">
                          <div>
                            <label className="block text-xs text-gray-600 mb-1">
                              Product
                            </label>
                            <select
                              required
                              value={item.productId}
                              onChange={(e) =>
                                updateCreateItem(index, "productId", e.target.value)
                              }
                              className="w-full border border-gray-300 rounded px-2 py-1 text-sm text-black"
                            >
                              <option value="">Select product</option>
                              {products.map((product) => (
                                <option key={product.id} value={product.id}>
                                  {product.name} - ${product.price.toFixed(2)}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="block text-xs text-gray-600 mb-1">
                                Quantity
                              </label>
                              <input
                                type="number"
                                required
                                min="1"
                                value={item.quantity}
                                onChange={(e) =>
                                  updateCreateItem(index, "quantity", e.target.value)
                                }
                                className="w-full border border-gray-300 rounded px-2 py-1 text-sm text-black"
                              />
                            </div>
                            <div>
                              <label className="block text-xs text-gray-600 mb-1">
                                Price
                              </label>
                              <input
                                type="number"
                                required
                                step="0.01"
                                min="0"
                                value={item.price}
                                onChange={(e) =>
                                  updateCreateItem(index, "price", e.target.value)
                                }
                                className="w-full border border-gray-300 rounded px-2 py-1 text-sm text-black"
                              />
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="text-sm font-semibold">
                              Subtotal: ${item.total.toFixed(2)}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                <div className="border-t border-gray-300 pt-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-semibold text-gray-700">Total:</span>
                    <span className="text-lg font-bold text-black">
                      ${calculateTotal(createFormData.items).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={creating || createFormData.items.length === 0}
                className="w-full bg-blue-600 text-white px-4 py-2 rounded font-semibold shadow hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {creating ? "Creating..." : "Create Invoice"}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Invoices Grid */}
      {invoices.length === 0 ? (
        <p className="text-lg">No invoices found.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {invoices.map((invoice) => (
        <div
          key={invoice.id}
          className="p-4 bg-blue-600 text-white rounded shadow flex flex-col gap-2"
        >
              {editingInvoice?.id === invoice.id ? (
                // Edit Form
                <form onSubmit={updateInvoice} className="space-y-3 bg-white text-gray-900 rounded border border-gray-200 shadow-sm p-3">
                  <div>
                    <label className="block text-xs font-medium mb-1">
                      Customer
                    </label>
                    <select
                      required
                      value={editFormData.customerId}
                      onChange={(e) =>
                        setEditFormData({
                          ...editFormData,
                          customerId: e.target.value,
                        })
                      }
                      className="w-full border border-gray-300 rounded px-2 py-1 text-sm bg-white"
                    >
                      {customers.map((customer) => (
                        <option key={customer.id} value={customer.id}>
                          {customer.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Date</label>
                    <input
                      type="date"
                      value={editFormData.date}
                      onChange={(e) =>
                        setEditFormData({
                          ...editFormData,
                          date: e.target.value,
                        })
                      }
                      className="w-full border border-gray-300 rounded px-2 py-1 text-sm bg-white"
                    />
                  </div>
                  
                  {/* Invoice Items */}
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <label className="block text-xs font-medium">Items</label>
                      <button
                        type="button"
                        onClick={addItemToEdit}
                        className="text-xs bg-green-500 text-white px-2 py-1 rounded hover:bg-green-600"
                      >
                        + Add
                      </button>
                    </div>
                    {editFormData.items.length === 0 ? (
                      <p className="text-xs text-gray-300 mb-2">No items</p>
                    ) : (
                      <div className="space-y-2 mb-2 max-h-48 overflow-y-auto">
                        {editFormData.items.map((item, index) => (
                          <div
                            key={index}
                            className="border border-gray-200 rounded p-2 bg-white"
                          >
                            <div className="flex justify-between items-start mb-1">
                              <span className="text-xs font-medium">Item {index + 1}</span>
                              <button
                                type="button"
                                onClick={() => removeItemFromEdit(index)}
                                className="text-red-300 hover:text-red-100 text-xs"
                              >
                                ×
                              </button>
                            </div>
                            <div className="space-y-1">
                              <select
                                required
                                value={item.productId}
                                onChange={(e) =>
                                  updateEditItem(index, "productId", e.target.value)
                                }
                                className="w-full border border-gray-300 rounded px-1 py-0.5 text-xs bg-white"
                              >
                                <option value="">Select product</option>
                                {products.map((product) => (
                                  <option key={product.id} value={product.id}>
                                    {product.name}
                                  </option>
                                ))}
                              </select>
                              <div className="grid grid-cols-2 gap-1">
                                <input
                                  type="number"
                                  required
                                  min="1"
                                  value={item.quantity}
                                  onChange={(e) =>
                                    updateEditItem(index, "quantity", e.target.value)
                                  }
                                  className="w-full border border-gray-300 rounded px-1 py-0.5 text-xs bg-white"
                                  placeholder="Qty"
                                />
                                <input
                                  type="number"
                                  required
                                  step="0.01"
                                  min="0"
                                  value={item.price}
                                  onChange={(e) =>
                                    updateEditItem(index, "price", e.target.value)
                                  }
                                  className="w-full text-gray-900 rounded px-1 py-0.5 text-xs"
                                  placeholder="Price"
                                />
                              </div>
                              <div className="text-right text-xs">
                                ${item.total.toFixed(2)}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    <div className="border-t border-gray-400 pt-1">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-semibold">Total:</span>
                        <span className="text-sm font-bold">
                          ${calculateTotal(editFormData.items).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={updating || editFormData.items.length === 0}
                      className="flex-1 bg-green-500 text-white px-2 py-1 rounded text-sm font-semibold shadow hover:bg-green-600 disabled:opacity-50"
                    >
                      {updating ? "Saving..." : "Save"}
                    </button>
                    <button
                      type="button"
                      onClick={cancelEdit}
                      className="flex-1 bg-gray-500 text-white px-2 py-1 rounded text-sm font-semibold shadow hover:bg-gray-600"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                // Display Mode
                <>
          <h2 className="text-sm font-semibold">
            Invoice #{invoice.id.slice(0, 8)}
          </h2>

          {invoice.customer && (
                    <p className="text-md">
                      Customer: {invoice.customer.name}
                    </p>
          )}

          {invoice.date && (
                    <p className="text-md">
                      Date: {new Date(invoice.date).toLocaleDateString()}
                    </p>
          )}

                  {/* Invoice Items */}
                  {invoice.items && invoice.items.length > 0 && (
                    <div className="mt-2 border-t border-blue-400 pt-2">
                      <p className="text-xs font-semibold mb-1">Items:</p>
                      <div className="space-y-1 max-h-32 overflow-y-auto">
                        {invoice.items.map((item, index) => (
                          <div
                            key={index}
                            className="text-xs bg-blue-700 rounded p-1"
                          >
                            <div className="flex justify-between">
                              <span>
                                {item.productName || `Product ${index + 1}`}
                              </span>
                              <span className="font-semibold">
                                ${item.price.toFixed(2)} × {item.quantity}
                              </span>
                            </div>
                            <div className="text-right text-xs mt-0.5">
                              Subtotal: ${item.total.toFixed(2)}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <p className="text-lg font-bold mt-2">
                    Total: ${invoice.total.toFixed(2)}
                  </p>

                  {invoice.customer && (
          <button
                      className="bg-green-500 text-white px-3 py-1 rounded font-semibold shadow hover:bg-green-600"
            onClick={() =>
                        router.push(`/dashboard/customers/${invoice.customerId}`)
                      }
                    >
                      View Customer
                    </button>
                  )}

                  <button
                    className="bg-white text-blue-600 px-3 py-1 rounded font-semibold shadow hover:bg-gray-100"
                    onClick={() => startEdit(invoice)}
          >
                    Edit
          </button>

          <button
                    className="bg-red-500 text-white px-3 py-1 rounded font-semibold shadow hover:bg-red-600"
            onClick={() => deleteInvoice(invoice.id)}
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
