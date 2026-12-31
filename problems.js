// Les défis sont stockés ici pour être faciles à modifier sans toucher à l'application.
// Les réponses numériques sont comparées avec la tolérance indiquée.
const CURATED_PROBLEMS = [
  {
    id: "somme-pairs",
    title: "La somme éclair",
    theme: "Arithmétique",
    difficulty: 1,
    statement: "Calcule la somme des entiers pairs de $2$ à $20$ inclus.",
    hints: [
      "Combien y a-t-il de termes dans cette suite ?",
      "Utilise la formule de la somme d'une suite arithmétique.",
      "La somme vaut $10\\times(2+20)/2$."
    ],
    answer: { value: 110, tolerance: 0 },
    solution: [
      "Les termes sont $2,4,\\ldots,20$. Il y en a $10$.",
      "La somme d'une suite arithmétique est $n\\frac{u_1+u_n}{2}$.",
      "Donc $10\\times\\frac{2+20}{2}=110$."
    ]
  },
  {
    id: "rectangle",
    title: "Un rectangle bien proportionné",
    theme: "Algèbre",
    difficulty: 2,
    statement: "Un rectangle a un périmètre de $34$ cm. Sa longueur dépasse sa largeur de $5$ cm. Quelle est son aire en cm$^2$ ?",
    hints: [
      "Le demi-périmètre est la somme de la longueur et de la largeur.",
      "Pose la largeur $x$ : la longueur vaut alors $x+5$.",
      "Résous $x+(x+5)=17$, puis multiplie les deux dimensions."
    ],
    answer: { value: 66, tolerance: 0 },
    solution: [
      "Notons $x$ la largeur. La longueur vaut $x+5$.",
      "Le demi-périmètre vaut $17$, donc $x+x+5=17$, d'où $x=6$.",
      "La longueur vaut $11$ cm et l'aire vaut $6\\times11=66$ cm$^2$."
    ]
  },
  {
    id: "point-mobile",
    title: "Le point voyageur",
    theme: "Géométrie",
    difficulty: 2,
    statement: "Dans le triangle $ABC$, la base $AB$ mesure $10$ cm et la hauteur issue de $C$ mesure $6$ cm. Le point $P$ se déplace sur $[AB]$. Quelle est la plus grande aire possible du triangle $ACP$, en cm$^2$ ? Déplace $P$ sur la figure pour explorer.",
    widget: {
      type: "triangle-slider",
      base: 10,
      height: 6,
      label: "Position de P sur AB"
    },
    hints: [
      "L'aire d'un triangle vaut la moitié du produit base × hauteur.",
      "La hauteur relative à la base $AP$ est toujours $6$ cm.",
      "L'aire augmente avec $AP$ : place $P$ à l'extrémité $B$."
    ],
    answer: { value: 30, tolerance: 0 },
    solution: [
      "Si $AP=x$, alors $0\\leq x\\leq10$ et l'aire de $ACP$ vaut $\\frac{x\\times6}{2}=3x$.",
      "Cette aire augmente quand $x$ augmente. Elle est maximale pour $x=10$, c'est-à-dire lorsque $P=B$.",
      "L'aire maximale est $\\frac{10\\times6}{2}=30$ cm$^2$."
    ]
  },
  {
    id: "combinaisons",
    title: "Le comité",
    theme: "Combinatoire",
    difficulty: 3,
    statement: "Un club compte $6$ élèves. Combien de comités différents de $2$ élèves peut-on former ? L'ordre des élèves dans un comité ne compte pas.",
    hints: [
      "Choisis d'abord un élève, puis un autre.",
      "Tu peux compter les paires ordonnées, puis diviser par deux.",
      "Il y a $6\\times5$ choix ordonnés. Divise par $2$."
    ],
    answer: { value: 15, tolerance: 0 },
    solution: [
      "Pour le premier élève, il y a $6$ choix. Pour le second, il en reste $5$.",
      "Cela donne $6\\times5=30$ paires ordonnées.",
      "Chaque comité a été compté deux fois : $30/2=15$ comités."
    ]
  },
  {
    id: "fraction",
    title: "L'équilibre des fractions",
    theme: "Algèbre",
    difficulty: 4,
    statement: "Trouve le nombre $x$ qui vérifie $\\frac{x}{3}+\\frac{x}{4}=14$.",
    hints: [
      "Additionne les coefficients de $x$.",
      "Un dénominateur commun pour $3$ et $4$ est $12$.",
      "On obtient $\\frac{7x}{12}=14$, donc $x=24$."
    ],
    answer: { value: 24, tolerance: 0 },
    solution: [
      "Le coefficient de $x$ vaut $\\frac13+\\frac14=\\frac7{12}$.",
      "Ainsi $\\frac7{12}x=14$.",
      "On multiplie par $\\frac{12}{7}$ : $x=14\\times\\frac{12}{7}=24$."
    ]
  },
  {
    id: "multiple-trois",
    title: "Multiples en série",
    theme: "Arithmétique",
    difficulty: 1,
    statement: "Combien d'entiers positifs strictement inférieurs à $50$ sont divisibles par $3$ ?",
    hints: [
      "Écris les multiples de $3$ jusqu'au plus grand qui reste inférieur à $50$.",
      "Le dernier multiple est $48$.",
      "Compte $3,6,9,\\ldots,48$."
    ],
    answer: { value: 16, tolerance: 0 },
    solution: [
      "Les multiples positifs de $3$ inférieurs à $50$ sont $3k$ avec $1\\leq k\\leq16$.",
      "Le plus grand est $3\\times16=48$.",
      "Il y en a donc $16$."
    ]
  },
  {
    id: "angle-triangle",
    title: "Le troisième angle",
    theme: "Géométrie",
    difficulty: 1,
    statement: "Un triangle a deux angles de $48^\\circ$ et $67^\\circ$. Quelle est la mesure, en degrés, de son troisième angle ?",
    hints: [
      "La somme des angles d'un triangle vaut $180^\\circ$.",
      "Additionne les deux angles connus.",
      "Calcule $180-48-67$."
    ],
    answer: { value: 65, tolerance: 0 },
    solution: [
      "La somme des trois angles d'un triangle est $180^\\circ$.",
      "Le troisième angle vaut $180^\\circ-(48^\\circ+67^\\circ)$.",
      "Il mesure $65^\\circ$."
    ]
  },
  {
    id: "equation-simple",
    title: "La balance",
    theme: "Algèbre",
    difficulty: 2,
    statement: "Résous l'équation $3x-7=20$. Quelle est la valeur de $x$ ?",
    hints: [
      "Commence par ajouter $7$ aux deux membres.",
      "Tu obtiens $3x=27$.",
      "Divise les deux membres par $3$."
    ],
    answer: { value: 9, tolerance: 0 },
    solution: [
      "On ajoute $7$ aux deux membres : $3x=27$.",
      "On divise par $3$ : $x=9$.",
      "Vérification : $3\\times9-7=20$."
    ]
  },
  {
    id: "poignee-main",
    title: "Poignées de main",
    theme: "Combinatoire",
    difficulty: 3,
    statement: "Cinq personnes se serrent la main une seule fois chacune. Combien de poignées de main sont échangées ?",
    hints: [
      "Chaque poignée correspond à une paire de personnes.",
      "Compte les paires sans tenir compte de l'ordre.",
      "Calcule $\\frac{5\\times4}{2}$."
    ],
    answer: { value: 10, tolerance: 0 },
    solution: [
      "Chaque personne peut serrer la main de $4$ autres, soit $5\\times4$ décomptes.",
      "Chaque poignée est comptée deux fois, une fois pour chaque personne.",
      "Le total est $\\frac{5\\times4}{2}=10$."
    ]
  },
  {
    id: "pourcentage",
    title: "Réduction en vitrine",
    theme: "Arithmétique",
    difficulty: 2,
    statement: "Un jeu coûte $80$ €. Son prix baisse de $15\\%$. Quel est son nouveau prix en euros ?",
    hints: [
      "Calcule d'abord le montant de la réduction.",
      "$15\\%$ de $80$ vaut $0{,}15\\times80$.",
      "Soustrais la réduction au prix initial."
    ],
    answer: { value: 68, tolerance: 0 },
    solution: [
      "La réduction vaut $0{,}15\\times80=12$ €.",
      "Le nouveau prix est $80-12$.",
      "Le jeu coûte donc $68$ €."
    ]
  },
  {
    id: "tirage-rouge",
    title: "Tirage sans remise",
    theme: "Logique / Probabilités",
    difficulty: 3,
    statement: "Un sac contient $3$ billes rouges et $2$ billes bleues. On tire $2$ billes sans remise. Quelle est la probabilité de tirer deux billes rouges ? Donne la réponse sous forme de fraction simplifiée ou de nombre décimal.",
    hints: [
      "La probabilité que la première bille soit rouge est $3/5$.",
      "Après une bille rouge, il reste $2$ rouges parmi $4$ billes.",
      "Multiplie $\\frac35$ par $\\frac24$."
    ],
    answer: { value: 0.3, tolerance: 0.000001 },
    solution: [
      "La probabilité que le premier tirage soit rouge est $\\frac35$.",
      "Après ce tirage, il reste $2$ billes rouges sur $4$, donc $\\frac24$.",
      "La probabilité cherchée est $\\frac35\\times\\frac24=\\frac{6}{20}=\\frac3{10}=0{,}3$."
    ]
  }
];

