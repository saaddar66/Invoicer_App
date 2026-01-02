module.exports = [
"[externals]/next/dist/compiled/next-server/app-route-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-route-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/@opentelemetry/api [external] (next/dist/compiled/@opentelemetry/api, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/@opentelemetry/api", () => require("next/dist/compiled/@opentelemetry/api"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),
"[project]/src/app/api/dashboard/stats/route.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "GET",
    ()=>GET
]);
async function GET(request) {
    try {
        // Get cookies from the request
        const cookieHeader = request.headers.get('cookie') || '';
        // Fetch stats from GraphQL backend
        const res = await fetch('http://localhost:4000/graphql', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...cookieHeader ? {
                    'Cookie': cookieHeader
                } : {}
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
        `
            })
        });
        if (!res.ok) {
            console.error('GraphQL request failed:', res.status, res.statusText);
            // Return default stats if request fails
            const defaultStats = {
                totalUsers: 0,
                totalCustomers: 0,
                totalProducts: 0,
                totalInvoices: 0,
                totalRevenue: 0
            };
            return new Response(`data: ${JSON.stringify(defaultStats)}\n\n`, {
                headers: {
                    'Content-Type': 'text/event-stream',
                    'Cache-Control': 'no-cache'
                }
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
                totalRevenue: 0
            };
            return new Response(`data: ${JSON.stringify(defaultStats)}\n\n`, {
                headers: {
                    'Content-Type': 'text/event-stream',
                    'Cache-Control': 'no-cache'
                }
            });
        }
        const data = result.data || {};
        const totalRevenue = data.invoices?.reduce((sum, invoice)=>sum + Number(invoice.total || 0), 0) || 0;
        const stats = {
            totalUsers: data.users?.length || 0,
            totalCustomers: data.customers?.length || 0,
            totalProducts: data.products?.length || 0,
            totalInvoices: data.invoices?.length || 0,
            totalRevenue: totalRevenue
        };
        // Return as Server-Sent Events format (single message)
        return new Response(`data: ${JSON.stringify(stats)}\n\n`, {
            headers: {
                'Content-Type': 'text/event-stream',
                'Cache-Control': 'no-cache',
                'Connection': 'keep-alive'
            }
        });
    } catch (error) {
        console.error('Error in stats route:', error);
        // Return default stats on any error
        const defaultStats = {
            totalUsers: 0,
            totalCustomers: 0,
            totalProducts: 0,
            totalInvoices: 0,
            totalRevenue: 0
        };
        return new Response(`data: ${JSON.stringify(defaultStats)}\n\n`, {
            headers: {
                'Content-Type': 'text/event-stream',
                'Cache-Control': 'no-cache'
            }
        });
    }
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__a711d9f4._.js.map