/** Contact page: mounts the shell and offers the (dismissible) follow prompt. */
import { boot } from '../app.js';
import { scheduleJoinNudge } from '../ui/join.js';

async function main() {
  await boot({ active: 'contact' });
  // Someone on the contact page is already interested: offer the channels politely.
  scheduleJoinNudge({ delayMs: 12000 });
}

main();
