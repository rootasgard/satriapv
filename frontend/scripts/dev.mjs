import { spawn } from "node:child_process";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const frontendDir = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const backendDir = resolve(frontendDir, "..", "backend");
const pythonCommand = process.env.PYTHON_EXECUTABLE || (process.platform === "win32" ? "python" : "python3");
const sleep = (milliseconds) => new Promise((resolvePromise) => setTimeout(resolvePromise, milliseconds));
let backendProcess;
let frontendProcess;
let stopping = false;

async function isApiReady() {
  try {
    const response = await fetch("http://127.0.0.1:8000/api", { signal: AbortSignal.timeout(1200) });
    if (!response.ok) return false;
    const body = await response.json();
    return body.system === "SATRIA-PV" && body.status === "online";
  } catch {
    return false;
  }
}

async function startBackend() {
  console.log("[dev] Memeriksa backend SATRIA-PV pada port 8000...");
  if (await isApiReady()) {
    console.log("[dev] Backend sudah aktif; menggunakan server yang berjalan.");
    return false;
  }

  backendProcess = spawn(pythonCommand, ["-m", "app.main", "--server", "--port", "8000"], {
    cwd: backendDir,
    stdio: "inherit",
    env: process.env,
  });
  backendProcess.on("error", (error) => {
    console.error(`[dev] Gagal menjalankan Python (${pythonCommand}): ${error.message}`);
    stop(1);
  });
  backendProcess.on("exit", (code) => {
    if (!stopping) {
      console.error(`[dev] Backend berhenti${code === null ? "" : ` dengan kode ${code}`}.`);
      stop(code || 1);
    }
  });

  for (let attempt = 0; attempt < 60; attempt += 1) {
    if (await isApiReady()) {
      console.log("[dev] Backend siap di http://localhost:8000.");
      return true;
    }
    if (backendProcess.exitCode !== null) break;
    await sleep(500);
  }

  throw new Error("Backend tidak siap. Periksa Python dan dependensi pada backend/requirements.txt.");
}

function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  if (frontendProcess && frontendProcess.exitCode === null) frontendProcess.kill();
  if (backendProcess && backendProcess.exitCode === null) backendProcess.kill();
  process.exitCode = code;
}

try {
  const startedBackend = await startBackend();
  const nextCli = resolve(frontendDir, "node_modules", "next", "dist", "bin", "next");
  frontendProcess = spawn(process.execPath, [nextCli, "dev", ...process.argv.slice(2)], {
    cwd: frontendDir,
    stdio: "inherit",
    env: process.env,
  });
  frontendProcess.on("error", (error) => {
    console.error(`[dev] Gagal menjalankan Next.js: ${error.message}`);
    stop(1);
  });
  frontendProcess.on("exit", (code) => {
    if (!stopping) stop(code || 0);
  });

  process.on("SIGINT", () => stop(0));
  process.on("SIGTERM", () => stop(0));
  if (!startedBackend) console.log("[dev] Backend eksternal tidak akan dihentikan saat Next.js ditutup.");
} catch (error) {
  console.error(`[dev] ${error instanceof Error ? error.message : String(error)}`);
  stop(1);
}
