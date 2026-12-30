import van from "vanjs-core";

const NOTICE_MS = 6000;

export const notice = van.state(null);

let timer;
export function notify(text, { undo } = {}) {
  notice.val = { text, undo };
  clearTimeout(timer);
  timer = setTimeout(() => (notice.val = null), NOTICE_MS);
}
