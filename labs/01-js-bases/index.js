// Lab 01 — Bases JavaScript
// Complète les TODO puis lance `npm run labs:01`.

const films = [
  { title: 'The Matrix', year: 1999, rating: 4.7 },
  { title: 'Inception', year: 2010, rating: 4.5 },
  { title: 'Parasite', year: 2019, rating: 4.8 },
  { title: 'Mad Max: Fury Road', year: 2015, rating: 4.3 },
]

function assert(label, condition) {
  console.log(`${condition ? 'OK ' : 'KO '} — ${label}`)
  if (!condition) process.exitCode = 1
}

// 1. Récupère les titres avec `map`.
const titles = films.map((film) => film.title)
assert('1. map -> titres', titles.length === films.length && titles[0] === 'The Matrix')

// 2. Garde les films sortis après 2010 avec `filter`.
const recent = films.filter((film) => film.year > 2010)
assert('2. filter -> films après 2010', recent.length === 2)

// 3. Calcule la note moyenne avec `reduce`.
const average = films.reduce((sum, film) => sum + film.rating, 0) / films.length
assert('3. reduce -> moyenne', Math.abs(average - 4.575) < 0.001)

// 4. Ajoute un film sans modifier le tableau d'origine (spread).
const withNewFilm = [...films, { title: 'Dune', year: 2021, rating: 4.6 }]
assert('4. immutabilité', films.length === 4 && withNewFilm.length === 5)

// 5. Affiche le film le mieux noté grâce au destructuring.
const [best] = [...films].sort((a, b) => b.rating - a.rating)
console.log(`   Meilleure note : ${best.title} (${best.rating})`)

console.log('\nLab 01 terminé.')
