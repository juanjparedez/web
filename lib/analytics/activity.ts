import { sendUsage } from './client';
import { browserPage } from './paths';

const sent = new Set<string>();

export function resetActivity() {
  sent.clear();
}

export function markActivity(simulation?: string) {
  if (document.hidden || navigator.webdriver) return;
  const id = simulation ?? browserPage(location.pathname)?.toolId;
  if (!id || sent.has(id)) return;
  sent.add(id);
  sendUsage(simulation ? 'simulation_run' : 'tool_use', location.pathname, id);
}
