import { NextRequest, NextResponse } from "next/server";
import { generateConfigs, generateAllConfigs } from "@/lib/config-generator";
import type { HostResult, TunnelType } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { hosts, tunnelTypes } = body;

    if (!hosts || !Array.isArray(hosts) || hosts.length === 0) {
      return NextResponse.json(
        { error: "hosts array is required" },
        { status: 400 }
      );
    }

    const allHosts: HostResult[] = hosts;
    let configs;

    if (tunnelTypes && Array.isArray(tunnelTypes)) {
      configs = [];
      for (const host of allHosts) {
        configs.push(
          ...generateConfigs(host, tunnelTypes as TunnelType[])
        );
      }
    } else {
      configs = generateAllConfigs(allHosts);
    }

    return NextResponse.json({
      success: true,
      total: configs.length,
      configs,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Config generation failed",
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  const { TUNNEL_TYPE_LABELS, TUNNEL_METHOD_LABELS } = await import(
    "@/lib/config-generator"
  );
  return NextResponse.json({
    tunnelTypes: TUNNEL_TYPE_LABELS,
    tunnelMethods: TUNNEL_METHOD_LABELS,
  });
}
