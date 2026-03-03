import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function loadEnvironment(env = "qa") {
  const envPath = path.resolve(__dirname, "../environments", `${env}.env.json`);

  if (!fs.existsSync(envPath)) {
    throw new Error(`Environment file not found: ${envPath}`);
  }

  console.log(`Loading environment from: ${envPath}`);

  const raw = fs.readFileSync(envPath, "utf-8");
  const config = JSON.parse(raw);

  // Inject into process.env
  for (const [key, value] of Object.entries(config)) {
    process.env[key] = value;
  }

  // ✅ Validate AFTER injection
  const required = [
    "AUTH_URL",
    "CLIENT_ID",
    "CLIENT_SECRET",
    "GRANT_TYPE",
    "DB_HOST",
    "DB_PORT",
    "DB_USER",
    "DB_PASSWORD",
    "DB_NAME",
  ];

  for (const key of required) {
    if (!process.env[key]) {
      throw new Error(`❌ Missing required env variable: ${key}`);
    }
  }

  console.log(`Environment "${env}" loaded successfully.`);
  return config;
}