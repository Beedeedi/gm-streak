import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Read the Paymaster and Bundler URL from environment variables
    // Coinbase Developer Platform provides a specific Paymaster & Bundler URL for Sepolia/Mainnet.
    // Defaulting to a sandbox Sepolia endpoint if not configured.
    const paymasterUrl =
      process.env.PAYMASTER_AND_BUNDLER_URL ||
      `https://api.developer.coinbase.com/api/v1/sepolia/mpaymaster`;

    const response = await fetch(paymasterUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errorText = await response.text();
      return NextResponse.json(
        { error: `Paymaster request failed: ${errorText}` },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Internal server error in Paymaster Proxy" },
      { status: 500 }
    );
  }
}
