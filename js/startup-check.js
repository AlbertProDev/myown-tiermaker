// A classic script, not a module: it is the only kind of script browsers will load
// when index.html is opened by double-clicking it (a file:// address).
// It makes the help message written in index.html appear right away.
if (location.protocol === 'file:') {
  document.documentElement.classList.add('opened-as-file');
}
