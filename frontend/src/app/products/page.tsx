"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Product {
  id: string;
  name: string;
  description?: string;
  price: number;
  quantity?: number;
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [createFormData, setCreateFormData] = useState({
    name: "",
    description: "",
    price: "",
    quantity: "",
  });
  const [editFormData, setEditFormData] = useState({
    name: "",
    description: "",
    price: "",
    quantity: "",
  });
  const [creating, setCreating] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [generatingSummary, setGeneratingSummary] = useState<string | null>(null);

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
                description
                price
                quantity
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

      setProducts(result.data.products);
    } catch (e) {
      console.error("Failed to load products:", e);
    } finally {
      setLoading(false);
    }
  };

  const createProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("http://localhost:4000/graphql", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          query: `
            mutation CreateProduct($input: CreateProductInput!) {
              createProduct(input: $input) {
                id
                name
                description
                price
                quantity
              }
            }
          `,
          variables: {
            input: {
              name: createFormData.name,
              description: createFormData.description || undefined,
              price: parseFloat(createFormData.price),
              quantity: createFormData.quantity ? parseFloat(createFormData.quantity) : undefined,
            },
          },
        }),
      });

      const result = await res.json();

      if (result.errors) {
        console.error(result.errors);
        alert(result.errors[0].message || "Failed to create product");
        return;
      }

      setCreateFormData({ name: "", description: "", price: "", quantity: "" });
      setShowCreateForm(false);
      loadProducts();
    } catch (e) {
      console.error("Failed to create product:", e);
      alert("Failed to create product");
    } finally {
      setCreating(false);
    }
  };

  const startEdit = (product: Product) => {
    setEditingProduct(product);
    setEditFormData({
      name: product.name,
      description: product.description || "",
      price: product.price.toString(),
      quantity: product.quantity?.toString() || "",
    });
  };

  const cancelEdit = () => {
    setEditingProduct(null);
    setEditFormData({ name: "", description: "", price: "", quantity: "" });
  };

  const updateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    setUpdating(true);
    try {
      const res = await fetch("http://localhost:4000/graphql", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          query: `
            mutation UpdateProduct($id: ID!, $input: UpdateProductInput!) {
              updateProduct(id: $id, input: $input) {
                id
                name
                description
                price
                quantity
              }
            }
          `,
          variables: {
            id: editingProduct.id,
            input: {
              name: editFormData.name,
              description: editFormData.description || undefined,
              price: parseFloat(editFormData.price),
              quantity: editFormData.quantity ? parseFloat(editFormData.quantity) : undefined,
            },
          },
        }),
      });

      const result = await res.json();

      if (result.errors) {
        console.error(result.errors);
        alert(result.errors[0].message || "Failed to update product");
        return;
      }

      cancelEdit();
      loadProducts();
    } catch (e) {
      console.error("Failed to update product:", e);
      alert("Failed to update product");
    } finally {
      setUpdating(false);
    }
  };

  const generateSummary = async (productName: string, price?: number, quantity?: number, isCreateForm: boolean = false) => {
    if (!productName) {
      alert("Product name is required to generate a summary");
      return;
    }

    setGeneratingSummary(isCreateForm ? "create" : productName);
    try {
      const res = await fetch("http://localhost:4000/graphql", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          query: `
            mutation GenerateProductSummary($input: GenerateProductSummaryInput!) {
              generateProductSummary(input: $input) {
                description
              }
            }
          `,
          variables: {
            input: {
              productName,
              price: price || undefined,
              quantity: quantity !== undefined ? quantity : undefined,
            },
          },
        }),
      });

      const result = await res.json();

      if (result.errors) {
        console.error(result.errors);
        alert(result.errors[0].message || "Failed to generate summary");
        return;
      }

      const description = result.data?.generateProductSummary?.description;

      if (!description) {
        alert("No description generated");
        return;
      }

      if (isCreateForm) {
        setCreateFormData({
          ...createFormData,
          description: description,
        });
      } else {
        setEditFormData({
          ...editFormData,
          description: description,
        });
      }
    } catch (e) {
      console.error("Failed to generate summary:", e);
      alert("Failed to generate summary. Please try again.");
    } finally {
      setGeneratingSummary(null);
    }
  };

  const generateSummaryForProduct = async (product: Product) => {
    if (!product.name) {
      alert("Product name is required");
      return;
    }

    setGeneratingSummary(product.id);
    try {
      // Call backend GraphQL mutation to generate summary
      const res = await fetch("http://localhost:4000/graphql", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          query: `
            mutation GenerateProductSummary($input: GenerateProductSummaryInput!) {
              generateProductSummary(input: $input) {
                description
              }
            }
          `,
          variables: {
            input: {
              productName: product.name,
              price: product.price,
              quantity: product.quantity,
            },
          },
        }),
      });

      const result = await res.json();

      if (result.errors) {
        console.error(result.errors);
        alert(result.errors[0].message || "Failed to generate summary");
        return;
      }

      const description = result.data?.generateProductSummary?.description;

      if (!description) {
        alert("No description generated");
        return;
      }

      // Update the product with the generated description
      const updateRes = await fetch("http://localhost:4000/graphql", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          query: `
            mutation UpdateProduct($id: ID!, $input: UpdateProductInput!) {
              updateProduct(id: $id, input: $input) {
                id
                name
                description
                price
                quantity
              }
            }
          `,
          variables: {
            id: product.id,
            input: {
              name: product.name,
              description: description,
              price: product.price,
              quantity: product.quantity,
            },
          },
        }),
      });

      const updateResult = await updateRes.json();

      if (updateResult.errors) {
        console.error(updateResult.errors);
        alert(updateResult.errors[0].message || "Failed to update product with summary");
        return;
      }

      loadProducts();
      alert("Summary generated and saved successfully!");
    } catch (e) {
      console.error("Failed to generate summary:", e);
      alert("Failed to generate summary. Please try again.");
    } finally {
      setGeneratingSummary(null);
    }
  };

  const deleteProduct = async (id: string) => {
    if (!confirm("Are you sure you want to delete this product?")) {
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
            mutation DeleteProduct($id: ID!) {
              removeProduct(id: $id)
            }
          `,
          variables: { id },
        }),
      });

      const result = await res.json();

      if (result.errors) {
        console.error(result.errors);
        alert(result.errors[0].message || "Failed to delete product");
        return;
      }

      loadProducts();
    } catch (e) {
      console.error("Failed to delete product:", e);
      alert("Failed to delete product");
    }
  };

  useEffect(() => {
    loadProducts();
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

      {/* Add Product Section */}
      <div className="mb-6">
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="mb-4 bg-green-500 text-white px-4 py-2 rounded font-semibold shadow hover:bg-green-600 transition"
        >
          {showCreateForm ? "Cancel" : "+ Add New Product"}
        </button>

        {showCreateForm && (
          <form
            onSubmit={createProduct}
            className="bg-white border border-gray-200 rounded shadow p-4 mb-4 max-w-md"
          >
            <h3 className="text-lg font-semibold mb-4 text-black">Create New Product</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={createFormData.name}
                  onChange={(e) =>
                    setCreateFormData({ ...createFormData, name: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded px-3 py-2 text-black focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder:text-gray-400"
                  placeholder="Product name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  value={createFormData.description}
                  onChange={(e) =>
                    setCreateFormData({
                      ...createFormData,
                      description: e.target.value,
                    })
                  }
                  className="w-full border border-gray-300 rounded px-3 py-2 text-black focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder:text-gray-400"
                  placeholder="Product description (optional)"
                  rows={3}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Price <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  required
                  step="0.01"
                  min="0"
                  value={createFormData.price}
                  onChange={(e) =>
                    setCreateFormData({
                      ...createFormData,
                      price: e.target.value,
                    })
                  }
                  className="w-full border border-gray-300 rounded px-3 py-2 text-black focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder:text-gray-400"
                  placeholder="0.00"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Quantity
                </label>
                <input
                  type="number"
                  step="1"
                  min="0"
                  value={createFormData.quantity}
                  onChange={(e) =>
                    setCreateFormData({
                      ...createFormData,
                      quantity: e.target.value,
                    })
                  }
                  className="w-full border border-gray-300 rounded px-3 py-2 text-black focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder:text-gray-400"
                  placeholder="0 (optional)"
                />
              </div>
              <button
                type="submit"
                disabled={creating}
                className="w-full bg-blue-600 text-white px-4 py-2 rounded font-semibold shadow hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {creating ? "Creating..." : "Create Product"}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Products Grid */}
      {products.length === 0 ? (
        <p className="text-lg">No products found.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map((product) => (
            <div
              key={product.id}
              className="p-4 bg-blue-600 text-white rounded shadow flex flex-col gap-2"
            >
              {editingProduct?.id === product.id ? (
                // Edit Form
                <form onSubmit={updateProduct} className="space-y-3 bg-white text-gray-900 rounded border border-gray-200 shadow-sm p-3">
                  <div>
                    <label className="block text-xs font-medium mb-1">Name</label>
                    <input
                      type="text"
                      required
                      value={editFormData.name}
                      onChange={(e) =>
                        setEditFormData({ ...editFormData, name: e.target.value })
                      }
                      className="w-full border border-gray-300 rounded px-2 py-1 text-sm bg-white"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="block text-xs font-medium">
                        Description
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          generateSummary(
                            editFormData.name,
                            editFormData.price ? parseFloat(editFormData.price) : undefined,
                            editFormData.quantity ? parseFloat(editFormData.quantity) : undefined,
                            false
                          )
                        }
                        disabled={
                          !editFormData.name ||
                          generatingSummary === editingProduct?.id
                        }
                        className="text-xs bg-purple-500 text-white px-1.5 py-0.5 rounded hover:bg-purple-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {generatingSummary === editingProduct?.id
                          ? "Generating..."
                          : "✨ AI"}
                      </button>
                    </div>
                    <textarea
                      value={editFormData.description}
                      onChange={(e) =>
                        setEditFormData({
                          ...editFormData,
                          description: e.target.value,
                        })
                      }
                      className="w-full border border-gray-300 rounded px-2 py-1 text-sm bg-white"
                      rows={2}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Price</label>
                    <input
                      type="number"
                      required
                      step="0.01"
                      min="0"
                      value={editFormData.price}
                      onChange={(e) =>
                        setEditFormData({
                          ...editFormData,
                          price: e.target.value,
                        })
                      }
                      className="w-full border border-gray-300 rounded px-2 py-1 text-sm bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Quantity</label>
                    <input
                      type="number"
                      step="1"
                      min="0"
                      value={editFormData.quantity}
                      onChange={(e) =>
                        setEditFormData({
                          ...editFormData,
                          quantity: e.target.value,
                        })
                      }
                      className="w-full text-gray-900 rounded px-2 py-1 text-sm"
                      placeholder="0"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={updating}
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
                  <h2 className="text-sm font-semibold">{product.name}</h2>

                  {product.description ? (
                    <p className="text-md">Description: {product.description}</p>
                  ) : (
                    <div className="flex items-center gap-2">
                      <p className="text-md text-yellow-200">No description</p>
                      <button
                        className="text-xs bg-purple-500 text-white px-2 py-1 rounded hover:bg-purple-600 transition disabled:opacity-50"
                        onClick={() => generateSummaryForProduct(product)}
                        disabled={generatingSummary === product.id}
                      >
                        {generatingSummary === product.id
                          ? "Generating..."
                          : "✨ Generate"}
                      </button>
                    </div>
                  )}

                  <p className="text-lg font-bold">
                    Price: ${Number(product.price).toFixed(2)}
                  </p>

                  {product.quantity !== undefined && product.quantity !== null && (
                    <p className="text-md">
                      Quantity: {Number(product.quantity).toFixed(0)}
                    </p>
                  )}

                  <button
                    className="bg-white text-blue-600 px-3 py-1 rounded font-semibold shadow hover:bg-gray-100"
                    onClick={() => startEdit(product)}
                  >
                    Edit
                  </button>

                  <button
                    className="bg-red-500 text-white px-3 py-1 rounded font-semibold shadow hover:bg-red-600"
                    onClick={() => deleteProduct(product.id)}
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
