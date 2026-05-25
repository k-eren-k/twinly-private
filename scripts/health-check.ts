import { loadEnvConfig } from "@next/env";
loadEnvConfig(process.cwd());

import { runDiagnostics } from "../src/lib/diagnostics";

async function main() {
    try {
        const success = await runDiagnostics();
        if (!success && process.env.STRICT_HEALTH_CHECK === "true") {
            process.exit(1);
        }
    } catch (error) {
        console.error("Health check script failed to execute:", error);
        process.exit(1);
    }
}

main();
