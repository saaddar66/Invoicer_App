"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

interface Customer {
  id: string;
  name: string;
  contact?: string;
  email?: string;
  address?: string;
}

interface Invoice {
  id: string;
  customerId: string;
  date?: string;
  total: number;
}

export default function CustomerDetailPage() {
  const params = useParams();
  const router = useRouter();
  const customerId = params.id as string;

  const [customer, setCustomer] = useState<Customer | null>(null);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);

  const loadCustomerDetails = async () => {
    try {
      // Fetch customer
      const customerRes = await fetch("http://localhost:4000/graphql", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          query: `
            query GetCustomer($id: ID!) {
              customer(id: $id) {
                id
                name
                contact
                email
                address
              }
            }
          `,
          variables: { id: customerId },
        }),
      });

      const customerResult = await customerRes.json();

      if (customerResult.errors) {
        console.error(customerResult.errors);
        throw new Error("GraphQL error");
      }

      setCustomer(customerResult.data.customer);

      // Fetch all invoices and filter by customerId
      const invoicesRes = await fetch("http://localhost:4000/graphql", {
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
                date
                total
              }
            }
          `,
        }),
      });

      const invoicesResult = await invoicesRes.json();

      if (invoicesResult.errors) {
        console.error(invoicesResult.errors);
      } else {
        // Filter invoices for this customer
        const customerInvoices = invoicesResult.data.invoices.filter(
          (invoice: Invoice) => invoice.customerId === customerId
        );
        setInvoices(customerInvoices);
      }
    } catch (e) {
      console.error("Failed to load customer details:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (customerId) {
      loadCustomerDetails();
    }
  }, [customerId]);

  if (loading) {
    return <p className="p-6">Loading...</p>;
  }

  if (!customer) {
    return (
      <div className="p-6">
        <p className="text-lg">Customer not found.</p>
        <Link
          href="/dashboard/customers"
          className="text-blue-600 hover:underline mt-4 inline-block"
        >
          ← Back to Customers
        </Link>
      </div>
    );
  }

  const totalRevenue = invoices.reduce(
    (sum, invoice) => sum + Number(invoice.total || 0),
    0
  );

  return (
    <div className="p-6">
      <Link
        href="/dashboard/customers"
        className="text-blue-600 hover:underline mb-4 inline-block"
      >
        ← Back to Customers
      </Link>

      {/* Customer Information Card */}
      <div className="bg-blue-600 text-white rounded shadow p-6 mb-6">
        <h1 className="text-2xl font-bold mb-4">{customer.name}</h1>
        <div className="space-y-2">
          <p>
            <span className="font-semibold">ID:</span> {customer.id}
          </p>
          {customer.contact && (
            <p>
              <span className="font-semibold">Phone:</span> {customer.contact}
            </p>
          )}
          {customer.email && (
            <p>
              <span className="font-semibold">Email:</span> {customer.email}
            </p>
          )}
          {customer.address && (
            <p>
              <span className="font-semibold">Address:</span> {customer.address}
            </p>
          )}
          <p>
            <span className="font-semibold">Total Invoices:</span> {invoices.length}
          </p>
          <p>
            <span className="font-semibold">Total Revenue:</span> $
            {totalRevenue.toFixed(2)}
          </p>
        </div>
      </div>

      {/* Invoices Section */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Invoices</h2>
        {invoices.length === 0 ? (
          <p className="text-gray-600">No invoices found for this customer.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {invoices.map((invoice) => (
              <div
                key={invoice.id}
                className="p-4 bg-white border border-gray-200 rounded shadow flex flex-col gap-2"
              >
                <h3 className="text-sm font-semibold">
                  Invoice #{invoice.id.slice(0, 8)}
                </h3>
                {invoice.date && (
                  <p className="text-sm text-gray-600">
                    Date: {new Date(invoice.date).toLocaleDateString()}
                  </p>
                )}
                <p className="text-lg font-bold text-blue-600">
                  ${Number(invoice.total).toFixed(2)}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
