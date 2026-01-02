'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useMemo } from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

interface DashboardStats {
  totalUsers: number;
  totalCustomers: number;
  totalProducts: number;
  totalInvoices: number;
  totalRevenue: number;
}

interface InvoiceSummary {
  date: string;
  total: number;
}

export default function Dashboard() {
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    totalCustomers: 0,
    totalProducts: 0,
    totalInvoices: 0,
    totalRevenue: 0,
  });
  const [loggingOut, setLoggingOut] = useState(false);
  const [revenueRange, setRevenueRange] = useState<'day' | 'week' | 'month' | 'year'>('week');
  const [invoiceData, setInvoiceData] = useState<InvoiceSummary[]>([]);
  const [revenueLoading, setRevenueLoading] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      // Try server logout if available; tolerate 404s
      try {
        await api.post('/auth/logout');
      } catch (err) {
        console.warn('Logout endpoint not available, proceeding with client clear.', err);
      }
      // Clear client-side tokens in case backend cookie isn't httpOnly
      document.cookie = 'token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
      document.cookie = 'accessToken=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
      document.cookie = 'authToken=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
      await router.replace('/');
      router.refresh();
    } catch (error) {
      console.error('Error logging out:', error);
    } finally {
      setLoggingOut(false);
    }
  };

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch('/api/dashboard/stats');
        if (res.ok) {
          const text = await res.text();
          // Parse Server-Sent Events format
          const lines = text.split('\n');
          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = JSON.parse(line.substring(6));
              setStats(data);
              break;
            }
          }
        }
      } catch (error) {
        console.error('Error fetching stats:', error);
      }
    };

    fetchStats();
    // Poll every 10 seconds
    const interval = setInterval(fetchStats, 10000);

    return () => {
      clearInterval(interval);
    };
  }, []);

  // Card styles for reuse
  const cardClass = 'p-4 bg-blue-600 text-white rounded shadow hover:bg-blue-700 transition cursor-pointer';

  useEffect(() => {
    const fetchRevenue = async () => {
      setRevenueLoading(true);
      try {
        const res = await fetch('/api/dashboard/revenue', { credentials: 'include' });
        if (!res.ok) throw new Error('Failed to load revenue');
        const json = await res.json();
        setInvoiceData(json.invoices || []);
      } catch (error) {
        console.error('Error fetching revenue:', error);
      } finally {
        setRevenueLoading(false);
      }
    };

    fetchRevenue();
  }, []);

  const revenueSeries = useMemo(() => {
    const now = new Date();
    const data = invoiceData.map((item) => ({
      date: new Date(item.date),
      total: Number(item.total || 0),
    }));

    const buildBuckets = (range: typeof revenueRange) => {
      if (range === 'day') {
        const buckets = [];
        for (let i = 6; i >= 0; i--) {
          const d = new Date(now);
          d.setDate(now.getDate() - i);
          buckets.push({ key: d.toISOString().slice(0, 10), label: d.toLocaleDateString(undefined, { weekday: 'short' }), start: new Date(d.setHours(0, 0, 0, 0)), end: new Date(d.setHours(23, 59, 59, 999)) });
        }
        return buckets;
      }

      if (range === 'week') {
        const buckets = [];
        const current = new Date(now);
        for (let i = 7; i >= 0; i--) {
          const start = new Date(current);
          start.setDate(current.getDate() - current.getDay() - i * 7 + 1);
          start.setHours(0, 0, 0, 0);
          const end = new Date(start);
          end.setDate(start.getDate() + 6);
          end.setHours(23, 59, 59, 999);
          const label = `${start.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`;
          buckets.push({ key: label, label, start, end });
        }
        return buckets;
      }

      if (range === 'month') {
        const buckets = [];
        for (let i = 11; i >= 0; i--) {
          const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
          const end = new Date(start.getFullYear(), start.getMonth() + 1, 0, 23, 59, 59, 999);
          const label = start.toLocaleDateString(undefined, { month: 'short' });
          buckets.push({ key: `${start.getFullYear()}-${start.getMonth()}`, label, start, end });
        }
        return buckets;
      }

      // year
      const buckets = [];
      for (let i = 4; i >= 0; i--) {
        const start = new Date(now.getFullYear() - i, 0, 1);
        const end = new Date(now.getFullYear() - i, 11, 31, 23, 59, 59, 999);
        const label = start.getFullYear().toString();
        buckets.push({ key: label, label, start, end });
      }
      return buckets;
    };

    const buckets = buildBuckets(revenueRange);

    const series = buckets.map((bucket) => {
      const bucketTotal = data
        .filter((inv) => inv.date >= bucket.start && inv.date <= bucket.end)
        .reduce((sum, inv) => sum + inv.total, 0);
      return { label: bucket.label, value: bucketTotal };
    });

    return series;
  }, [invoiceData, revenueRange]);

  const maxRevenueValue = Math.max(...revenueSeries.map((item) => item.value), 1);

  return (
    <div className="p-4 md:p-6 max-w-screen-xl mx-auto space-y-6">
      <div className="flex justify-end items-center gap-3 mb-4">
        <Link
          href="/dashboard/profile"
          className="px-4 py-2 rounded bg-green-600 text-white font-semibold hover:bg-green-700 transition"
        >
          Settings
        </Link>
        <button
          onClick={handleLogout}
          disabled={loggingOut}
          className="px-4 py-2 rounded bg-red-600 text-white font-semibold hover:bg-red-700 transition disabled:opacity-60"
        >
          {loggingOut ? 'Logging out...' : 'Logout'}
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-4">
        <Link href="/dashboard/users" className={cardClass}>
          <h2 className="text-sm font-semibold">Users</h2>
          <p className="text-2xl">{stats.totalUsers}</p>
        </Link>

        <Link href="/dashboard/customers" className={cardClass}>
          <h2 className="text-sm font-semibold">Customers</h2>
          <p className="text-2xl">{stats.totalCustomers}</p>
        </Link>

        <Link href="/dashboard/products" className={cardClass}>
          <h2 className="text-sm font-semibold">Products</h2>
          <p className="text-2xl">{stats.totalProducts}</p>
        </Link>

        <Link href="/dashboard/invoices" className={cardClass}>
          <h2 className="text-sm font-semibold">Invoices</h2>
          <p className="text-2xl">{stats.totalInvoices}</p>
        </Link>

        <div className={cardClass}>
          <h2 className="text-sm font-semibold">Revenue</h2>
          <p className="text-2xl">${stats.totalRevenue.toFixed(2)}</p>
        </div>
      </div>

      <div className="bg-white rounded shadow p-4 md:p-6 max-h-[550px]">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-lg font-semibold">Revenue Overview</h3>
            <p className="text-sm text-gray-500">Sales/Revenue by period (sample data)</p>
          </div>
          <div className="flex gap-2">
            {(['day', 'week', 'month', 'year'] as const).map((range) => (
              <button
                key={range}
                onClick={() => setRevenueRange(range)}
                className={`px-3 py-2 text-sm rounded border transition ${
                  revenueRange === range
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                }`}
              >
                {range.charAt(0).toUpperCase() + range.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="w-full h-56 md:h-64">
          {revenueLoading ? (
            <div className="flex items-center justify-center h-full text-sm text-gray-500">Loading revenue...</div>
          ) : (
            <Line
              data={{
                labels: revenueSeries.map((item) => item.label),
                datasets: [
                  {
                    label: 'Revenue',
                    data: revenueSeries.map((item) => item.value),
                    borderColor: '#22c55e',
                    backgroundColor: 'rgba(34, 197, 94, 0.2)',
                    tension: 0.3,
                    borderWidth: 2,
                    pointRadius: 4,
                    pointHoverRadius: 6,
                    fill: true,
                  },
                ],
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    display: false,
                  },
                  tooltip: {
                    callbacks: {
                      label: (ctx) => {
                        const val = ctx.parsed?.y ?? 0;
                        return `$${val.toLocaleString()}`;
                      },
                    },
                  },
                },
                scales: {
                  y: {
                    beginAtZero: true,
                    suggestedMax: maxRevenueValue || 1,
                    ticks: {
                      callback: (value) => `$${Number(value).toLocaleString()}`,
                    },
                    grid: {
                      color: '#e5e7eb',
                    },
                  },
                  x: {
                    grid: {
                      display: false,
                    },
                  },
                },
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}