// SPDX-License-Identifier: Apache-2.0
// CLA Assistant bot executed with Bun on pull_request_target and issue_comment.
interface FetchResponseLike {
  ok: boolean;
  status: number;
  text(): Promise<string>;
}

const API = "https://api.github.com";
const MARKER = "<!-- thornwall-cla-bot -->";
const SIGN_PHRASE = "I have read the CLA Document and I hereby sign the CLA";
const BOTS = new Set(["dependabot[bot]", "github-actions[bot]", "renovate[bot]"]);
const INTERNAL = new Set(["OWNER", "MEMBER", "COLLABORATOR"]);

const token = process.env.GITHUB_TOKEN ?? "";
const repository = process.env.REPOSITORY ?? "";
const eventName = process.env.EVENT_NAME ?? "";
const eventPath = process.env.EVENT_PATH ?? "";
const [owner = "", repo = ""] = repository.split("/");

interface SignatureEntry {
  github_login: string;
  signed_at: string;
  pull_request: number | null;
}

interface Registry {
  signatures: SignatureEntry[];
}

function fail(message: string): never {
  process.stderr.write(`${message}\n`);
  process.exit(1);
}

function enc(value: string | number): string {
  return encodeURIComponent(String(value));
}

function repoApi(...parts: Array<string | number>): string {
  const suffix = parts.map((part) => enc(part)).join("/");
  return `/repos/${enc(owner)}/${enc(repo)}${suffix.length > 0 ? `/${suffix}` : ""}`;
}

async function api(method: string, path: string, body?: unknown): Promise<unknown> {
  const target = new URL(path, API).toString();
  if (!target.startsWith("https://api.github.com/repos/")) {
    fail(`invalid GitHub API path: ${path}`);
  }
  const response = await fetch(target, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "thornwall-cla-bot",
      "Content-Type": "application/json",
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  }) as unknown as FetchResponseLike;
  const text = await response.text();
  if (!response.ok) {
    fail(`GitHub API ${method} ${path} failed with ${response.status}: ${text}`);
  }
  return text.length === 0 ? {} : JSON.parse(text);
}

function registryBody(registry: Registry): string {
  return [
    "CLA signatures registry managed by the CLA Assistant workflow. Do not edit manually.",
    "",
    "```json",
    JSON.stringify(registry, null, 2),
    "```",
  ].join("\n");
}

function parseRegistry(body: string): Registry {
  const match = body.match(/```json\s*([\s\S]*?)```/);
  if (!match) {
    return { signatures: [] };
  }
  const parsed = JSON.parse(match[1]) as { signatures?: SignatureEntry[] };
  return { signatures: Array.isArray(parsed.signatures) ? parsed.signatures : [] };
}

interface RegistryIssue {
  number: number;
  title: string;
  body: string | null;
  pull_request?: unknown;
}

async function loadRegistry(): Promise<{ issueNumber: number; registry: Registry }> {
  const issues = await api("GET", `${repoApi("issues")}?state=all&per_page=100`) as RegistryIssue[];
  const existing = issues.find(
    (item) => item.title === "CLA signatures" && item.pull_request === undefined,
  );
  const issue: RegistryIssue = existing ?? (await api("POST", repoApi("issues"), {
    title: "CLA signatures",
    body: registryBody({ signatures: [] }),
  }) as RegistryIssue);
  return { issueNumber: issue.number, registry: parseRegistry(issue.body ?? "") };
}

async function saveRegistry(issueNumber: number, registry: Registry): Promise<void> {
  await api("PATCH", repoApi("issues", issueNumber), {
    body: registryBody(registry),
  });
}

async function fileSignatures(): Promise<Set<string>> {
  try {
    const text = await Bun.file("CLA/signatures.json").text();
    const parsed = JSON.parse(text) as { signatures?: Array<{ github_login?: string }> };
    return new Set(
      (parsed.signatures ?? [])
        .map((entry) => entry.github_login)
        .filter((login): login is string => typeof login === "string"),
    );
  } catch {
    return new Set();
  }
}

async function hasSigned(login: string): Promise<boolean> {
  if ((await fileSignatures()).has(login)) {
    return true;
  }
  const { registry } = await loadRegistry();
  return registry.signatures.some((entry) => entry.github_login === login);
}

function exempt(login: string, association: string, labels: Array<{ name: string }>): boolean {
  return (
    INTERNAL.has(association) ||
    BOTS.has(login) ||
    labels.some((label) => label.name === "cla-signed")
  );
}

