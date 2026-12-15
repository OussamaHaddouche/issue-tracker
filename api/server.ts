import { writeFileSync } from "node:fs";
import { createServer } from "node:http";
import issuesJson from "./issues.json";

type Issue = {
  id: number;
  title: string;
  description: string;
  labels: string[];
  priority: "High" | "Medium" | "Low" | null;
  createdAt: string;
  updatedAt: string;
};
const issues = issuesJson as Issue[];

const port = 3000;
const hostname = "127.0.0.1";

const server = createServer();

server.on("request", (request, response) => {
  console.log(request.url);
  if (request.method === "GET") {
    if (request.url === "/issues") {
      response.statusCode = 200;
      response.setHeader("Content-Type", "application/json");
      return response.end(JSON.stringify(issues));
    }
    if (request.url?.match(/^\/issues\/\d*$/)) {
      const issueId = Number(request.url.split("/issues/")[1]);
      const issue = issues.find((i) => i.id === issueId);
      if (issue) {
        response.statusCode = 200;
        response.setHeader("Content-Type", "application/json");
        return response.end(JSON.stringify(issue));
      }
      response.statusCode = 400;
      response.setHeader("Content-Type", "text/plain");
      return response.end(`Issue with id ${issueId} not found`);
    }
    response.statusCode = 404;
    return response.end();
  }
  if (request.method === "POST") {
    if (request.url === "/issues") {
      const chunks: Buffer[] = [];
      request.on("data", (chunk) => chunks.push(chunk));
      request.on("end", () => {
        const body = Buffer.concat(chunks).toString();

        let issuesData: unknown;
        try {
          issuesData = JSON.parse(body);
        } catch {
          response.statusCode = 400;
          response.setHeader("Content-Type", "text/plain");
          return response.end("Body must be valid JSON");
        }

        if (!Array.isArray(issuesData)) {
          response.statusCode = 400;
          response.setHeader("Content-Type", "text/plain");
          return response.end("Body must be an array of issues");
        }

        const allValid = issuesData.every(
          (issue) =>
            typeof issue === "object" &&
            issue !== null &&
            typeof issue.id === "number" &&
            typeof issue.title === "string" &&
            typeof issue.description === "string" &&
            Array.isArray(issue.labels) &&
            issue.labels.every((l: unknown) => typeof l === "string") &&
            ["High", "Medium", "Low", null].includes(issue.priority) &&
            typeof issue.createdAt === "string" &&
            typeof issue.updatedAt === "string",
        );
        if (!allValid) {
          response.statusCode = 400;
          response.setHeader("Content-Type", "text/plain");
          return response.end(
            "Each issue must have id, title, description, labels, priority, createdAt and updatedAt",
          );
        }

        writeFileSync(
          new URL("./issues.json", import.meta.url),
          JSON.stringify(issuesData, null, 2),
        );
        issues.length = 0;
        issues.push(...issuesData);

        response.statusCode = 200;
        response.setHeader("Content-Type", "application/json");
        return response.end(JSON.stringify(issues));
      });
      return;
    }
    response.statusCode = 404;
    return response.end();
  }
  response.statusCode = 405;
  response.setHeader("Allow", "GET, POST");
  return response.end();
});

server.listen(port, hostname, () => {
  console.log(`server listening on ${hostname}:${port}`);
});