const GENERATED_THEMES = [
  "Combinatoire",
  "Géométrie",
  "Algèbre",
  "Arithmétique",
  "Logique / Probabilités"
];

function generatedGcd(a, b) {
  while (b !== 0) [a, b] = [b, a % b];
  return Math.abs(a);
}

function generatedChoose(n, k) {
  if (k < 0 || k > n) return 0;
  k = Math.min(k, n - k);
  let result = 1;
  for (let i = 1; i <= k; i++) result = result * (n - k + i) / i;
  return Math.round(result);
}

function generatedFactorial(n) {
  let result = 1;
  for (let i = 2; i <= n; i++) result *= i;
  return result;
}

function generatedFraction(numerator, denominator) {
  const divisor = generatedGcd(numerator, denominator);
  return `\\frac{${numerator / divisor}}{${denominator / divisor}}`;
}

function makeGeneratedProblem(theme, index, title, statement, answer, hints, solution, options = {}) {
  const family = Math.floor(index / 50);
  const variant = index % 50;
  const difficulty = 1 + Math.floor(family / 2);
  const problem = {
    id: `gen-${options.slug}-${family + 1}-${variant + 1}`,
    title: `${title} · ${String(variant + 1).padStart(2, "0")}`,
    theme,
    difficulty,
    statement,
    hints,
    answer: {
      value: answer,
      tolerance: options.tolerance === undefined
        ? (Number.isInteger(answer) ? 0 : 0.000001)
        : options.tolerance
    },
    solution
  };
  if (options.widget) problem.widget = options.widget;
  return problem;
}

