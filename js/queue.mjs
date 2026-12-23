// Runs the slow operations (adding images, switching lists...) one after the other.
// Without this, images still being read could end up in the list opened in the meantime.

let last = Promise.resolve();
let count = 0;

export function runInOrder(task) {
  count += 1;
  const outcome = last.then(task).finally(() => { count -= 1; });
  last = outcome.catch(() => {}); // a failure must not block the operations that follow
  return outcome;
}

export function isBusy() {
  return count > 0;
}
