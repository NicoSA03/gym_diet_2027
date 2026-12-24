// Semana de muestra del bloque B2. Solo incluye datos del plan y de los alimentos.
const dataset = {
 "workouts": [
  {
   "name": "Fuerza A",
   "subtitle": "Empuje y cuádriceps",
   "time": "65-80 min",
   "warm": 10,
   "exercises": [
    {
     "name": "Sentadilla trasera",
     "sets": 5,
     "reps": "3-5",
     "rir": "RIR 2",
     "rest": 180,
     "body": false,
     "cue": "Barra alta y baja hasta que el fémur pase la paralela."
    },
    {
     "name": "Press banca",
     "sets": 5,
     "reps": "3-5",
     "rir": "RIR 2",
     "rest": 180,
     "body": false,
     "cue": "Escápulas retraídas, pies clavados y arco lumbar natural."
    },
    {
     "name": "Peso muerto rumano con mancuernas",
     "sets": 3,
     "reps": "6-8",
     "rir": "RIR 2",
     "rest": 120,
     "body": false,
     "cue": "Mancuernas rozando el muslo; para cuando la lumbar empiece a redondearse."
    },
    {
     "name": "Remo sentado en máquina",
     "sets": 3,
     "reps": "6-8",
     "rir": "RIR 2",
     "rest": 120,
     "body": false,
     "cue": "Pecho apoyado, codos pegados y tira hacia el ombligo apretando las escápulas."
    },
    {
     "name": "Flexión clásica",
     "sets": 2,
     "reps": "10-12",
     "rir": "RIR 2",
     "rest": 90,
     "body": true,
     "cue": "Cuerpo recto y pecho al suelo; pasadas las 20, lastre con disco."
    },
    {
     "name": "Curl de bíceps con barra Z",
     "sets": 2,
     "reps": "10-12",
     "rir": "RIR 2",
     "rest": 90,
     "body": false,
     "cue": "Codos pegados al costado y sin balanceo."
    },
    {
     "name": "Elevación de talones",
     "sets": 3,
     "reps": "15-20",
     "rir": "RIR 2",
     "rest": 60,
     "body": false,
     "cue": "Pausa de un segundo arriba y estiramiento completo abajo."
    },
    {
     "name": "Encogimientos con mancuernas",
     "sets": 3,
     "reps": "15-20",
     "rir": "RIR 2",
     "rest": 60,
     "body": false,
     "cue": "Sube los hombros hacia las orejas, pausa de un segundo y baja del todo; sin girar los hombros."
    }
   ],
   "core": [
    "Plancha frontal",
    "Giro ruso con balón"
   ]
  },
  {
   "name": "Carrera de calidad",
   "subtitle": "VO2máx y umbral",
   "time": "50-60 min",
   "warm": 15,
   "exercises": [],
   "core": null
  },
  {
   "name": "Fuerza B",
   "subtitle": "Tirón y cadena posterior",
   "time": "65-75 min",
   "warm": 10,
   "exercises": [
    {
     "name": "Peso muerto convencional",
     "sets": 5,
     "reps": "3-5",
     "rir": "RIR 2",
     "rest": 180,
     "body": false,
     "cue": "Espalda neutra y barra pegada a las piernas; si has dormido poco, baja el peso."
    },
    {
     "name": "Dominadas lastradas",
     "sets": 5,
     "reps": "3-5",
     "rir": "RIR 2",
     "rest": 180,
     "body": true,
     "cue": "Agarre prono a hombro y medio; si no haces 5 limpias, con goma."
    },
    {
     "name": "Zancada búlgara",
     "sets": 3,
     "reps": "6-8",
     "rir": "RIR 2",
     "rest": 120,
     "body": false,
     "cue": "Mancuernas en las manos y pie trasero en el banco."
    },
    {
     "name": "Press militar de pie",
     "sets": 3,
     "reps": "6-8",
     "rir": "RIR 2",
     "rest": 120,
     "body": false,
     "cue": "De pie, con glúteo y abdomen apretados."
    },
    {
     "name": "Fondos en paralelas",
     "sets": 2,
     "reps": "10-12",
     "rir": "RIR 2",
     "rest": 90,
     "body": true,
     "cue": "Torso algo inclinado hacia delante y baja hasta que el hombro quede a la altura del codo; pasadas las 15, lastre con cinturón."
    },
    {
     "name": "Curl martillo",
     "sets": 2,
     "reps": "10-12",
     "rir": "RIR 2",
     "rest": 90,
     "body": false,
     "cue": "Agarre neutro, codos pegados y sin balanceo; trabaja braquial y antebrazo."
    },
    {
     "name": "Elevación de talones",
     "sets": 3,
     "reps": "15-20",
     "rir": "RIR 2",
     "rest": 60,
     "body": false,
     "cue": "Pausa de un segundo arriba y estiramiento completo abajo."
    }
   ],
   "core": [
    "Plancha lateral",
    "Giro ruso con balón y pies elevados"
   ]
  },
  {
   "name": "Tirada larga",
   "subtitle": "Base aeróbica en Z2",
   "time": "45-80 min",
   "warm": 10,
   "exercises": [],
   "core": null
  },
  {
   "name": "Fuerza C",
   "subtitle": "Funcional y densidad",
   "time": "65-75 min",
   "warm": 10,
   "exercises": [
    {
     "name": "Sentadilla jaca",
     "sets": 5,
     "reps": "3-5",
     "rir": "RIR 2",
     "rest": 180,
     "body": false,
     "cue": "Espalda pegada al respaldo y baja hasta que el fémur pase la paralela sin despegar los talones."
    },
    {
     "name": "Press inclinado con mancuernas",
     "sets": 5,
     "reps": "3-5",
     "rir": "RIR 2",
     "rest": 180,
     "body": false,
     "cue": "Banco a 30°, no más."
    },
    {
     "name": "Hip thrust",
     "sets": 3,
     "reps": "6-8",
     "rir": "RIR 2",
     "rest": 120,
     "body": false,
     "cue": "Barbilla metida y pausa de un segundo arriba."
    },
    {
     "name": "Remo con mancuerna a una mano",
     "sets": 3,
     "reps": "6-8",
     "rir": "RIR 2",
     "rest": 120,
     "body": false,
     "cue": "Rodilla y mano en el banco; tira con el codo."
    },
    {
     "name": "Elevaciones laterales",
     "sets": 2,
     "reps": "10-12",
     "rir": "RIR 2",
     "rest": 90,
     "body": false,
     "cue": "Sube hasta la altura del hombro y baja despacio."
    },
    {
     "name": "Face pull",
     "sets": 2,
     "reps": "10-12",
     "rir": "RIR 2",
     "rest": 90,
     "body": false,
     "cue": "A la altura de la cara, con los codos por encima de las muñecas."
    },
    {
     "name": "Crunch en polea alta",
     "sets": 2,
     "reps": "10-12",
     "rir": "RIR 2",
     "rest": 90,
     "body": false,
     "cue": "De rodillas y con la cuerda junto a la cabeza, enrolla las costillas hacia la pelvis; la cadera no se mueve."
    }
   ],
   "core": [
    "Hollow hold",
    "Giro ruso con balón de pie"
   ]
  }
 ],
 "food": {
  "Aceite de oliva virgen ex.": [
   900,
   0,
   0,
   100
  ],
  "Aguacate": [
   160,
   2,
   2,
   15
  ],
  "Almendras": [
   600,
   21,
   5,
   53
  ],
  "Alubias cocidas (bote)": [
   100,
   7,
   15,
   0.6
  ],
  "Arroz redondo Hacendado": [
   344,
   8.2,
   75,
   1
  ],
  "Atún claro al natural": [
   110,
   25,
   0,
   1
  ],
  "Batata doce congelada": [
   163,
   1.6,
   26,
   5
  ],
  "Batido proteínas (botella)": [
   60,
   6,
   5.5,
   1.5
  ],
  "Bolsita de fruta": [
   65,
   0.4,
   15,
   0.2
  ],
  "Carne picada vacuno y cerdo": [
   230,
   18,
   0.5,
   17
  ],
  "Champiñón laminado": [
   22,
   3,
   1,
   0.3
  ],
  "Claras de huevo (brik)": [
   48,
   11,
   0.7,
   0.2
  ],
  "Copos de avena Hacendado": [
   375,
   13.5,
   59.9,
   7
  ],
  "Creatina monohidrato": [
   0,
   0,
   0,
   0
  ],
  "Crema de cacahuete": [
   600,
   25,
   12,
   50
  ],
  "Fajitas 100% integrales": [
   271,
   9.3,
   41,
   5.8
  ],
  "Filete de pavo": [
   105,
   22,
   0,
   1.5
  ],
  "Fuet": [
   440,
   25,
   2,
   37
  ],
  "Garbanzos cocidos (bote)": [
   120,
   7,
   16,
   2.5
  ],
  "Gazpacho (brik)": [
   40,
   0.8,
   3.5,
   2.5
  ],
  "Guisantes congelados": [
   80,
   5.5,
   11,
   0.4
  ],
  "Huevos": [
   150,
   12.5,
   0.5,
   11.1
  ],
  "Jamón serrano (lonchas)": [
   245,
   31,
   0.5,
   13
  ],
  "Judías verdes congeladas": [
   31,
   1.9,
   4.2,
   0.2
  ],
  "Kéfir natural": [
   74,
   3.9,
   5.1,
   4.2
  ],
  "Leche semidesnatada": [
   46,
   3.2,
   4.8,
   1.6
  ],
  "Lentejas cocidas (bote)": [
   95,
   7,
   14,
   0.5
  ],
  "Manzana": [
   52,
   0.3,
   12,
   0.2
  ],
  "Merluza congelada": [
   82,
   18,
   0.5,
   1.2
  ],
  "Nueces": [
   654,
   15,
   7,
   65
  ],
  "Pan de semillas": [
   271,
   11,
   43,
   5.1
  ],
  "Pasta integral": [
   350,
   13,
   63,
   2.5
  ],
  "Patata": [
   80,
   2,
   17,
   0.1
  ],
  "Pavo en lonchas": [
   124,
   20,
   1,
   5
  ],
  "Pechuga de pollo": [
   108,
   22,
   0.5,
   1.8
  ],
  "Pimiento y cebolla": [
   30,
   1,
   5.5,
   0.2
  ],
  "Plátano": [
   89,
   1.1,
   20,
   0.3
  ],
  "Proteína en polvo": [
   366,
   78,
   6.3,
   3.3
  ],
  "Queso rallado (ingred.)": [
   380,
   26,
   2,
   29
  ],
  "Salmón congelado hacendado": [
   223,
   20,
   0,
   16
  ],
  "Ternera magra (babilla)": [
   130,
   21,
   0.5,
   5
  ],
  "Tomate cherry": [
   20,
   1,
   3,
   0.2
  ],
  "Tomate frito Hacendado": [
   74,
   1.4,
   9.2,
   3.2
  ],
  "Tortitas de arroz integral": [
   380,
   8,
   80,
   2.8
  ],
  "Verdura congelada": [
   40,
   2.5,
   5,
   0.4
  ],
  "Verduras asadas (batch)": [
   45,
   1.5,
   5,
   2
  ],
  "Yogur natural": [
   60,
   4,
   4.5,
   3
  ],
  "Zumo de naranja exprimido": [
   45,
   0.7,
   10.4,
   0.2
  ],
  "Ñoquis de patata": [
   174,
   4.5,
   37.6,
   0.4
  ]
 },
 "blocks": {
  "P": {
   "label": "Pre-entreno",
   "time": "06:30",
   "choices": [
    [
     "Plátano y batido",
     [
      [
       "Plátano",
       100
      ],
      [
       "Proteína en polvo",
       13
      ],
      [
       "Tortitas de arroz integral",
       30
      ]
     ]
    ],
    [
     "Avena líquida",
     [
      [
       "Leche semidesnatada",
       250
      ],
      [
       "Copos de avena Hacendado",
       22
      ],
      [
       "Tortitas de arroz integral",
       20
      ]
     ]
    ],
    [
     "De bolsillo",
     [
      [
       "Pan de semillas",
       50
      ],
      [
       "Crema de cacahuete",
       9
      ],
      [
       "Proteína en polvo",
       10
      ]
     ]
    ]
   ]
  },
  "D": {
   "label": "Desayuno post-entreno",
   "time": "08:45",
   "choices": [
    [
     "Tortitas de avena",
     [
      [
       "Copos de avena Hacendado",
       55
      ],
      [
       "Claras de huevo (brik)",
       150
      ],
      [
       "Huevos",
       65
      ],
      [
       "Leche semidesnatada",
       150
      ],
      [
       "Plátano",
       100
      ],
      [
       "Pan de semillas",
       100
      ],
      [
       "Jamón serrano (lonchas)",
       50
      ],
      [
       "Aceite de oliva virgen ex.",
       10
      ],
      [
       "Crema de cacahuete",
       20
      ],
      [
       "Creatina monohidrato",
       5
      ],
      [
       "Zumo de naranja exprimido",
       200
      ]
     ]
    ],
    [
     "Salado",
     [
      [
       "Huevos",
       180
      ],
      [
       "Jamón serrano (lonchas)",
       60
      ],
      [
       "Fuet",
       20
      ],
      [
       "Pan de semillas",
       100
      ],
      [
       "Aceite de oliva virgen ex.",
       15
      ],
      [
       "Yogur natural",
       250
      ],
      [
       "Plátano",
       100
      ],
      [
       "Creatina monohidrato",
       5
      ],
      [
       "Zumo de naranja exprimido",
       200
      ]
     ]
    ],
    [
     "Batido con prisa",
     [
      [
       "Leche semidesnatada",
       150
      ],
      [
       "Kéfir natural",
       200
      ],
      [
       "Copos de avena Hacendado",
       55
      ],
      [
       "Plátano",
       100
      ],
      [
       "Crema de cacahuete",
       20
      ],
      [
       "Proteína en polvo",
       30
      ],
      [
       "Creatina monohidrato",
       5
      ],
      [
       "Huevos",
       120
      ],
      [
       "Pan de semillas",
       100
      ],
      [
       "Zumo de naranja exprimido",
       200
      ]
     ]
    ],
    [
     "Avena con kéfir",
     [
      [
       "Copos de avena Hacendado",
       55
      ],
      [
       "Leche semidesnatada",
       150
      ],
      [
       "Kéfir natural",
       210
      ],
      [
       "Proteína en polvo",
       20
      ],
      [
       "Creatina monohidrato",
       5
      ],
      [
       "Huevos",
       120
      ],
      [
       "Pan de semillas",
       100
      ],
      [
       "Aceite de oliva virgen ex.",
       10
      ],
      [
       "Jamón serrano (lonchas)",
       30
      ],
      [
       "Plátano",
       100
      ],
      [
       "Zumo de naranja exprimido",
       200
      ]
     ]
    ]
   ]
  },
  "C": {
   "label": "Comida",
   "time": "14:00",
   "choices": [
    [
     "Ñoquis con pollo",
     [
      [
       "Ñoquis de patata",
       260
      ],
      [
       "Pan de semillas",
       80
      ],
      [
       "Pechuga de pollo",
       185
      ],
      [
       "Verdura congelada",
       200
      ],
      [
       "Queso rallado (ingred.)",
       15
      ],
      [
       "Aceite de oliva virgen ex.",
       18
      ]
     ]
    ],
    [
     "Lentejas con huevo",
     [
      [
       "Lentejas cocidas (bote)",
       250
      ],
      [
       "Arroz redondo Hacendado",
       60
      ],
      [
       "Pan de semillas",
       80
      ],
      [
       "Huevos",
       180
      ],
      [
       "Verdura congelada",
       150
      ],
      [
       "Aceite de oliva virgen ex.",
       24
      ]
     ]
    ],
    [
     "Pasta con ternera",
     [
      [
       "Pasta integral",
       110
      ],
      [
       "Tomate frito Hacendado",
       100
      ],
      [
       "Pan de semillas",
       80
      ],
      [
       "Ternera magra (babilla)",
       170
      ],
      [
       "Champiñón laminado",
       150
      ],
      [
       "Queso rallado (ingred.)",
       15
      ],
      [
       "Aceite de oliva virgen ex.",
       10
      ]
     ]
    ],
    [
     "Batata con pollo",
     [
      [
       "Batata doce congelada",
       260
      ],
      [
       "Pan de semillas",
       80
      ],
      [
       "Pechuga de pollo",
       210
      ],
      [
       "Guisantes congelados",
       120
      ],
      [
       "Aceite de oliva virgen ex.",
       15
      ]
     ]
    ],
    [
     "Arroz con salmón",
     [
      [
       "Arroz redondo Hacendado",
       110
      ],
      [
       "Pan de semillas",
       80
      ],
      [
       "Salmón congelado hacendado",
       200
      ],
      [
       "Verdura congelada",
       200
      ],
      [
       "Aceite de oliva virgen ex.",
       5
      ]
     ]
    ],
    [
     "Pollo con patata y arroz",
     [
      [
       "Patata",
       260
      ],
      [
       "Arroz redondo Hacendado",
       60
      ],
      [
       "Pan de semillas",
       80
      ],
      [
       "Pechuga de pollo",
       210
      ],
      [
       "Verduras asadas (batch)",
       200
      ],
      [
       "Aceite de oliva virgen ex.",
       20
      ]
     ]
    ],
    [
     "Garbanzos con atún",
     [
      [
       "Garbanzos cocidos (bote)",
       260
      ],
      [
       "Patata",
       200
      ],
      [
       "Pan de semillas",
       80
      ],
      [
       "Atún claro al natural",
       110
      ],
      [
       "Verduras asadas (batch)",
       200
      ],
      [
       "Aceite de oliva virgen ex.",
       24
      ]
     ]
    ],
    [
     "Pasta con pollo",
     [
      [
       "Pasta integral",
       110
      ],
      [
       "Tomate frito Hacendado",
       100
      ],
      [
       "Pan de semillas",
       80
      ],
      [
       "Pechuga de pollo",
       170
      ],
      [
       "Champiñón laminado",
       200
      ],
      [
       "Aceite de oliva virgen ex.",
       15
      ]
     ]
    ],
    [
     "Arroz con pavo",
     [
      [
       "Arroz redondo Hacendado",
       110
      ],
      [
       "Pan de semillas",
       80
      ],
      [
       "Filete de pavo",
       215
      ],
      [
       "Verdura congelada",
       250
      ],
      [
       "Aceite de oliva virgen ex.",
       20
      ]
     ]
    ],
    [
     "Merluza con patata y arroz",
     [
      [
       "Patata",
       260
      ],
      [
       "Arroz redondo Hacendado",
       60
      ],
      [
       "Pan de semillas",
       80
      ],
      [
       "Merluza congelada",
       195
      ],
      [
       "Guisantes congelados",
       220
      ],
      [
       "Aceite de oliva virgen ex.",
       25
      ]
     ]
    ],
    [
     "Garbanzos con pollo",
     [
      [
       "Garbanzos cocidos (bote)",
       260
      ],
      [
       "Patata",
       200
      ],
      [
       "Pan de semillas",
       80
      ],
      [
       "Pechuga de pollo",
       170
      ],
      [
       "Tomate cherry",
       200
      ],
      [
       "Aceite de oliva virgen ex.",
       15
      ]
     ]
    ],
    [
     "Batata con ternera",
     [
      [
       "Batata doce congelada",
       260
      ],
      [
       "Pan de semillas",
       80
      ],
      [
       "Ternera magra (babilla)",
       175
      ],
      [
       "Champiñón laminado",
       250
      ],
      [
       "Aceite de oliva virgen ex.",
       20
      ]
     ]
    ],
    [
     "Lentejas con pavo",
     [
      [
       "Lentejas cocidas (bote)",
       250
      ],
      [
       "Arroz redondo Hacendado",
       60
      ],
      [
       "Pan de semillas",
       80
      ],
      [
       "Filete de pavo",
       130
      ],
      [
       "Verdura congelada",
       155
      ],
      [
       "Aceite de oliva virgen ex.",
       25
      ]
     ]
    ],
    [
     "Pasta con atún",
     [
      [
       "Pasta integral",
       110
      ],
      [
       "Tomate frito Hacendado",
       100
      ],
      [
       "Pan de semillas",
       80
      ],
      [
       "Atún claro al natural",
       135
      ],
      [
       "Tomate cherry",
       150
      ],
      [
       "Aceite de oliva virgen ex.",
       20
      ]
     ]
    ],
    [
     "Fajitas de pollo",
     [
      [
       "Fajitas 100% integrales",
       150
      ],
      [
       "Arroz redondo Hacendado",
       60
      ],
      [
       "Pechuga de pollo",
       200
      ],
      [
       "Pimiento y cebolla",
       250
      ],
      [
       "Tomate frito Hacendado",
       60
      ],
      [
       "Aceite de oliva virgen ex.",
       10
      ]
     ]
    ],
    [
     "Fajitas de ternera",
     [
      [
       "Fajitas 100% integrales",
       150
      ],
      [
       "Arroz redondo Hacendado",
       50
      ],
      [
       "Ternera magra (babilla)",
       170
      ],
      [
       "Pimiento y cebolla",
       250
      ],
      [
       "Tomate frito Hacendado",
       60
      ],
      [
       "Yogur natural",
       100
      ]
     ]
    ],
    [
     "Judías verdes con patata y huevo",
     [
      [
       "Judías verdes congeladas",
       250
      ],
      [
       "Patata",
       255
      ],
      [
       "Pan de semillas",
       75
      ],
      [
       "Arroz redondo Hacendado",
       50
      ],
      [
       "Huevos",
       65
      ],
      [
       "Claras de huevo (brik)",
       300
      ],
      [
       "Aceite de oliva virgen ex.",
       25
      ]
     ]
    ],
    [
     "Tortilla de patata con jamón",
     [
      [
       "Patata",
       255
      ],
      [
       "Pan de semillas",
       75
      ],
      [
       "Arroz redondo Hacendado",
       55
      ],
      [
       "Huevos",
       60
      ],
      [
       "Claras de huevo (brik)",
       195
      ],
      [
       "Jamón serrano (lonchas)",
       50
      ],
      [
       "Aceite de oliva virgen ex.",
       15
      ],
      [
       "Tomate cherry",
       200
      ]
     ]
    ],
    [
     "Tortilla francesa",
     [
      [
       "Huevos",
       65
      ],
      [
       "Claras de huevo (brik)",
       300
      ],
      [
       "Patata",
       265
      ],
      [
       "Pan de semillas",
       85
      ],
      [
       "Arroz redondo Hacendado",
       50
      ],
      [
       "Tomate cherry",
       200
      ],
      [
       "Aceite de oliva virgen ex.",
       20
      ]
     ]
    ]
   ]
  },
  "S1": {
   "label": "Frutos secos",
   "time": "17:00",
   "choices": [
    [
     "Nueces",
     [
      [
       "Nueces",
       40
      ]
     ]
    ],
    [
     "Almendras",
     [
      [
       "Almendras",
       40
      ]
     ]
    ],
    [
     "Mezcla",
     [
      [
       "Nueces",
       20
      ],
      [
       "Almendras",
       20
      ]
     ]
    ]
   ]
  },
  "S2": {
   "label": "Potito de fruta",
   "time": "19:30",
   "choices": [
    [
     "Bolsita de fruta",
     [
      [
       "Bolsita de fruta",
       100
      ]
     ]
    ],
    [
     "Bolsita grande",
     [
      [
       "Bolsita de fruta",
       120
      ]
     ]
    ],
    [
     "Plátano",
     [
      [
       "Plátano",
       95
      ]
     ]
    ]
   ]
  },
  "N": {
   "label": "Cena",
   "time": "22:00",
   "choices": [
    [
     "Gazpacho y pollo",
     [
      [
       "Gazpacho (brik)",
       250
      ],
      [
       "Pechuga de pollo",
       150
      ],
      [
       "Pan de semillas",
       85
      ]
     ]
    ],
    [
     "Arroz con pollo",
     [
      [
       "Arroz redondo Hacendado",
       70
      ],
      [
       "Pechuga de pollo",
       150
      ],
      [
       "Verdura congelada",
       150
      ]
     ]
    ],
    [
     "Atún y gazpacho",
     [
      [
       "Gazpacho (brik)",
       250
      ],
      [
       "Atún claro al natural",
       145
      ],
      [
       "Pan de semillas",
       85
      ]
     ]
    ],
    [
     "Alubias con huevo",
     [
      [
       "Alubias cocidas (bote)",
       240
      ],
      [
       "Huevos",
       120
      ],
      [
       "Claras de huevo (brik)",
       150
      ],
      [
       "Verdura congelada",
       120
      ]
     ]
    ],
    [
     "Ñoquis con pollo",
     [
      [
       "Ñoquis de patata",
       170
      ],
      [
       "Pechuga de pollo",
       150
      ],
      [
       "Champiñón laminado",
       150
      ]
     ]
    ],
    [
     "Patata y huevos",
     [
      [
       "Patata",
       230
      ],
      [
       "Huevos",
       120
      ],
      [
       "Filete de pavo",
       100
      ]
     ]
    ],
    [
     "Merluza con batata",
     [
      [
       "Batata doce congelada",
       125
      ],
      [
       "Merluza congelada",
       210
      ],
      [
       "Guisantes congelados",
       150
      ]
     ]
    ],
    [
     "Pasta con pavo",
     [
      [
       "Pasta integral",
       60
      ],
      [
       "Tomate frito Hacendado",
       80
      ],
      [
       "Filete de pavo",
       130
      ],
      [
       "Guisantes congelados",
       110
      ],
      [
       "Aceite de oliva virgen ex.",
       5
      ]
     ]
    ],
    [
     "Arroz con merluza",
     [
      [
       "Arroz redondo Hacendado",
       55
      ],
      [
       "Merluza congelada",
       215
      ],
      [
       "Verdura congelada",
       180
      ],
      [
       "Aceite de oliva virgen ex.",
       5
      ]
     ]
    ],
    [
     "Patata con atún",
     [
      [
       "Patata",
       275
      ],
      [
       "Atún claro al natural",
       105
      ],
      [
       "Huevos",
       70
      ],
      [
       "Tomate cherry",
       180
      ]
     ]
    ],
    [
     "Garbanzos con pavo",
     [
      [
       "Garbanzos cocidos (bote)",
       270
      ],
      [
       "Filete de pavo",
       110
      ],
      [
       "Verdura congelada",
       100
      ]
     ]
    ],
    [
     "Lentejas con pollo",
     [
      [
       "Lentejas cocidas (bote)",
       300
      ],
      [
       "Pechuga de pollo",
       125
      ],
      [
       "Champiñón laminado",
       100
      ]
     ]
    ],
    [
     "Alubias con pavo",
     [
      [
       "Alubias cocidas (bote)",
       330
      ],
      [
       "Filete de pavo",
       110
      ],
      [
       "Champiñón laminado",
       100
      ]
     ]
    ],
    [
     "Ñoquis con ternera",
     [
      [
       "Ñoquis de patata",
       150
      ],
      [
       "Ternera magra (babilla)",
       130
      ],
      [
       "Champiñón laminado",
       250
      ]
     ]
    ],
    [
     "Ensalada de garbanzos con atún",
     [
      [
       "Garbanzos cocidos (bote)",
       295
      ],
      [
       "Atún claro al natural",
       95
      ],
      [
       "Pimiento y cebolla",
       100
      ]
     ]
    ],
    [
     "Patata con pollo y verduras asadas",
     [
      [
       "Patata",
       265
      ],
      [
       "Pechuga de pollo",
       155
      ],
      [
       "Verduras asadas (batch)",
       100
      ],
      [
       "Queso rallado (ingred.)",
       15
      ]
     ]
    ],
    [
     "Judías verdes con patata y huevo",
     [
      [
       "Judías verdes congeladas",
       195
      ],
      [
       "Patata",
       240
      ],
      [
       "Huevos",
       70
      ],
      [
       "Claras de huevo (brik)",
       250
      ]
     ]
    ],
    [
     "Tortilla de patata con jamón",
     [
      [
       "Patata",
       275
      ],
      [
       "Huevos",
       60
      ],
      [
       "Claras de huevo (brik)",
       225
      ],
      [
       "Jamón serrano (lonchas)",
       20
      ],
      [
       "Tomate cherry",
       80
      ]
     ]
    ],
    [
     "Tortilla francesa",
     [
      [
       "Huevos",
       60
      ],
      [
       "Claras de huevo (brik)",
       240
      ],
      [
       "Pan de semillas",
       85
      ],
      [
       "Tomate cherry",
       200
      ]
     ]
    ]
   ]
  },
  "T2": {
   "label": "Segunda parada del turno",
   "time": "21:00",
   "choices": [
    [
     "Frutos secos y lonchas de pavo",
     [
      [
       "Nueces",
       40
      ],
      [
       "Bolsita de fruta",
       100
      ],
      [
       "Tortitas de arroz integral",
       45
      ],
      [
       "Pavo en lonchas",
       70
      ]
     ]
    ],
    [
     "Botella y lonchas de pavo",
     [
      [
       "Batido proteínas (botella)",
       330
      ],
      [
       "Almendras",
       30
      ],
      [
       "Tortitas de arroz integral",
       45
      ],
      [
       "Pavo en lonchas",
       70
      ]
     ]
    ],
    [
     "Fruta, almendras y lonchas de pavo",
     [
      [
       "Almendras",
       40
      ],
      [
       "Manzana",
       200
      ],
      [
       "Tortitas de arroz integral",
       45
      ],
      [
       "Pavo en lonchas",
       70
      ]
     ]
    ]
   ]
  },
  "T": {
   "label": "Kit de turno de bar",
   "time": "01:00",
   "choices": [
    [
     "Frutos secos, batido y lonchas de jamón",
     [
      [
       "Nueces",
       42
      ],
      [
       "Plátano",
       100
      ],
      [
       "Proteína en polvo",
       20
      ],
      [
       "Tortitas de arroz integral",
       45
      ],
      [
       "Jamón serrano (lonchas)",
       60
      ]
     ]
    ],
    [
     "Botella, almendras y lonchas de jamón",
     [
      [
       "Batido proteínas (botella)",
       330
      ],
      [
       "Almendras",
       38
      ],
      [
       "Bolsita de fruta",
       100
      ],
      [
       "Tortitas de arroz integral",
       45
      ],
      [
       "Jamón serrano (lonchas)",
       60
      ]
     ]
    ],
    [
     "Mezcla y lonchas de jamón",
     [
      [
       "Almendras",
       35
      ],
      [
       "Nueces",
       25
      ],
      [
       "Manzana",
       200
      ],
      [
       "Proteína en polvo",
       16
      ],
      [
       "Tortitas de arroz integral",
       45
      ],
      [
       "Jamón serrano (lonchas)",
       60
      ]
     ]
    ]
   ]
  },
  "Z": {
   "label": "Antes de dormir",
   "time": "04:15",
   "choices": [
    [
     "Kéfir con nueces",
     [
      [
       "Kéfir natural",
       150
      ],
      [
       "Proteína en polvo",
       8
      ],
      [
       "Nueces",
       14
      ]
     ]
    ],
    [
     "Leche",
     [
      [
       "Leche semidesnatada",
       300
      ],
      [
       "Proteína en polvo",
       19
      ]
     ]
    ],
    [
     "Yogur",
     [
      [
       "Yogur natural",
       250
      ],
      [
       "Proteína en polvo",
       18
      ]
     ]
    ]
   ]
  }
 },
 "targets": {
  "A": [
   [
    "P",
    249,
    13,
    4.4,
    38.4
   ],
   [
    "D",
    1131.6,
    62.2,
    40.5,
    126.4
   ],
   [
    "C",
    1011.4,
    54.2,
    23.3,
    137.5
   ],
   [
    "S1",
    114.5,
    3.3,
    10.7,
    1.1
   ],
   [
    "S2",
    75.1,
    0.6,
    0.2,
    17.1
   ],
   [
    "N",
    468.3,
    36.8,
    8.7,
    56.6
   ]
  ],
  "B": [
   [
    "P",
    264.6,
    13.5,
    4.5,
    41.4
   ],
   [
    "D",
    1174.8,
    65,
    41.2,
    133
   ],
   [
    "C",
    1138.7,
    59.9,
    24.9,
    159
   ],
   [
    "S1",
    125.4,
    3.6,
    11.8,
    1.2
   ],
   [
    "S2",
    75.1,
    0.6,
    0.2,
    17.1
   ],
   [
    "N",
    535.3,
    41.1,
    9.5,
    66.7
   ]
  ],
  "C": [
   [
    "P",
    249,
    13,
    4.4,
    38.4
   ],
   [
    "D",
    1127.3,
    62,
    39.9,
    126.9
   ],
   [
    "C",
    999,
    54.2,
    21.8,
    137.9
   ],
   [
    "S1",
    93.6,
    2.7,
    8.8,
    0.9
   ],
   [
    "S2",
    75.1,
    0.6,
    0.2,
    17.1
   ],
   [
    "N",
    467.7,
    36.8,
    8.6,
    56.6
   ],
   [
    "T",
    562.1,
    31,
    18.1,
    67.7
   ]
  ],
  "D": [
   [
    "P",
    260.9,
    13.3,
    4.5,
    40.8
   ],
   [
    "D",
    1164.4,
    66,
    39.7,
    132.7
   ],
   [
    "C",
    1129.3,
    63.4,
    22.2,
    159.2
   ],
   [
    "S1",
    62.7,
    1.8,
    5.9,
    0.6
   ],
   [
    "S2",
    75.1,
    0.6,
    0.2,
    17.1
   ],
   [
    "T2",
    485.4,
    23.7,
    11,
    72.6
   ],
   [
    "T",
    620.4,
    36,
    16.8,
    79.9
   ],
   [
    "Z",
    187.2,
    17.8,
    7.8,
    11.9
   ]
  ],
  "E": [
   [
    "D",
    1149.8,
    62.3,
    40,
    132.1
   ],
   [
    "C",
    1103.2,
    57.5,
    22.8,
    157.4
   ],
   [
    "S1",
    93.6,
    2.7,
    8.8,
    0.9
   ],
   [
    "S2",
    75.1,
    0.6,
    0.2,
    17.1
   ],
   [
    "N",
    516.8,
    38.7,
    9.1,
    65.4
   ]
  ]
 }
};
