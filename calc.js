// Biorythme Miroir — moteur de calcul
// Formule validée contre l'app « Biorythm » v1.6.1 (JBD Software) :
//   n = nombre de jours écoulés depuis la naissance (jour de naissance = 0)
//   valeur = sin(2πn / période), de -1 (creux) à +1 (sommet)
//   pourcentage = (valeur + 1) / 2 × 100  → 0 % creux, 50 % ligne médiane, 100 % sommet
(function (root) {
  const CURVES = [
    { id: 'physique',     label: 'Physique',     period: 23, color: '#C4553A', main: true },
    { id: 'emotionnel',   label: 'Émotionnel',   period: 28, color: '#3F8F5F', main: true },
    { id: 'intellectuel', label: 'Intellectuel', period: 33, color: '#35589A', main: true },
    { id: 'intuitif',     label: 'Intuitif',     period: 38, color: '#8A5AA6', main: false },
    { id: 'esthetique',   label: 'Esthétique',   period: 43, color: '#B5734A', main: false },
    { id: 'conscience',   label: 'Conscience',   period: 48, color: '#D29A2E', main: false },
    { id: 'spirituel',    label: 'Spirituel',    period: 53, color: '#2E9C9C', main: false },
  ];

  const DAY = 86400000;

  // Dates "YYYY-MM-DD" → jour entier UTC (évite les décalages d'heure d'été)
  function dayNumber(iso) {
    const [y, m, d] = iso.split('-').map(Number);
    return Math.round(Date.UTC(y, m - 1, d) / DAY);
  }
  function daysSinceBirth(birthIso, dateIso) {
    return dayNumber(dateIso) - dayNumber(birthIso);
  }
  function value(period, n) {
    return Math.sin((2 * Math.PI * n) / period);
  }
  function percent(period, n) {
    return ((value(period, n) + 1) / 2) * 100;
  }
  // Jour critique « ligne médiane » : la courbe passe par 0 entre le jour n et n+1
  // (ou vaut exactement 0 le jour n).
  function isMidlineCritical(period, n) {
    const a = value(period, n), b = value(period, n + 1);
    return Math.abs(a) < 1e-9 || (a > 0) !== (b > 0);
  }
  // Croisement de deux courbes entre le jour n et n+1
  function curvesCross(p1, p2, n) {
    const a = value(p1, n) - value(p2, n);
    const b = value(p1, n + 1) - value(p2, n + 1);
    return Math.abs(a) < 1e-9 || (a > 0) !== (b > 0);
  }
  function phase(period, n) {
    if (isMidlineCritical(period, n)) return 'critique';
    const v = value(period, n), next = value(period, n + 1);
    return (v > 0 ? 'haute' : 'basse') + (next > v ? ', montante' : ', descendante');
  }

  const api = { CURVES, daysSinceBirth, value, percent, isMidlineCritical, curvesCross, phase };
  if (typeof module !== 'undefined') module.exports = api; else root.Bio = api;
})(this);
