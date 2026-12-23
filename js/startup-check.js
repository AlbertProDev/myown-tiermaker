// Script classique, et non un module : c'est le seul type de script que le navigateur
// accepte de charger quand index.html est ouvert par double-clic (adresse en file://).
// Il fait apparaître tout de suite le message d'aide écrit dans index.html.
if (location.protocol === 'file:') {
  document.documentElement.classList.add('opened-as-file');
}
