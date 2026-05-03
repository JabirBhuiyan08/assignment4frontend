import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/api\/?$/, "") ||
  "http://localhost:5000";

async function proxyRequest(
  request: NextRequest,
  { params }: { params: Promise<{ all: string[] }> }
) {
  try {
    const { all } = await params;
    const path = "/api/auth/" + all.join("/");
    const backendUrl = new URL(path, BACKEND_URL);

    // Copy query parameters
    backendUrl.search = request.nextUrl.search;

    // Prepare headers
    const headers = new Headers();
    request.headers.forEach((value, key) => {
      if (!["host", "content-length"].includes(key.toLowerCase())) {
        headers.append(key, value);
      }
    });
    headers.set("Content-Type", "application/json");

    // Get request body if present
    let body;
    const contentLength = request.headers.get("content-length");
    if (contentLength && parseInt(contentLength) > 0) {
      body = await request.text();
    }

    // Make the proxy request
    const response = await fetch(backendUrl.toString(), {
      method: request.method,
      headers,
      body,
      credentials: "include",
    });

    // Create response with proper headers
    const responseData = await response.text();
    const proxyResponse = new NextResponse(responseData, {
      status: response.status,
      statusText: response.statusText,
    });

    // Copy relevant response headers
    response.headers.forEach((value, key) => {
      if (
        ![
          "content-encoding",
          "transfer-encoding",
          "connection",
          "keep-alive",
        ].includes(key.toLowerCase())
      ) {
        proxyResponse.headers.append(key, value);
      }
    });

    // Ensure proper content type
    if (!proxyResponse.headers.has("content-type")) {
      proxyResponse.headers.set("content-type", "application/json");
    }

    return proxyResponse;
  } catch (error) {
    console.error("Auth proxy error:", error);
    return NextResponse.json(
      { error: "Failed to connect to backend", details: String(error) },
      { status: 502 }
    );
  }
}

export async function GET(
  request: NextRequest,
  params: { params: Promise<{ all: string[] }> }
) {
  return proxyRequest(request, params);
}

export async function POST(
  request: NextRequest,
  params: { params: Promise<{ all: string[] }> }
) {
  return proxyRequest(request, params);
}

export async function PUT(
  request: NextRequest,
  params: { params: Promise<{ all: string[] }> }
) {
  return proxyRequest(request, params);
}

export async function DELETE(
  request: NextRequest,
  params: { params: Promise<{ all: string[] }> }
) {
  return proxyRequest(request, params);
}

export async function PATCH(
  request: NextRequest,
  params: { params: Promise<{ all: string[] }> }
) {
  return proxyRequest(request, params);
}