// Les défis sont stockés ici pour être faciles à modifier sans toucher à l'application.
// Les réponses numériques sont comparées avec la tolérance indiquée.
const PROBLEMS = [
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
