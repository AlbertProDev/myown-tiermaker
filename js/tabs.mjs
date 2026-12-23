// Lets the tabs of the app tell each other when a saved list has changed.
// Without this, two tabs showing the same list would overwrite each other's work.

const channel = new BroadcastChannel('myown-tiermaker');

export function tellOtherTabs(listId) {
  channel.postMessage(listId);
}

export function onOtherTabChange(listener) {
  channel.addEventListener('message', (event) => listener(event.data));
}
