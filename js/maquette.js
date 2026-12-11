/* Sommaire flottant pour naviguer entre les pages pendant la présentation.
   À supprimer pour la mise en production (retirer la balise <script> correspondante). */
(function () {
  var PAGES = [
    ['index.html', 'Accueil'],
    ['solution-visioconference.html', 'Solution · Visio & connectivité'],
    ['secteur-education.html', 'Secteur · Éducation'],
    ['realisations.html', 'Réalisations'],
    ['realisation-fiche.html', 'Fiche cas client'],
    ['entreprise.html', "L'entreprise"],
    ['actualites.html', 'Actualités'],
    ['article.html', 'Article'],
    ['contact.html', 'Showroom & contact']
  ];
  var here = location.pathname.split('/').pop() || 'index.html';
  var wrap = document.createElement('div'); wrap.className = 'mq';
  var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'mq-btn';
  btn.setAttribute('aria-expanded', 'false'); btn.innerHTML = '<i></i>Pages de la maquette';
  var panel = document.createElement('nav'); panel.className = 'mq-panel'; panel.hidden = true;
  panel.setAttribute('aria-label', 'Pages de la maquette');
  panel.innerHTML = '<small>Maquette · Icone Technologies</small>' + PAGES.map(function (p) {
    return '<a href="' + p[0] + '"' + (p[0] === here ? ' aria-current="page"' : '') + '>' + p[1] + '</a>';
  }).join('');
  btn.addEventListener('click', function () { panel.hidden = !panel.hidden; btn.setAttribute('aria-expanded', String(!panel.hidden)); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); } });
  wrap.appendChild(panel); wrap.appendChild(btn); document.body.appendChild(wrap);
})();
