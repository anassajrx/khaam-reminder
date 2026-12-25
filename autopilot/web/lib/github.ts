// Copied from the Edit in Cloud site. Starts the GitHub Actions workflows (fine-grained token with "Actions: write" on the repo). Server-only.
export async function dispatch(workflow: string, inputs: Record<string, string>) {
  const repo = process.env.GITHUB_REPO || "anassajrx/khaam-reminder";
  const ref = process.env.GITHUB_REF || "video-studio";
  const r = await fetch(`https://api.github.com/repos/${repo}/actions/workflows/${workflow}/dispatches`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
    },
    body: JSON.stringify({ ref, inputs }),
    cache: "no-store",
  });
  if (r.status !== 204) throw new Error(`GitHub dispatch ${workflow} failed (${r.status}): ${(await r.text()).slice(0, 300)}`);
}

// Newest runs of a workflow (when status.json has no run yet: was it even started?).
export async function latestRuns(workflow: string, n = 5) {
  const repo = process.env.GITHUB_REPO || "anassajrx/khaam-reminder";
  const r = await fetch(`https://api.github.com/repos/${repo}/actions/workflows/${workflow}/runs?per_page=${n}`, {
    headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, Accept: "application/vnd.github+json" },
    cache: "no-store",
  });
  if (!r.ok) return [];
  return ((await r.json()).workflow_runs || []) as { id: number; status: string; conclusion: string | null; created_at: string; html_url: string }[];
}