// Chaque famille décline une même méthode sur 50 jeux de nombres différents.
function generateProblem(theme, index) {
  const family = Math.floor(index / 50);
  const variant = index % 50;
  const b = 1 + Math.floor(variant / 10);
  const themes = {
    "Combinatoire": {
      slug: "combinatoire",
      families: [
        () => {
          const n = 8 + variant % 10;
          const k = 2 + b;
          const answer = generatedChoose(n, k);
          return ["Le comité tournant", `Un club compte $${n}$ membres. Combien de comités de $${k}$ membres peut-on former si l'ordre ne compte pas ?`, answer,
            ["Un comité est un choix de personnes, pas une liste ordonnée.", `Utilise le coefficient binomial $\\binom{${n}}{${k}}$.`, `Calcule $\\frac{${n}!}{${k}!(${n}-${k})!}$.`],
            [`On choisit ${k} membres parmi ${n}.`, `$\\binom{${n}}{${k}}=\\frac{${n}!}{${k}!(${n}-${k})!}$.`, `On peut former ${answer} comités.`]];
        },
        () => {
          const n = 5 + variant;
          const answer = generatedChoose(n, 2);
          return ["Les poignées de main", `${n} personnes se rencontrent et chacune serre la main de toutes les autres une seule fois. Combien de poignées de main sont échangées ?`, answer,
            ["Chaque poignée correspond à une paire de personnes.", "Une paire ne dépend pas de l'ordre des deux personnes.", `Compte les paires avec $\\binom{${n}}{2}$.`],
            [`On choisit deux personnes parmi ${n}.`, `$\\binom{${n}}{2}=\\frac{${n}(${n}-1)}2$.`, `Il y a ${answer} poignées de main.`]];
        },
        () => {
          const n = 9 + variant % 10;
          const k = 2 + b;
          const answer = generatedFactorial(n) / generatedFactorial(n - k);
          return ["Les places numérotées", `${k} personnes distinctes choisissent des places parmi $${n}$ sièges numérotés. Combien d'installations sont possibles ?`, answer,
            ["L'ordre des places attribuées compte.", `Pour chaque personne, il reste un siège de moins : ${n}, puis ${n - 1}, etc.`, `Écris le produit de ${k} entiers consécutifs en partant de ${n}.`],
            [`Les choix successifs sont ${n}, ${n - 1}, …, ${n - k + 1}.`, `Le nombre d'installations vaut $\\frac{${n}!}{${n - k}!}$.`, `Le résultat est ${answer}.`]];
        },
        () => {
          const width = 2 + variant % 10;
          const height = 2 + b;
          const answer = generatedChoose(width + height, width);
          return ["Le quadrillage", `Sur un quadrillage, combien de plus courts chemins relient deux coins séparés par ${width} pas vers l'est et ${height} pas vers le nord ?`, answer,
            ["Chaque chemin contient ${width} pas vers l'est et ${height} vers le nord.".replace("${width}", width).replace("${height}", height), "Choisir les positions des pas vers l'est suffit à définir le chemin.", `Utilise $\\binom{${width + height}}{${width}}$.`],
            [`Un chemin contient ${width + height} pas au total.`, `On choisit ${width} positions parmi ${width + height} pour les pas vers l'est.`, `Il existe ${answer} plus courts chemins.`]];
        },
        () => {
          const n = 8 + variant % 10;
          const k = 2 + b;
          const answer = generatedChoose(n, k);
          return ["Le code à cases noires", `Une suite de ${n} cases contient exactement ${k} cases noires. Combien de suites différentes peut-on former ?`, answer,
            ["La position des cases noires détermine toute la suite.", `Choisis ${k} positions parmi les ${n} cases.`, `Le nombre est $\\binom{${n}}{${k}}$.`],
            [`On choisit les ${k} positions noires sans tenir compte de leur ordre.`, `$\\binom{${n}}{${k}}=\\frac{${n}!}{${k}!(${n}-${k})!}$.`, `Il y a ${answer} suites.`]];
        },
        () => {
          const n = 10 + variant % 10;
          const k = 2 + b;
          const answer = n * generatedChoose(n - 1, k - 1);
          return ["L'équipe avec capitaine", `Parmi ${n} personnes, on choisit une équipe de $${k}$ membres et l'un d'eux sera capitaine. Combien d'équipes avec capitaine peut-on former ?`, answer,
            ["Choisis d'abord le capitaine.", `Il reste ${n - 1} personnes et ${k - 1} places à remplir.`, `Après le choix du capitaine, compte $\\binom{${n - 1}}{${k - 1}}$.`],
            [`Le capitaine a ${n} choix possibles.`, `Les autres membres se choisissent de $\\binom{${n - 1}}{${k - 1}}$ façons.`, `Le nombre total est $${n}\\binom{${n - 1}}{${k - 1}}=${answer}$ façons.`]];
        },
        () => {
          const base = 3 + variant % 10;
          const length = 2 + b;
          const answer = base ** length;
          return ["Le cadenas à chiffres", `Un cadenas utilise des chiffres de $0$ à $${base - 1}$. Combien de codes de ${length} chiffres sont possibles si les répétitions sont autorisées ?`, answer,
            ["Chaque position peut recevoir n'importe quel chiffre.", `Il y a ${base} choix indépendants pour chacune des ${length} positions.`, `Calcule $${base}^{${length}}$.`],
            [`Le nombre de codes est le produit de ${length} facteurs égaux à ${base}.`, `$${base}^{${length}}=${answer}$.`, `Le cadenas admet ${answer} codes.`]];
        },
        () => {
          const objects = 3 + variant % 10;
          const boxes = 2 + b;
          const answer = generatedChoose(objects + boxes - 1, boxes - 1);
          return ["Les jetons identiques", `On répartit ${objects} jetons identiques entre ${boxes} boîtes distinctes. Une boîte peut rester vide. Combien de répartitions sont possibles ?`, answer,
            ["Représente les jetons par des étoiles et sépare les boîtes par des barres.", `Il faut placer ${boxes - 1} séparateurs parmi ${objects + boxes - 1} positions.`, `Utilise $\\binom{${objects + boxes - 1}}{${boxes - 1}}$.`],
            ["La méthode des étoiles et barres transforme la répartition en un arrangement de jetons et séparateurs.", `Le nombre vaut $\\binom{${objects + boxes - 1}}{${boxes - 1}}$.`, `On obtient ${answer} répartitions.`]];
        },
        () => {
          const n = 6 + variant % 10;
          const maxSize = 2 + b;
          let answer = 0;
          for (let k = 1; k <= maxSize; k++) answer += generatedChoose(n, k);
          return ["Les sous-équipes", `Dans un groupe de ${n} personnes, combien de sous-équipes non vides de ${maxSize} membres ou moins peut-on former ?`, answer,
            ["Sépare les choix selon la taille de l'équipe.", `Pour une équipe de taille $k$, il y a $\\binom{${n}}{k}$ possibilités.`, `Additionne les cas de $k=1$ à $k=${maxSize}$.`],
            [`On additionne $\\binom{${n}}{1}+\\binom{${n}}{2}+\\cdots+\\binom{${n}}{${maxSize}}$.`, `Cette somme vaut ${answer}.`, `Il existe ${answer} sous-équipes.`]];
        },
        () => {
          const firstGroup = 5 + variant % 10;
          const secondGroup = 2 + b;
          const answer = generatedChoose(firstGroup, 2) * secondGroup;
          return ["Le binôme et son relais", `On choisit deux personnes parmi ${firstGroup} candidats, puis un relais parmi ${secondGroup} autres candidats. Combien de groupes peut-on former ?`, answer,
            ["Les choix dans les deux groupes sont indépendants.", `Le binôme se choisit de $\\binom{${firstGroup}}{2}$ façons.`, `Multiplie ce nombre par les ${secondGroup} choix du relais.`],
            [`Le binôme peut être choisi de $\\binom{${firstGroup}}{2}=${generatedChoose(firstGroup, 2)}$ façons.`, `Pour chaque binôme, il y a ${secondGroup} relais possibles.`, `Le total est $${generatedChoose(firstGroup, 2)}\\times${secondGroup}=${answer}$.`]];
        }
      ]
    },
    "Géométrie": {
      slug: "geometrie",
      families: [
        () => {
          const base = 4 + variant % 10;
          const height = 3 + b;
          const answer = base * height / 2;
          return ["Le triangle mobile", `Un triangle a une base de $${base}$ cm et une hauteur de $${height}$ cm. Quelle est son aire en cm$^2$ ?`, answer,
            ["L'aire d'un triangle est la moitié du produit de sa base par sa hauteur.", "Repère la base et la hauteur perpendiculaire correspondante.", `Calcule $\\frac{${base}\\times${height}}2$.`],
            [`On utilise $A=\\frac{b\\times h}{2}$.`, `$A=\\frac{${base}\\times${height}}2=${answer}$.`, `L'aire vaut ${answer} cm$^2$.`],
            { widget: { type: "triangle-slider", base, height, label: "Position de P sur la base" } }];
        },
        () => {
          const width = 3 + variant % 10;
          const difference = 1 + b;
          const length = width + difference;
          const perimeter = 2 * (width + length);
          const answer = width * length;
          return ["Le rectangle secret", `Un rectangle a un périmètre de $${perimeter}$ cm. Sa longueur dépasse sa largeur de $${difference}$ cm. Quelle est son aire en cm$^2$ ?`, answer,
            ["Le demi-périmètre est la somme de la longueur et de la largeur.", `Pose la largeur $x$ et la longueur $x+${difference}$.`, `Résous $2x+${difference}=${perimeter / 2}$.`],
            [`La largeur vaut $(${perimeter / 2}-${difference})/2=${width}$ cm.`, `La longueur vaut $${width}+${difference}=${length}$ cm.`, `L'aire est $${width}\\times${length}=${answer}$ cm$^2$.`]];
        },
        () => {
          const angleA = 25 + variant % 10;
          const angleB = 40 + b;
          const answer = 180 - angleA - angleB;
          return ["Le troisième angle", `Deux angles d'un triangle mesurent $${angleA}^\\circ$ et $${angleB}^\\circ$. Quelle est la mesure du troisième angle ?`, answer,
            ["La somme des angles d'un triangle est toujours $180^\\circ$.", `Additionne d'abord ${angleA} et ${angleB}.`, `Soustrais cette somme à $180^\\circ$.`],
            [`Les deux angles connus totalisent $${angleA}+${angleB}=${angleA + angleB}^\\circ$.`, `Le troisième angle vaut $180-${angleA + angleB}$.`, `Il mesure ${answer} degrés.`]];
        },
        () => {
          const m = 7 + variant % 10;
          const n = 1 + b;
          const answer = m * m + n * n;
          return ["Le triangle rectangle", `Un triangle rectangle a pour côtés de l'angle droit $${m * m - n * n}$ cm et $${2 * m * n}$ cm. Quelle est la longueur de son hypoténuse ?`, answer,
            ["Utilise le théorème de Pythagore.", "Le carré de l'hypoténuse est la somme des carrés des deux autres côtés.", `Calcule $\\sqrt{${m * m - n * n}^2+${2 * m * n}^2}$.`],
            [`Par Pythagore, $c^2=${m * m - n * n}^2+${2 * m * n}^2$.`, `Ces côtés proviennent du triplet associé à $m=${m}$ et $n=${n}$ : l'hypoténuse est $m^2+n^2$.`, `La longueur cherchée est ${answer} cm.`]];
        },
        () => {
          const side = 3 + variant;
          const answer = side * side;
          return ["Le carré carrelé", `Un carré a un côté de $${side}$ cm. Quelle est son aire en cm$^2$ ?`, answer,
            ["L'aire d'un carré est le côté multiplié par lui-même.", `Écris $A=c^2$.`, `Calcule $${side}^2$.`],
            [`On utilise $A=c^2$.`, `$A=${side}^2=${answer}$.`, `L'aire du carré vaut ${answer} cm$^2$.`]];
        },
        () => {
          const length = 4 + variant % 10;
          const width = 5 + b * 2;
          const answer = 2 * (length + width);
          return ["Le tour du rectangle", `Un rectangle mesure $${length}$ cm sur $${width}$ cm. Quel est son périmètre ?`, answer,
            ["Le périmètre comprend deux longueurs et deux largeurs.", `Utilise $P=2(L+l)$.`, `Additionne ${length} et ${width}, puis double le résultat.`],
            [`$P=2(${length}+${width})$.`, `$P=2\\times${length + width}$.`, `Le périmètre vaut ${answer} cm.`]];
        },
        () => {
          const radius = 1 + variant;
          const answer = Math.round(Math.PI * radius * radius * 100) / 100;
          return ["Le disque circulaire", `Un disque a un rayon de $${radius}$ cm. Quelle est son aire en cm$^2$, arrondie au centième ? Utilise $\\pi\\approx3{,}14159$.`, answer,
            ["L'aire d'un disque est $\\pi r^2$.", `Élève le rayon au carré avant de multiplier par $\\pi$.`, `Arrondis le résultat à deux chiffres après la virgule.`],
            [`$A=\\pi r^2$.`, `$A\\approx3{,}14159\\times${radius}^2\\approx${answer}$.`, `L'aire arrondie au centième est ${answer} cm$^2$.`],
            { tolerance: 0.005 }];
        },
        () => {
          const sides = 3 + variant;
          const answer = (sides - 2) * 180;
          return ["Le polygone régulier", `Quelle est la somme des angles intérieurs d'un polygone convexe à ${sides} côtés ?`, answer,
            ["Un polygone à $n$ côtés se découpe en $n-2$ triangles.", "Chaque triangle apporte $180^\\circ$.", `Calcule $(${sides}-2)\\times180$.`],
            [`La somme vaut $(n-2)\\times180^\\circ$.`, `$(${sides}-2)\\times180^\\circ=${answer}^\\circ$.`, `La somme est ${answer} degrés.`]];
        },
        () => {
          const baseA = 3 + variant % 10;
          const baseB = 15 + b * 2;
          const height = 2 + variant % 5;
          const answer = (baseA + baseB) * height / 2;
          return ["Le trapèze du jardin", `Un trapèze a des bases parallèles de $${baseA}$ cm et $${baseB}$ cm et une hauteur de $${height}$ cm. Quelle est son aire ?`, answer,
            ["Additionne les deux bases parallèles.", "Multiplie leur somme par la hauteur puis divise par deux.", `Utilise $A=\\frac{(${baseA}+${baseB})\\times${height}}2$.`],
            [`La formule est $A=\\frac{(B+b)h}{2}$.`, `$A=\\frac{(${baseA}+${baseB})\\times${height}}2=${answer}$.`, `L'aire du trapèze est ${answer} cm$^2$.`]];
        },
        () => {
          const length = 2 + variant % 10;
          const width = 3 + b;
          const height = 2 + (length + width) % 7;
          const answer = length * width * height;
          return ["La boîte rectangulaire", `Une boîte mesure $${length}$ cm de long, $${width}$ cm de large et $${height}$ cm de haut. Quel est son volume ?`, answer,
            ["Le volume d'un pavé droit est longueur × largeur × hauteur.", `Multiplie d'abord $${length}$ par $${width}$.`, `Multiplie le résultat par $${height}$.`],
            [`$V=L\\times l\\times h$.`, `$V=${length}\\times${width}\\times${height}$.`, `Le volume est ${answer} cm$^3$.`]];
        }
      ]
    },
    "Arithmétique": {
      slug: "arithmetique",
      families: [
        () => {
          const count = 10 + variant;
          const multiple = 2 + b;
          const answer = multiple * count * (count + 1) / 2;
          return ["La somme des multiples", `Calcule la somme des ${count} premiers multiples positifs de $${multiple}$.`, answer,
            ["Ces multiples forment une suite arithmétique.", `Le premier vaut ${multiple} et le dernier vaut $${multiple * count}$.`, `Multiplie la moyenne des extrêmes par ${count}.`],
            [`La somme de la suite est $${count}\\times\\frac{${multiple}+${multiple * count}}2$.`, `Cela donne $${count}\\times${multiple * (count + 1) / 2}$.`, `La somme vaut ${answer}.`]];
        },
        () => {
          const divisor = 2 + variant % 10;
          const limit = 31 + b * 10;
          const answer = Math.floor((limit - 1) / divisor);
          return ["Les multiples avant la limite", `Combien d'entiers positifs strictement inférieurs à $${limit}$ sont divisibles par $${divisor}$ ?`, answer,
            ["Le dernier multiple admissible est le plus grand multiple inférieur à la limite.", `Divise ${limit - 1} par ${divisor} et prends la partie entière.`, `Le nombre de multiples est $\\lfloor\\frac{${limit - 1}}{${divisor}}\\rfloor$.`],
            [`Le nombre cherché est $\\lfloor(${limit}-1)/${divisor}\\rfloor$.`, `$\\lfloor${(limit - 1) / divisor}\\rfloor=${answer}$.`, `Il y en a ${answer}.`]];
        },
        () => {
          const price = 100 + b * 100;
          const percent = 5 + variant % 10;
          const answer = price * (100 - percent) / 100;
          return ["La réduction du jour", `Un article coûte $${price}$ €. Son prix baisse de $${percent}\\%$. Quel est son nouveau prix ?`, answer,
            ["Calcule le pourcentage du prix initial.", `La réduction vaut $${price}\\times${percent}/100$.`, "Soustrais la réduction au prix initial."],
            [`La réduction est $${price}\\times${percent}/100=${price * percent / 100}$ €.`, `$${price}-${price * percent / 100}=${answer}$.`, `Le nouveau prix est ${answer} €.`]];
        },
        () => {
          const amount = 100 * (1 + b);
          const percent = 5 + variant % 10;
          const answer = amount * (100 + percent) / 100;
          return ["La hausse en pourcentage", `Une somme de $${amount}$ € augmente de $${percent}\\%$. Quel est le montant après la hausse ?`, answer,
            ["Une hausse de $p\\%$ revient à multiplier par $1+p/100$.", `Calcule d'abord $${amount}\\times${percent}/100$.`, "Ajoute la hausse au montant initial."],
            [`La hausse vaut $${amount}\\times${percent}/100=${amount * percent / 100}$ €.`, `$${amount}+${amount * percent / 100}=${answer}$.`, `Le montant final est ${answer} €.`]];
        },
        () => {
          const first = 12 + variant % 10;
          const second = 20 + b * 3 + variant % 10;
          const answer = generatedGcd(first, second);
          return ["Le plus grand diviseur commun", `Quel est le PGCD de $${first}$ et $${second}$ ?`, answer,
            ["Cherche le plus grand entier qui divise les deux nombres.", `Applique l'algorithme d'Euclide en remplaçant le grand nombre par le reste.`, "Répète jusqu'à obtenir un reste nul."],
            [`L'algorithme d'Euclide donne $${second}=${Math.floor(second / first)}\\times${first}+${second % first}$.`, `En poursuivant les divisions euclidiennes, le dernier reste non nul est ${answer}.`, `Le PGCD est ${answer}.`]];
        },
        () => {
          const first = 2 + variant % 10;
          const second = 3 + b;
          const divisor = generatedGcd(first, second);
          const answer = first / divisor * second;
          return ["Le plus petit multiple commun", `Quel est le PPCM de $${first}$ et $${second}$ ?`, answer,
            ["Le PPCM est le plus petit entier divisible par chacun des deux nombres.", "Utilise la relation $\\operatorname{PGCD}(a,b)\\times\\operatorname{PPCM}(a,b)=ab$.", `Le PGCD de ${first} et ${second} vaut ${divisor}.`],
            [`$\\operatorname{PPCM}(a,b)=\\frac{a\\times b}{\\operatorname{PGCD}(a,b)}$.`, `$\\operatorname{PPCM}(${first},${second})=\\frac{${first}\\times${second}}{${divisor}}=${answer}$.`, `Le PPCM vaut ${answer}.`]];
        },
        () => {
          const firstTerm = 2 + variant % 10;
          const difference = 1 + b;
          const termNumber = 5 + variant;
          const answer = firstTerm + (termNumber - 1) * difference;
          return ["Le terme de la suite", `Une suite arithmétique commence par $${firstTerm}$ et augmente de $${difference}$ à chaque terme. Quel est son terme numéro ${termNumber} ?`, answer,
            ["Entre le premier terme et le terme numéro $n$, il y a $n-1$ augmentations.", `Ajoute ${termNumber - 1} fois la raison ${difference}.`, `Utilise $u_n=u_1+(n-1)r$.`],
            [`$u_n=u_1+(n-1)r$.`, `$u_{${termNumber}}=${firstTerm}+(${termNumber}-1)\\times${difference}=${answer}$.`, `Le terme demandé est ${answer}.`]];
        },
        () => {
          const divisor = 2 + variant % 10;
          const quotient = 3 + b;
          const remainder = variant % divisor;
          const dividend = divisor * quotient + remainder;
          return ["Le quotient caché", `Dans la division euclidienne de $${dividend}$ par $${divisor}$, quel est le quotient ?`, quotient,
            ["Une division euclidienne s'écrit dividende = diviseur × quotient + reste.", `Le reste vaut ${remainder}, qui est inférieur au diviseur.`, `Isole le quotient dans $${dividend}=${divisor}q+${remainder}$.`],
            [`$${dividend}=${divisor}\\times q+${remainder}$.`, `Donc $q=(${dividend}-${remainder})/${divisor}=${quotient}$.`, `Le quotient est ${quotient}.`]];
        },
        () => {
          const larger = 20 + variant;
          const smaller = 1 + b;
          const answer = larger * larger - smaller * smaller;
          return ["La différence des carrés", `Calcule $${larger}^2-${smaller}^2$ sans développer les deux carrés séparément.`, answer,
            ["Reconnais une identité remarquable.", `Utilise $a^2-b^2=(a-b)(a+b)$.`, `Calcule $(${larger}-${smaller})(${larger}+${smaller})$.`],
            [`$a^2-b^2=(a-b)(a+b)$.`, `$(${larger}-${smaller})(${larger}+${smaller})=${larger - smaller}\\times${larger + smaller}$.`, `Le résultat vaut ${answer}.`]];
        },
        () => {
          const meters = 1 + variant;
          const answer = meters * 100;
          return ["Les centimètres du ruban", `Un ruban mesure ${meters} m. Combien cela représente-t-il de centimètres ?`, answer,
            ["Un mètre contient 100 centimètres.", `Multiplie le nombre de mètres par 100.`, `Calcule $${meters}\\times100$.`],
            [`$1$ m $=100$ cm.`, `$${meters}\\times100=${answer}$.`, `Le ruban mesure ${answer} cm.`]];
        }
      ]
    },
    "Algèbre": {
      slug: "algebre",
      families: [
        () => {
          const coefficient = 2 + variant % 10;
          const constant = 3 + b;
          const x = 2 + variant;
          const rightSide = coefficient * x + constant;
          return ["La balance équilibrée", `Résous l'équation $${coefficient}x+${constant}=${rightSide}$. Quelle est la valeur de $x$ ?`, x,
            ["Isole le terme qui contient $x$.", `Soustrais ${constant} des deux côtés.`, `Divise ensuite par ${coefficient}.`],
            [`$${coefficient}x=${rightSide}-${constant}=${coefficient * x}$.`, `$x=${coefficient * x}/${coefficient}$.`, `La solution est $x=${x}$.`]];
        },
        () => {
          const coefficient = 2 + variant % 10;
          const offset = 1 + b;
          const x = 5 + variant;
          const rightSide = coefficient * (x - offset);
          return ["L'équation à parenthèses", `Résous $${coefficient}(x-${offset})=${rightSide}$.`, x,
            ["Divise chaque membre par le coefficient.", `On obtient $x-${offset}=${x - offset}$.`, `Ajoute ${offset} aux deux membres.`],
            [`$x-${offset}=${rightSide}/${coefficient}=${x - offset}$.`, `On ajoute ${offset} : $x=${x - offset}+${offset}$.`, `La solution est $x=${x}$.`]];
        },
        () => {
          const first = 5 + variant % 10;
          const second = 2 + b;
          const answer = 4 * first * second;
          return ["L'identité remarquable", `Calcule $(a+b)^2-(a-b)^2$ pour $a=${first}$ et $b=${second}$.`, answer,
            ["Reconnais une différence de deux carrés.", `Utilise $u^2-v^2=(u-v)(u+v)$.`, "Remplace ensuite par les valeurs de $a$ et $b$."],
            [`$(a+b)^2-(a-b)^2=[(a+b)-(a-b)][(a+b)+(a-b)]$.`, `Cela se simplifie en $2b\\times2a=4ab$.`, `$4\\times${first}\\times${second}=${answer}$.`]];
        },
        () => {
          const x = 2 + variant % 10;
          const y = 3 + b;
          const sum = x + y;
          const secondResult = 2 * x - y;
          return ["Le système à deux inconnues", `Dans le système $x+y=${sum}$ et $2x-y=${secondResult}$, quelle est la valeur de $x$ ?`, x,
            ["Additionne les deux équations pour éliminer $y$.", `Tu obtiens $3x=${sum + secondResult}$.`, `Divise par 3.`],
            [`$(x+y)+(2x-y)=${sum}+(${secondResult})$.`, `$3x=${sum + secondResult}$, donc $x=${(sum + secondResult) / 3}$.`, `La valeur cherchée est ${x}.`]];
        },
        () => {
          const rootA = 1 + variant % 10;
          const rootB = 11 + b;
          const answer = rootA * rootB;
          return ["Le produit des racines", `L'équation $x^2-${rootA + rootB}x+${answer}=0$ a deux racines. Quel est leur produit ?`, answer,
            ["Pour $x^2-sx+p=0$, le produit des racines vaut $p$.", "Tu peux aussi factoriser le trinôme.", `Repère le terme constant de l'équation.`],
            [`Le trinôme se factorise en $(x-${rootA})(x-${rootB})=0$.`, `Les racines sont ${rootA} et ${rootB}.`, `Leur produit vaut $${rootA}\\times${rootB}=${answer}$.`]];
        },
        () => {
          const denominatorA = 2 + variant % 10;
          const denominatorB = 3 + b;
          const x = 4 + variant % 7;
          const numerator = x * (denominatorA + denominatorB);
          const denominator = denominatorA * denominatorB;
          const divisor = generatedGcd(numerator, denominator);
          const rightSide = generatedFraction(numerator / divisor, denominator / divisor);
          return ["Les fractions équilibrées", `Résous $\\frac{x}{${denominatorA}}+\\frac{x}{${denominatorB}}=${rightSide}$.`, x,
            ["Factorise $x$ dans le membre de gauche.", `Le coefficient de $x$ est $\\frac{${denominatorA + denominatorB}}{${denominator}}$.`, `Divise le membre de droite par ce coefficient.`],
            [`$x\\left(\\frac1{${denominatorA}}+\\frac1{${denominatorB}}\\right)=${rightSide}$.`, `Le coefficient de $x$ est $\\frac{${denominatorA + denominatorB}}{${denominator}}$.`, `Après simplification, $x=${x}$.`]];
        },
        () => {
          const x = 1 + variant;
          const answer = 2 * x * x - 3 * x + 5;
          return ["Le polynôme évalué", `Calcule $2x^2-3x+5$ pour $x=${x}$.`, answer,
            ["Remplace chaque $x$ par ${x}.".replace("${x}", x), "Effectue d'abord la puissance.", "Termine les multiplications puis les additions et soustractions."],
            [`$2\\times${x}^2-3\\times${x}+5$.`, `$2\\times${x * x}-${3 * x}+5=${2 * x * x - 3 * x}+5$.`, `La valeur du polynôme est ${answer}.`]];
        },
        () => {
          const rootA = 3 + variant % 10;
          const rootB = 2 + b;
          const answer = -rootA * rootB;
          return ["Le produit des solutions", `L'équation $(x-${rootA})(x+${rootB})=0$ a deux solutions. Quel est leur produit ?`, answer,
            ["Un produit est nul si au moins un facteur est nul.", `Résous séparément $x-${rootA}=0$ et $x+${rootB}=0$.`, "Multiplie les deux solutions."],
            [`Les solutions sont $x=${rootA}$ et $x=-${rootB}$.`, `Leur produit est négatif car les signes sont opposés.`, `$${rootA}\\times(-${rootB})=${answer}$.`]];
        },
        () => {
          const slope = 2 + variant % 10;
          const intercept = 1 + b;
          const n = 5 + variant;
          const answer = slope * n + intercept;
          return ["La suite linéaire", `Une suite est définie par $u_n=${slope}n+${intercept}$. Calcule $u_{${n}}$.`, answer,
            ["Remplace $n$ par l'indice demandé.", `Calcule d'abord ${slope} fois ${n}.`, `Ajoute ensuite ${intercept}.`],
            [`$u_{${n}}=${slope}\\times${n}+${intercept}$.`, `$u_{${n}}=${slope * n}+${intercept}$.`, `Le terme vaut ${answer}.`]];
        },
        () => {
          const coefficient = 2 + variant % 10;
          const x = 1 + variant;
          const rightSide = (x + coefficient) ** 2 - x ** 2;
          return ["Les carrés qui s'annulent", `Résous $(x+${coefficient})^2-x^2=${rightSide}$.`, x,
            ["Développe le carré $(x+a)^2$.", "Les termes en $x^2$ s'annulent.", `Résous l'équation linéaire restante.`],
            [`$(x+${coefficient})^2-x^2=2\\times${coefficient}x+${coefficient}^2$.`, `$${2 * coefficient}x+${coefficient ** 2}=${rightSide}$, donc $x=${x}$.`, `La solution est ${x}.`]];
        }
      ]
    },
    "Logique / Probabilités": {
      slug: "logique",
      families: [
        () => {
          const red = 2 + variant % 10;
          const blue = 1 + b;
          const probability = red / (red + blue) * (red - 1) / (red + blue - 1);
          return ["Deux billes rouges", `Un sac contient ${red} billes rouges et ${blue} billes bleues. On tire deux billes sans remise. Quelle est la probabilité d'obtenir deux rouges ?`, probability,
            ["Calcule la probabilité que la première bille soit rouge.", `Après une bille rouge, il reste ${red - 1} rouges parmi ${red + blue - 1} billes.`, "Multiplie les probabilités des deux tirages."],
            [`$P=\\frac{${red}}{${red + blue}}\\times\\frac{${red - 1}}{${red + blue - 1}}$.`, `Le produit vaut ${probability.toFixed(6)} environ.`, `La probabilité est ${probability}.`]];
        },
        () => {
          const tosses = 6 + variant % 10;
          const heads = 1 + b;
          const probability = generatedChoose(tosses, heads) / (2 ** tosses);
          return ["Les piles exactement", `On lance une pièce équilibrée ${tosses} fois. Quelle est la probabilité d'obtenir exactement ${heads} fois pile ?`, probability,
            ["Chaque suite de lancers a la même probabilité.", `Il y a $\\binom{${tosses}}{${heads}}$ suites avec exactement ${heads} piles.`, `Le nombre total de suites est $2^{${tosses}}$.`],
            [`$P=\\frac{\\binom{${tosses}}{${heads}}}{2^{${tosses}}}$.`, `$\\binom{${tosses}}{${heads}}=${generatedChoose(tosses, heads)}$ et $2^{${tosses}}=${2 ** tosses}$.`, `La probabilité vaut ${probability}.`]];
        },
        () => {
          const red = 2 + variant % 10;
          const blue = 2 + b;
          const probability = 2 * red * blue / ((red + blue) * (red + blue - 1));
          return ["Une rouge et une bleue", `Un sac contient ${red} billes rouges et ${blue} billes bleues. On tire deux billes sans remise. Quelle est la probabilité d'en obtenir une de chaque couleur ?`, probability,
            ["Il y a deux ordres possibles : rouge puis bleue, ou bleue puis rouge.", `Calcule la probabilité du premier ordre : $\\frac{${red}}{${red + blue}}\\times\\frac{${blue}}{${red + blue - 1}}$.`, "Ajoute la probabilité de l'ordre inverse."],
            [`Les deux ordres ont ensemble une probabilité $\\frac{2\\times${red}\\times${blue}}{${red + blue}(${red + blue - 1})}$.`, `Le résultat est ${probability.toFixed(6)} environ.`, `La probabilité cherchée vaut ${probability}.`]];
        },
        () => {
          const red = 1 + variant % 10;
          const blue = 1 + b;
          const probability = (red / (red + blue)) ** 2;
          return ["Deux tirages avec remise", `Un sac contient ${red} billes rouges et ${blue} billes bleues. On tire une bille, on la remet, puis on recommence. Quelle est la probabilité de tirer deux rouges ?`, probability,
            ["La remise rend les deux tirages indépendants.", `À chaque tirage, la probabilité d'obtenir rouge est $\\frac{${red}}{${red + blue}}$.`, "Multiplie cette probabilité par elle-même."],
            [`$P=\\frac{${red}}{${red + blue}}\\times\\frac{${red}}{${red + blue}}$.`, `$P=(${red}/${red + blue})^2$.`, `La probabilité vaut ${probability}.`]];
        },
        () => {
          const start = 1 + variant % 10;
          const sectors = 4 + b;
          const last = start + sectors - 1;
          const answer = (start + last) / 2;
          return ["La roue équilibrée", `Une roue équilibrée comporte ${sectors} secteurs numérotés consécutivement de ${start} à ${last}. Quelle est l'espérance du numéro obtenu ?`, answer,
            ["Chaque numéro a la même probabilité.", "Pour une suite de valeurs équidistantes équiprobables, l'espérance est la moyenne des extrêmes.", `Calcule $\\frac{${start}+${last}}2$.`],
            [`Les numéros vont de ${start} à ${last} avec la même probabilité.`, `$E=\\frac{${start}+${last}}2=${answer}$.`, `L'espérance est ${answer}.`]];
        },
        () => {
          const firstTerm = 2 + variant % 10;
          const difference = 2 + b;
          const answer = firstTerm + 5 * difference;
          return ["La suite mystérieuse", `Une suite commence par ${firstTerm} et augmente toujours de ${difference}. Quel est le sixième terme ?`, answer,
            ["La suite est arithmétique.", "Entre le premier et le sixième terme, il y a cinq écarts.", `Ajoute cinq fois ${difference} au premier terme.`],
            [`$u_6=u_1+5r$.`, `$u_6=${firstTerm}+5\\times${difference}=${answer}$.`, `Le sixième terme est ${answer}.`]];
        },
        () => {
          const divisor = 2 + variant % 10;
          const low = 10 + b * 10;
          const high = low + 60 + variant % 7;
          const answer = Math.floor(high / divisor) - Math.floor((low - 1) / divisor);
          return ["Les entiers divisibles", `Combien d'entiers de $${low}$ à $${high}$ inclus sont divisibles par $${divisor}$ ?`, answer,
            ["Compte les multiples jusqu'à ${high} puis retire ceux strictement avant ${low}.".replace("${high}", high).replace("${low}", low), `Le nombre jusqu'à ${high} est $\\lfloor${high}/${divisor}\\rfloor$.`, `Soustrais $\\lfloor${low - 1}/${divisor}\\rfloor$.`],
            [`Jusqu'à ${high}, il y a $\\lfloor${high}/${divisor}\\rfloor=${Math.floor(high / divisor)}$ multiples.`, `Avant ${low}, il y en a $\\lfloor${low - 1}/${divisor}\\rfloor=${Math.floor((low - 1) / divisor)}$.`, `La différence donne ${answer} entiers.`]];
        },
        () => {
          const redA = 1 + variant % 10;
          const blueA = 1 + b;
          const redB = blueA + 1;
          const blueB = redA + 2;
          const probabilityA = redA / (redA + blueA);
          const probabilityB = redB / (redB + blueB);
          const answer = probabilityA / (probabilityA + probabilityB);
          return ["Le choix du sac", `On choisit au hasard l'un de deux sacs. Le sac A contient ${redA} rouges et ${blueA} bleues ; le sac B contient ${redB} rouges et ${blueB} bleues. Sachant que la bille tirée est rouge, quelle est la probabilité qu'elle vienne du sac A ?`, answer,
            ["Les deux sacs sont choisis avec la même probabilité.", `Calcule $P(rouge|A)=\\frac{${redA}}{${redA + blueA}}$ et $P(rouge|B)=\\frac{${redB}}{${redB + blueB}}$.`, "Divise la probabilité d'un tirage rouge depuis A par la somme des probabilités rouges depuis A et B."],
            [`Les probabilités conditionnelles sont ${probabilityA.toFixed(4)} pour A et ${probabilityB.toFixed(4)} pour B.`, `$P(A|rouge)=\\frac{P(rouge|A)}{P(rouge|A)+P(rouge|B)}$.`, `La probabilité cherchée est ${answer}.`]];
        },
        () => {
          const sides = 8 + variant % 10;
          const threshold = 1 + b;
          const answer = (sides - threshold) / sides;
          return ["Le dé aux grandes faces", `Un dé équilibré a des faces numérotées de 1 à ${sides}. Quelle est la probabilité d'obtenir un résultat strictement supérieur à ${threshold} ?`, answer,
            ["Compte les résultats possibles au-dessus de ${threshold}.".replace("${threshold}", threshold), `Il y a ${sides} résultats équiprobables au total.`, `Divise le nombre de résultats favorables par ${sides}.`],
            [`Les résultats favorables sont ${threshold + 1} à ${sides}, soit ${sides - threshold} résultats.`, `$P=\\frac{${sides - threshold}}{${sides}}$.`, `La probabilité vaut ${answer}.`]];
        },
        () => {
          const sidesA = 2 + variant % 10;
          const sidesB = 2 + b;
          const answer = sidesA * sidesB;
          return ["Les deux dés différents", `On lance deux dés indépendants : le premier a ${sidesA} faces et le second ${sidesB} faces. Combien de couples de résultats sont possibles ?`, answer,
            ["Pour chaque résultat du premier dé, le second peut donner chacune de ses faces.", `Il y a ${sidesA} choix pour le premier et ${sidesB} pour le second.`, `Multiplie les deux nombres de choix.`],
            [`Le principe multiplicatif donne $${sidesA}\\times${sidesB}$.`, `$${sidesA}\\times${sidesB}=${answer}$.`, `Il y a ${answer} couples possibles.`]];
        }
      ]
    }
  };
  const familyFactory = themes[theme].families[family];
  const [title, statement, answer, hints, solution, options] = familyFactory();
  return makeGeneratedProblem(theme, index, title, statement, answer, hints, solution, {
    slug: themes[theme].slug,
    ...(options || {})
  });
}

const GENERATED_PROBLEMS = [];
for (const theme of GENERATED_THEMES) {
  const curatedCount = CURATED_PROBLEMS.filter(problem => problem.theme === theme).length;
  for (let index = 0; index < Math.max(0, 500 - curatedCount); index++) {
    GENERATED_PROBLEMS.push(generateProblem(theme, index));
  }
}

const PROBLEMS = [...CURATED_PROBLEMS, ...GENERATED_PROBLEMS];
