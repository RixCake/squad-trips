import { ReplitConnectors } from "@replit/connectors-sdk";
import { execSync } from "child_process";

const connectors = new ReplitConnectors();

async function main() {
  // Get authenticated user
  const userRes = await connectors.proxy("github", "/user", { method: "GET" });
  const user = await userRes.json() as { login: string; name: string };
  console.log(`Logged in as: ${user.login} (${user.name ?? ""})`);

  // Check if repo already exists
  const repoName = "squad-trips";
  const checkRes = await connectors.proxy("github", `/repos/${user.login}/${repoName}`, { method: "GET" });

  let repoUrl: string;

  if (checkRes.ok) {
    const existingRepo = await checkRes.json() as { html_url: string; clone_url: string };
    console.log(`Repository already exists: ${existingRepo.html_url}`);
    repoUrl = existingRepo.clone_url;
  } else {
    // Create new repo
    const createRes = await connectors.proxy("github", "/user/repos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: repoName,
        description: "Squad Trips - The group travel app that actually gets everyone on the plane",
        private: false,
        auto_init: false,
      }),
    });

    if (!createRes.ok) {
      const err = await createRes.text();
      throw new Error(`Failed to create repo: ${err}`);
    }

    const newRepo = await createRes.json() as { html_url: string; clone_url: string };
    console.log(`Created repository: ${newRepo.html_url}`);
    repoUrl = newRepo.clone_url;
  }

  // Get a token for git operations via connectors
  // We'll output the info needed for the git push command
  console.log(`REPO_URL=${repoUrl}`);
  console.log(`GITHUB_USERNAME=${user.login}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
