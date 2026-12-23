import { getGitHubActivity } from "@/lib/github-activity";

/** Cache GitHub requests independently so a cached route response cannot extend their lifetime. */
export const dynamic = "force-dynamic";

export async function GET() {
  const headers = { "Cache-Control": "no-store" };

  try {
    return Response.json(await getGitHubActivity(), { headers });
  } catch (error) {
    console.warn("GitHub activity refresh failed", error);
    return new Response(null, { status: 503, headers });
  }
}
