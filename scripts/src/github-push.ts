import { execSync } from "child_process";
import { readFileSync, writeFileSync } from "fs";

const token = process.env.GITHUB_TOKEN;
if (!token) throw new Error("GITHUB_TOKEN is not set");

const username = "RixCake";
const repoName = "squad-trips";
const remoteUrl = `https://${token}@github.com/${username}/${repoName}.git`;

// Read and update the git config directly
const configPath = "/home/runner/workspace/.git/config";
let config = readFileSync(configPath, "utf8");

// Remove any existing github remote section
config = config.replace(/\[remote "github"\][^\[]*/s, "");

// Add github remote
config += `\n[remote "github"]\n\turl = ${remoteUrl}\n\tfetch = +refs/heads/*:refs/remotes/github/*\n`;

writeFileSync(configPath, config);
console.log("Configured github remote.");

// Push to GitHub
console.log("Pushing to GitHub...");
execSync(`git push github HEAD:main --force`, { stdio: "inherit", cwd: "/home/runner/workspace" });
console.log(`\nDone! View your repo at: https://github.com/${username}/${repoName}`);
