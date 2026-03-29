import { NextRequest, NextResponse } from "next/server";
import {
  testConfigWithAgent,
  testConfigWithAllAgents,
  scoreConfigFromAnalysis,
  DEFAULT_AGENTS,
} from "@/lib/ai-agents";
import type { TunnelConfig, AIAgent, HostResult } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { config, host, agents, apiKey, provider } = body;

    if (!config) {
      return NextResponse.json(
        { error: "config is required" },
        { status: 400 }
      );
    }

    const tunnelConfig: TunnelConfig = config;
    const hostResult: HostResult | undefined = host;

    if (provider && apiKey) {
      const agent = DEFAULT_AGENTS.find((a) => a.provider === provider);
      if (!agent) {
        return NextResponse.json(
          { error: `Unknown provider: ${provider}` },
          { status: 400 }
        );
      }
      const agentWithKey: AIAgent = { ...agent, apiKey };
      const result = await testConfigWithAgent(
        tunnelConfig,
        agentWithKey,
        hostResult
      );
      return NextResponse.json({ success: true, results: [result] });
    }

    const activeAgents: AIAgent[] = agents
      ? agents.map((a: AIAgent) => ({
          ...DEFAULT_AGENTS.find((da) => da.provider === a.provider),
          ...a,
        }))
      : DEFAULT_AGENTS;

    const results = await testConfigWithAllAgents(
      tunnelConfig,
      activeAgents,
      hostResult
    );
    const scoring = scoreConfigFromAnalysis(results);

    return NextResponse.json({
      success: true,
      results,
      scoring,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error ? error.message : "AI test failed",
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    agents: DEFAULT_AGENTS.map((a) => ({
      id: a.id,
      name: a.name,
      provider: a.provider,
      model: a.model,
      available: a.available,
      requiresApiKey: true,
    })),
  });
}
