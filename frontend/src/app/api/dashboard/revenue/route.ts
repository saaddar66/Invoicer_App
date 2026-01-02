import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const cookieHeader = request.headers.get('cookie') || '';

    const res = await fetch('http://localhost:4000/graphql', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(cookieHeader ? { Cookie: cookieHeader } : {}),
      },
      body: JSON.stringify({
        query: `
          query {
            invoices {
              id
              date
              total
            }
          }
        `,
      }),
    });

    if (!res.ok) {
      console.error('GraphQL request failed:', res.status, res.statusText);
      return NextResponse.json({ invoices: [] }, { status: res.status });
    }

    const result = await res.json();

    if (result.errors) {
      console.error('GraphQL errors:', result.errors);
      return NextResponse.json({ invoices: [] }, { status: 500 });
    }

    const invoices = result.data?.invoices || [];
    return NextResponse.json({ invoices });
  } catch (error) {
    console.error('Error in revenue route:', error);
    return NextResponse.json({ invoices: [] }, { status: 500 });
  }
}

