import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    // Get cookies from the request
    const cookieHeader = request.headers.get('cookie') || '';
    
    // Fetch stats from GraphQL backend
    const res = await fetch('http://localhost:4000/graphql', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(cookieHeader ? { 'Cookie': cookieHeader } : {}),
      },
      body: JSON.stringify({
        query: `
          query {
            users {
              id
            }
            customers {
              id
            }
            products {
              id
            }
            invoices {
              id
              total
            }
          }
        `,
      }),
    });

    if (!res.ok) {
      console.error('GraphQL request failed:', res.status, res.statusText);
      // Return default stats if request fails
      const defaultStats = {
        totalUsers: 0,
        totalCustomers: 0,
        totalProducts: 0,
        totalInvoices: 0,
        totalRevenue: 0,
      };
      return new Response(`data: ${JSON.stringify(defaultStats)}\n\n`, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
        },
      });
    }

    const result = await res.json();

    if (result.errors) {
      console.error('GraphQL errors:', result.errors);
      // Return default stats on GraphQL errors
      const defaultStats = {
        totalUsers: 0,
        totalCustomers: 0,
        totalProducts: 0,
        totalInvoices: 0,
        totalRevenue: 0,
      };
      return new Response(`data: ${JSON.stringify(defaultStats)}\n\n`, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
        },
      });
    }

    const data = result.data || {};
    const totalRevenue = data.invoices?.reduce(
      (sum: number, invoice: { total: number }) => sum + Number(invoice.total || 0),
      0
    ) || 0;

    const stats = {
      totalUsers: data.users?.length || 0,
      totalCustomers: data.customers?.length || 0,
      totalProducts: data.products?.length || 0,
      totalInvoices: data.invoices?.length || 0,
      totalRevenue: totalRevenue,
    };

    // Return as Server-Sent Events format (single message)
    return new Response(`data: ${JSON.stringify(stats)}\n\n`, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  } catch (error: any) {
    console.error('Error in stats route:', error);
    // Return default stats on any error
    const defaultStats = {
      totalUsers: 0,
      totalCustomers: 0,
      totalProducts: 0,
      totalInvoices: 0,
      totalRevenue: 0,
    };
    return new Response(`data: ${JSON.stringify(defaultStats)}\n\n`, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
      },
    });
  }
}