async function comment(prNumber: number, body: string): Promise<void> {
  const comments = await api(
    "GET",
    `${repoApi("issues", prNumber, "comments")}?per_page=100`,
  ) as Array<{ id: number; body: string; user: { login: string } | null }>;
  const existing = comments.find(
    (item) => item.user?.login === "github-actions[bot]" && item.body.includes(MARKER),
  );
  const payload = `${MARKER}\n${body}`;
  if (existing) {
    await api("PATCH", repoApi("issues", "comments", existing.id), { body: payload });
  } else {
    await api("POST", repoApi("issues", prNumber, "comments"), { body: payload });
  }
}

async function rerunCla(sha: string): Promise<void> {
  try {
    const workflow = await api(
      "GET",
      repoApi("actions", "workflows", "cla.yml"),
    ) as { id: number };
    const runs = await api(
      "GET",
      `${repoApi("actions", "workflows", workflow.id, "runs")}?event=pull_request_target&head_sha=${enc(sha)}&per_page=10`,
    ) as { workflow_runs?: Array<{ id: number }> };
    const latest = runs.workflow_runs?.[0];
    if (latest) {
      await api("POST", repoApi("actions", "runs", latest.id, "rerun"), {});
    }
  } catch (error) {
    process.stderr.write(`Unable to re-run CLA workflow: ${String(error)}\n`);
  }
}

async function main(): Promise<void> {
  if (!token || owner.length === 0 || repo.length === 0 || !eventPath) {
    return;
  }
  if (!/^[A-Za-z0-9_.-]+$/.test(owner) || !/^[A-Za-z0-9_.-]+$/.test(repo)) {
    fail("invalid repository name");
  }
  const event = JSON.parse(
    await Bun.file(eventPath).text(),
  ) as Record<string, any>;

  if (eventName === "issue_comment") {
    const issue = event.issue as { number: number; pull_request?: unknown };
    if (!issue?.pull_request) {
      return;
    }
    const body = String(event.comment?.body ?? "").trim();
    if (body !== SIGN_PHRASE && body !== "recheck") {
      return;
    }
    const pr = await api(
      "GET",
      repoApi("pulls", issue.number),
    ) as { user: { login: string }; author_association: string; labels: Array<{ name: string }>; head: { sha: string } };
    const commenter = String(event.comment?.user?.login ?? "");
    const author = pr.user.login;
    if (commenter !== author) {
      if (body === SIGN_PHRASE) {
        await comment(
          issue.number,
          `Only the pull request author (@${author}) can sign the CLA for this pull request.`,
        );
      }
      return;
    }
    if (exempt(author, pr.author_association, pr.labels)) {
      await rerunCla(pr.head.sha);
      return;
    }
    if (body === SIGN_PHRASE) {
      const { issueNumber, registry } = await loadRegistry();
      if (!registry.signatures.some((entry) => entry.github_login === author)) {
        registry.signatures.push({
          github_login: author,
          signed_at: new Date().toISOString(),
          pull_request: issue.number,
        });
        await saveRegistry(issueNumber, registry);
      }
      await comment(
        issue.number,
        `Thank you @${author}. Your CLA signature has been recorded and the CLA check is being re-run.`,
      );
    }
    await rerunCla(pr.head.sha);
    return;
  }

  if (eventName === "pull_request_target") {
    const pr = event.pull_request as {
      number: number;
      user: { login: string };
      author_association: string;
      labels: Array<{ name: string }>;
      head: { sha: string };
    };
    const author = pr.user.login;
    if (exempt(author, pr.author_association, pr.labels) || (await hasSigned(author))) {
      return;
    }
    // Ensure the registry issue exists even before the first signature.
    await loadRegistry();
    const claUrl = `${API.replace("api.github.com", "github.com")}/${owner}/${repo}/blob/alpha-0.x/CLA.md`;
    await comment(
      pr.number,
      [
        "Thank you for your contribution.",
        "",
        `Before this pull request can be reviewed and merged, please read the [Contributor License Agreement](${claUrl}) and sign it by posting a comment on this pull request with exactly this text:`,
        "",
        `\`${SIGN_PHRASE}\``,
        "",
        "Internal CyberPath contributors and allowlisted bots are covered automatically. Maintainers can apply the `cla-signed` label after verifying CLA acceptance by other means. Comment `recheck` after signing to re-run the CLA check.",
      ].join("\n"),
    );
    fail(`CLA signature required for external contributor @${author}.`);
  }
}

await main();

export {};
