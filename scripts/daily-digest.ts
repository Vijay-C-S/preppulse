import { analyze } from "../src/lib/analyze";
import { formatDigest, sendTelegram } from "../src/lib/notify/telegram";

const defaultDeps = { analyze, sendTelegram, now: () => new Date() };

export async function runDigest(env: Readonly<Record<string, string | undefined>>, deps = defaultDeps): Promise<number> {
  const cfHandle = env.CF_HANDLE?.trim();
  const lcHandle = env.LC_HANDLE?.trim();
  const token = env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = env.TELEGRAM_CHAT_ID?.trim();

  if (!token || !chatId || (!cfHandle && !lcHandle)) {
    const missing = [
      ...(!token ? ["TELEGRAM_BOT_TOKEN"] : []),
      ...(!chatId ? ["TELEGRAM_CHAT_ID"] : []),
      ...(!cfHandle && !lcHandle ? ["CF_HANDLE or LC_HANDLE"] : []),
    ];
    console.error(`Missing required configuration: ${missing.join(", ")}`);
    return 2;
  }

  try {
    const asOf = deps.now().toISOString();
    const result = await deps.analyze({ cfHandle, lcHandle, asOf });
    const delivery = await deps.sendTelegram({ token, chatId, text: formatDigest(result) });
    console.log(
      `planDay=${result.planDay} status=${result.status} items=${result.items.length} ` +
      `cf=${result.sources.cf.status} lc=${result.sources.lc.status} delivery=${delivery}`,
    );
    return delivery === "accepted" ? 0 : 1;
  } catch {
    console.error("Daily digest failed.");
    return 1;
  }
}

if (typeof require !== "undefined" && require.main === module) {
  void runDigest(process.env).then(code => { process.exitCode = code; });
}
