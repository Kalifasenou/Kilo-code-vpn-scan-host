import { NextRequest, NextResponse } from "next/server";
import { probeKnownHosts } from "@/lib/network";

let cachedHosts: { hosts: string[]; timestamp: number } | null = null;
const CACHE_TTL = 5 * 60 * 1000;

export async function GET() {
  try {
    if (cachedHosts && Date.now() - cachedHosts.timestamp < CACHE_TTL) {
      return NextResponse.json({
        success: true,
        hosts: cachedHosts.hosts,
        cached: true,
      });
    }

    const hosts = await probeKnownHosts();
    cachedHosts = { hosts, timestamp: Date.now() };

    return NextResponse.json({
      success: true,
      hosts,
      cached: false,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error ? error.message : "Failed to get hosts",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { hosts } = body;

    if (!hosts || !Array.isArray(hosts)) {
      return NextResponse.json(
        { error: "hosts array is required" },
        { status: 400 }
      );
    }

    cachedHosts = { hosts, timestamp: Date.now() };

    return NextResponse.json({
      success: true,
      message: `Stored ${hosts.length} hosts`,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error ? error.message : "Failed to store hosts",
      },
      { status: 500 }
    );
  }
}
