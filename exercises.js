// Cada variante identifica un movimiento y su material. Las coordenadas de las
// ilustraciones son locales al catálogo, nunca se interpretan datos del usuario como SVG.
const exercises = (() => {
  const body = "Sin máquina · Peso corporal",
    bar = "Barra",
    db = "Mancuernas",
    band = "Elásticos",
    ball = "Balón medicinal (bola pesada)",
    cable = "Polea",
    kb = "Pesa rusa";
  const hipMuscles = ["Glúteos", "Isquiotibiales"];
  const lungeMuscles = ["Cuádriceps", "Glúteos"];
  const targets = {
    bridgePull:["Glúteos","Isquiotibiales","Espalda","Abdomen"],
    seatedChin:["Espalda","Bíceps","Antebrazos"],
    verticalToss:["Hombros","Cuádriceps","Glúteos"],
    ankleMob:["Gemelos","Sóleo","Movilidad"],
    catCow:["Espalda","Movilidad"], halo:["Hombros","Movilidad"],
    swingMob:["Movilidad","Hombros","Flexores de cadera"],
    squat: lungeMuscles, free: lungeMuscles, goblet: lungeMuscles, front: lungeMuscles,
    hammer: ["Bíceps", "Antebrazos"], crossCurl: ["Bíceps", "Antebrazos"],
    rearFly: ["Hombros", "Espalda"], benchRow: ["Espalda", "Bíceps"],
    pressAlt: ["Hombros", "Tríceps"],
    arnold: ["Hombros", "Tríceps"],
    stepUp: lungeMuscles,
    lunge: lungeMuscles,
    lungeDB: lungeMuscles,
    lungeKB: lungeMuscles,
    lungeBar: lungeMuscles,
    hipThrust: hipMuscles,
    hipBall: hipMuscles,
    hipBody: hipMuscles,
    dorsal: ["Espalda", "Bíceps", "Antebrazos", "Hombros"],
    dorsalWide: ["Espalda", "Hombros", "Bíceps"],
    dorsalUnder: ["Espalda", "Bíceps", "Antebrazos"],
    straightPull: ["Espalda", "Tríceps", "Abdomen"],
    pushDown: ["Tríceps"],
    cableCrunch: ["Abdomen"],
    facePull: ["Hombros", "Espalda", "Trapecios", "Bíceps"],
    ropeDown: ["Tríceps"],
    dorsalNeutral: ["Espalda", "Bíceps", "Antebrazos"],
    legpress: ["Cuádriceps", "Glúteos", "Aductores"],
    pressHigh: ["Glúteos", "Cuádriceps", "Isquiotibiales", "Aductores"],
    pressWide: ["Aductores", "Glúteos", "Cuádriceps"],
    pressOne: ["Cuádriceps", "Glúteos", "Aductores"],
    pressCalf: ["Gemelos", "Sóleo"],
    bike: [
      "Cuádriceps",
      "Glúteos",
      "Isquiotibiales",
      "Gemelos",
      "Sóleo",
      "Flexores de cadera",
      "Cardio",
    ],
    bikeUp: ["Glúteos", "Cuádriceps", "Gemelos", "Abdomen", "Cardio"],
    quadSeat: ["Cuádriceps"],
    quadOne: ["Cuádriceps"],
    legCurl: ["Isquiotibiales", "Gemelos"],
    legCurlOne: ["Isquiotibiales", "Gemelos"],
    prone: ["Isquiotibiales", "Gemelos"],
    proneOne: ["Isquiotibiales", "Gemelos"],
    bench: ["Pecho", "Tríceps", "Hombros"],
    benchDB: ["Pecho", "Tríceps", "Hombros"],
    chest: ["Pecho", "Tríceps", "Hombros"],
    pull: ["Espalda", "Bíceps", "Hombros"],
    seated: ["Espalda", "Bíceps", "Hombros"],
    chin: ["Espalda", "Bíceps", "Antebrazos"],
    walk: ["Cuerpo completo", "Cardio", "Cuádriceps", "Glúteos", "Gemelos"],
  };
  const shrugCue = "Elevá los hombros hacia las orejas con los brazos extendidos y bajá despacio.";
  const cues = {
    ankleMob: "Con el pie apoyado, llevá la rodilla al frente y luego ligeramente al costado. Cambiá de pie.",
    catCow: "En cuatro apoyos, alterná entre redondear y extender suavemente la espalda.",
    halo: "Pasá la pesa alrededor de la cabeza y volvé al frente. Repetí en ambos sentidos.",
    swingMob: "Balanceá los brazos y las piernas de forma controlada. Alterná los lados.",
    seatedChin: "Empezá en el piso bajo la barra. Con los talones apoyados, acercá el pecho a la barra y bajá con control.",
    verticalToss: "Impulsá la pelota hacia arriba y recibila con ambas manos flexionando las rodillas.",
    splitPallof: "En estocada, estirá los brazos desde el pecho y mantené la posición sin girar hacia el anclaje.",
    bridgePull: "Elevá la cadera con un pie apoyado. Con ambas manos, llevá la mancuerna hacia atrás y volvé sobre el pecho. Alterná el apoyo.",
    climber: "Desde la plancha alta, acercá una rodilla al pecho y alterná con la otra.",
    plankPair: "Sostené el puente de frente y de cada lado, con el cuerpo alineado sobre el antebrazo.",
    sitUps: "Con las rodillas flexionadas y los pies en el suelo, incorporá el torso y volvé con control.",
    stepUp: "Apoyá todo el pie sobre el cajón, subí con esa pierna y bajá con control. Alterná los lados.",
    lunge: "Avanzá un paso, bajá la rodilla de atrás y subí para dar el siguiente paso con la otra pierna.",
    lungeDB: "Con una mancuerna a cada lado, avanzá alternando las piernas y bajá la rodilla de atrás en cada paso.",
    lungeKB: "Sostené la pesa rusa junto al pecho con ambas manos. Avanzá alternando las piernas en cada estocada.",
    lungeBar: "Con la barra apoyada en la espalda alta, avanzá un paso, bajá y volvé a subir para cambiar de pierna.",
    russianTwist: "Sentate con las rodillas flexionadas y los pies apoyados. Girá el torso y llevá el balón de un lado al otro de la cadera.",
    shrugDB: shrugCue,
    shrugBar: shrugCue,
    hipThrust: "Apoyá la espalda alta en el banco y los pies en la plataforma. Elevá la cadera con la barra sobre la pelvis.",
    hipBall: "Sostené el balón medicinal sobre la pelvis con ambas manos mientras elevás y bajás la cadera.",
    hipBody: "Sin carga adicional, apoyá la espalda alta en el banco y elevá la cadera con los pies en la plataforma.",
    rollout: "Desde las rodillas, rodá hacia adelante y volvé sin arquear la espalda.",
    dorsal: "Bajá la barra al pecho y volvé con control.",
    dorsalWide: "Agarre amplio, con los codos hacia abajo.",
    dorsalUnder: "Palmas hacia vos y codos cerca del cuerpo.",
    straightPull:
      "Llevá la barra hacia los muslos con los codos apenas flexionados.",
    pushDown: "Mantené los codos junto al torso y extendé los brazos.",
    cableCrunch: "Con soga, acercá las costillas a la pelvis.",
    facePull: "Acercá la soga a la cara, separando las manos a ambos lados.",
    ropeDown: "Extendé los codos y separá las puntas de la soga al final.",
    dorsalNeutral: "Palmas enfrentadas, llevá el agarre al pecho.",
    legpress:
      "Apoyá toda la planta y acompañá la dirección de los pies con las rodillas.",
    pressHigh: "Pies más arriba en la plataforma, con la pelvis apoyada.",
    pressWide: "Separá los pies y alineá las rodillas con las puntas.",
    pressOne: "Empujá con una pierna por vez, sin girar la pelvis.",
    pressCalf:
      "Con el antepié apoyado, mové los tobillos sin bloquear las rodillas.",
    bike: "Pedaleá sentado, con el movimiento continuo.",
    bikeUp: "Solo en bicicletas aptas para pedalear de pie.",
    quadSeat: "Extendé las rodillas y bajá el rodillo con control.",
    quadOne: "Extendé una rodilla por vez, sin levantar la cadera.",
    legCurl: "Flexioná las rodillas llevando los talones hacia atrás.",
    legCurlOne: "Llevá un talón hacia atrás por vez.",
    prone: "Boca abajo, flexioná las rodillas sin despegar la cadera.",
    proneOne: "Boca abajo, acercá un talón por vez a los glúteos.",
  };
  const poseCues = {
    forward: "Da un paso adelante, flexioná ambas rodillas y empujá con el pie delantero para volver al inicio.",
    reverse: "Llevá un pie hacia atrás y bajá la rodilla de atrás. Volvé a juntar los pies sin mover el de adelante.",
    split: "Mantené los pies en el mismo lugar, uno adelante y otro atrás. Bajá y subí sin dar pasos. Cambiá de lado.",
    sideStep: "Da un paso al costado y llevá la cadera atrás sobre esa pierna. Mantené la otra extendida y volvé al centro.",
    sumo: "Separá los pies más que los hombros, con las puntas hacia afuera. Bajá siguiendo la dirección de los pies y subí.",
    bulgarian: "Apoyá el empeine de atrás en un banco estable. Bajá con control y subí empujando con el pie delantero. Cambiá de lado.",
    boxSquat: "Con el cajón firme detrás, llevá la cadera hacia atrás hasta tocarlo suavemente y volvé a pararte.",
    frontRaise: "Elevá las dos mancuernas al frente hasta la altura de los hombros y bajá sin balancearte.",
    frontAlt: "Elevá un brazo al frente hasta la altura del hombro. Bajalo antes de levantar el otro.",
    sideOne: "Elevá una mancuerna hacia el costado con el codo algo flexionado. Bajá con control y cambiá de lado.",
    pressAlt: "Desde los hombros, empujá una mancuerna hacia arriba mientras la otra espera. Bajá y alterná.",
    arnold: "Empezá con las palmas hacia vos. Abrí los codos y girá las palmas hacia adelante mientras subís las mancuernas. Volvé con control.",
    rearFly: "Incliná el torso desde la cadera y abrí los brazos hacia los costados con los codos algo flexionados.",
    hammer: "Con las palmas enfrentadas y los codos junto al cuerpo, acercá las mancuernas a los hombros y bajá.",
    curlAlt: "Con la palma hacia arriba, flexioná un codo sin mover el brazo. Bajá y repetí del otro lado.",
    crossCurl: "Llevá una mancuerna hacia el hombro opuesto con el pulgar arriba. Bajá y alterná.",
    overhead: "Sostené una mancuerna con ambas manos. Flexioná los codos detrás de la cabeza y extendelos sin arquear la espalda.",
    kickback: "Con el torso inclinado y el brazo junto al cuerpo, extendé el codo hacia atrás. Volvé sin mover el brazo.",
    benchRow: "Apoyá una mano y la rodilla del mismo lado en el banco. Llevá la mancuerna hacia la cadera sin girar el torso.",
    benchFly: "Boca arriba, abrí los brazos con los codos algo flexionados hasta la línea del pecho y volvé a juntar las manos.",
    frontBar: "Apoyá la barra delante de los hombros. Mantené los codos altos mientras bajás y volvés a subir.",
    gobletDB: "Sujetá una mancuerna vertical junto al pecho y mantenela cerca durante toda la sentadilla.",
    bench: "Bajá la carga hacia el pecho y volvé a extender los brazos.",
    chest: "Empujá las manijas hacia adelante y volvé despacio.",
    push: "Bajá el pecho hacia el piso y empujá para volver.",
    row: "Con el torso inclinado, llevá los codos hacia atrás.",
    pull: "Acercá la barra al pecho y extendé los brazos al volver.",
    seated: "Llevá las manos al abdomen y volvé con control.",
    chin: "Elevá el cuerpo hacia la barra y bajá despacio.",
    press: "Desde los hombros, empujá la carga hacia arriba.",
    lateral: "Elevá los brazos hacia los lados hasta la altura de los hombros.",
    curl: "Flexioná los codos para acercar las manos a los hombros.",
    tri: "Con los codos junto al torso, extendé los brazos hacia abajo.",
    squat: "Flexioná las rodillas y la cadera. Empujá el piso para subir.",
    extension: "Extendé las rodillas y bajá el rodillo con control.",
    hinge: "Llevá la cadera hacia atrás y volvé a la posición inicial.",
    bridge: "Con los pies apoyados, elevá la cadera y bajá despacio.",
    kick: "Llevá la pierna hacia atrás y volvé con control.",
    raise: "Elevá los talones y bajalos despacio.",
    plank: "Mantené el cuerpo alineado sobre los antebrazos y las puntas de los pies.",
    crunch: "Acercá las costillas a la pelvis y volvé a apoyar los hombros.",
    rope: "Coordiná cada salto con el paso de la soga bajo los pies.",
    thruster: "Al subir de la sentadilla, empujá el balón hacia arriba.",
    walk: "Alterná los pasos y acompañalos con los brazos.",
    dead: "Extendé la cadera y las rodillas para levantar la carga.",
  };
  const legVariants = {
    forward: "Estocada hacia adelante",
    reverse: "Estocada hacia atrás",
    split: "Estocada fija",
    sideStep: "Estocada lateral",
    sumo: "Sentadilla sumo",
    bulgarian: "Sentadilla búlgara",
    boxSquat: "Sentadilla al cajón",
  };
  // El banco y el cajón se eligen como soporte. También se exige la carga si corresponde.
  const variations = Object.entries(legVariants).flatMap(([pose, name]) => {
    const support = pose === "bulgarian" ? "Banco" : pose === "boxSquat" ? "Cajón" : null;
    return [[body, "", ""], [db, "DB", pose === "sumo" ? " con mancuerna" : " con mancuernas"],
      [kb, "KB", " con pesa rusa"]].map(([gear, suffix, label]) =>
        [pose + suffix, "Cuádriceps", support || gear, name + label, pose, gear]);
  });
  const catalog = [
    ["bench", "Pecho", "Banco y barra", "Press de banca", "bench", bar],
    [
      "benchDB",
      "Pecho",
      "Banco y mancuernas",
      "Press de banca con mancuernas",
      "bench",
      db,
    ],
    [
      "chest",
      "Pecho",
      "Máquina de pecho",
      "Press de pecho en máquina",
      "chest",
    ],
    ["push", "Pecho", body, "Flexiones de brazos", "push"],
    ["row", "Espalda", bar, "Remo con barra", "row"],
    ["rowDB", "Espalda", db, "Remo con mancuernas", "row"],
    ["pull", "Espalda", "Polea alta", "Jalón al pecho", "pull"],
    ["dorsal", "Espalda", "Dorsalera", "Jalón en dorsalera", "pull"],
    ["seated", "Espalda", "Polea baja", "Remo sentado", "seated"],
    ["elasticRow", "Espalda", band, "Remo con elástico", "seated"],
    ["chin", "Espalda", "Barra fija", "Dominadas", "chin"],
    ["press", "Hombros", bar, "Press militar", "press"],
    ["shoulder", "Hombros", db, "Press de hombros", "press"],
    ["arnold", "Hombros", db, "Press Arnold", "arnold"],
    ["lateral", "Hombros", db, "Elevaciones laterales", "lateral"],
    ["shrugDB", "Trapecios", db, "Encogimientos de hombros con mancuernas", "shrug"],
    ["shrugBar", "Trapecios", bar, "Encogimientos de hombros con barra", "shrug"],
    [
      "bandRaise",
      "Hombros",
      band,
      "Elevaciones laterales con elástico",
      "lateral",
    ],
    ["curl", "Bíceps", db, "Curl con mancuernas", "curl"],
    ["curlBar", "Bíceps", bar, "Curl con barra", "curl"],
    ["curlBand", "Bíceps", band, "Curl con elástico", "curl"],
    ["curlCable", "Bíceps", "Polea baja", "Curl en polea", "curl"],
    ["tri", "Tríceps", "Polea alta", "Extensión de tríceps en polea", "tri"],
    ["triBand", "Tríceps", band, "Extensión de tríceps con elástico", "tri"],
    ["squat", "Cuádriceps", bar, "Sentadilla con barra", "squat"],
    ["free", "Cuádriceps", body, "Sentadilla", "squat"],
    ["goblet", "Cuádriceps", kb, "Sentadilla goblet", "squat"],
    ["stepUp", "Cuádriceps", "Cajón", "Subida al cajón", "stepUp"],
    ["lunge", "Cuádriceps", body, "Estocadas caminando", "lunge"],
    ["lungeDB", "Cuádriceps", db, "Estocadas caminando con mancuernas", "lunge"],
    ["lungeKB", "Cuádriceps", kb, "Estocadas caminando con pesa rusa", "lunge"],
    ["lungeBar", "Cuádriceps", bar, "Estocadas caminando con barra", "lunge"],
    ["front", "Cuádriceps", db, "Sentadilla con mancuernas", "squat"],
    ...variations,
    ["frontBar", "Cuádriceps", bar, "Sentadilla frontal con barra", "frontBar"],
    ["gobletDB", "Cuádriceps", db, "Sentadilla goblet con mancuerna", "gobletDB"],
    ["frontRaise", "Hombros", db, "Elevaciones frontales", "frontRaise"],
    ["frontAlt", "Hombros", db, "Elevaciones frontales alternadas", "frontAlt"],
    ["sideOne", "Hombros", db, "Elevación lateral unilateral", "sideOne"],
    ["pressAlt", "Hombros", db, "Press de hombros alternado", "pressAlt"],
    ["rearFly", "Hombros", db, "Vuelos posteriores con mancuernas", "rearFly"],
    ["hammer", "Bíceps", db, "Curl martillo", "hammer"],
    ["curlAlt", "Bíceps", db, "Curl alternado con mancuernas", "curlAlt"],
    ["crossCurl", "Bíceps", db, "Curl martillo cruzado", "crossCurl"],
    ["overhead", "Tríceps", db, "Extensión de tríceps sobre la cabeza", "overhead"],
    ["kickback", "Tríceps", db, "Patada de tríceps con mancuerna", "kickback"],
    ["benchRow", "Espalda", "Banco y mancuernas", "Remo a una mano en banco", "benchRow", db],
    ["benchFly", "Pecho", "Banco y mancuernas", "Aperturas con mancuernas en banco", "benchFly", db],
    ["legpress", "Cuádriceps", "Prensa de piernas", "Prensa", "legpress"],
    [
      "quadSeat",
      "Cuádriceps",
      "Sillón de cuádriceps",
      "Extensión de rodillas",
      "extension",
    ],
    [
      "legCurl",
      "Isquiotibiales",
      "Sillón de isquiotibiales",
      "Curl femoral sentado",
      "legCurl",
    ],
    [
      "extension",
      "Cuádriceps",
      "Máquina de extensión",
      "Extensión de piernas",
      "extension",
    ],
    ["hinge", "Isquiotibiales", bar, "Peso muerto rumano", "hinge"],
    [
      "hingeDB",
      "Isquiotibiales",
      db,
      "Peso muerto rumano con mancuernas",
      "hinge",
    ],
    ["bridge", "Glúteos", body, "Puente de glúteos", "bridge"],
    ["bridgeBar", "Glúteos", bar, "Puente con barra", "bridge"],
    ["hipThrust", "Glúteos", "Banco de hip thrust", "Hip thrust con barra", "hipThrust", bar],
    ["hipBall", "Glúteos", "Banco de hip thrust", "Hip thrust con balón medicinal", "hipThrust", ball],
    ["hipBody", "Glúteos", "Banco de hip thrust", "Hip thrust con peso corporal", "hipThrust", body],
    ["kick", "Glúteos", cable, "Patada de glúteo en polea", "kick"],
    ["raise", "Gemelos", body, "Elevación de talones", "raise"],
    ["calf", "Gemelos", db, "Elevación de talones con mancuernas", "raise"],
    ["plank", "Abdomen", body, "Plancha abdominal", "plank"],
    ["rollout", "Abdomen", "Rueda abdominal", "Roll out de rodillas", "rollout"],
    ["crunch", "Abdomen", body, "Crunch abdominal", "crunch"],
    ["ankleMob", "Gemelos", body, "Flexión frontal y lateral de tobillo", "ankleMob"],
    ["catCow", "Espalda", body, "Gato bueno gato malo", "catCow"],
    ["halo", "Hombros", kb, "Halo", "halo"],
    ["swingMob", "Movilidad", body, "Movilidad articular balanceo de brazos y piernas", "swingMob"],
    ["seatedChin", "Espalda", "Barra fija", "Dominadas de sentado", "seatedChin"],
    ["verticalToss", "Hombros", ball, "Lanzamiento vertical de pelota", "verticalToss"],
    ["splitPallof", "Abdomen", band, "Pallof press en estocada", "splitPallof"],
    ["bridgePull", "Glúteos", db, "Puente glúteo a 1 pie + pull over", "bridgePull"],
    ["climber", "Abdomen", body, "Puente escalador", "climber"],
    ["plankPair", "Abdomen", body, "Puente frontal y lateral", "plankPair"],
    ["sitUps", "Abdomen", body, "Sit ups", "sitUps"],
    ["crunchBall", "Abdomen", ball, "Crunch con balón medicinal", "crunch"],
    ["russianTwist", "Abdomen", ball, "Giro ruso con balón medicinal", "russianTwist"],
    ["rope", "Cuerpo completo", "Soga para saltar", "Saltos con soga", "rope"],
    [
      "thruster",
      "Cuerpo completo",
      ball,
      "Sentadilla y press con balón",
      "thruster",
    ],
    ["walk", "Cuerpo completo", "Caminadora", "Caminata en cinta", "walk"],
    ["dead", "Cuerpo completo", bar, "Peso muerto", "dead"],
    ["deadKB", "Cuerpo completo", kb, "Peso muerto con pesa rusa", "dead"],
    ["dorsalWide", "Espalda", "Dorsalera", "Jalón con agarre amplio", "pull"],
    ["dorsalUnder", "Espalda", "Dorsalera", "Jalón con agarre supino", "pull"],
    [
      "straightPull",
      "Espalda",
      "Dorsalera",
      "Pullover en polea alta",
      "straightPull",
    ],
    [
      "pushDown",
      "Tríceps",
      "Dorsalera",
      "Extensión de tríceps con barra",
      "pushDown",
    ],
    [
      "cableCrunch",
      "Abdomen",
      "Dorsalera",
      "Crunch de rodillas con soga",
      "cableCrunch",
    ],
    ["facePull", "Hombros", "Dorsalera", "Face pull con soga", "facePull"],
    [
      "ropeDown",
      "Tríceps",
      "Dorsalera",
      "Extensión de tríceps con soga",
      "ropeDown",
    ],
    [
      "dorsalNeutral",
      "Espalda",
      "Dorsalera",
      "Jalón con agarre neutro",
      "pull",
    ],
    [
      "pressHigh",
      "Glúteos",
      "Prensa de piernas",
      "Prensa con pies altos",
      "legpress",
    ],
    [
      "pressWide",
      "Aductores",
      "Prensa de piernas",
      "Prensa con pies separados",
      "legpress",
    ],
    [
      "pressOne",
      "Cuádriceps",
      "Prensa de piernas",
      "Prensa unilateral",
      "legpress",
    ],
    [
      "pressCalf",
      "Gemelos",
      "Prensa de piernas",
      "Elevación de talones en prensa",
      "legpress",
    ],
    [
      "quadOne",
      "Cuádriceps",
      "Sillón de cuádriceps",
      "Extensión de rodilla unilateral",
      "extension",
    ],
    [
      "prone",
      "Isquiotibiales",
      "Sillón de isquiotibiales",
      "Curl femoral acostado",
      "prone",
    ],
    [
      "proneOne",
      "Isquiotibiales",
      "Sillón de isquiotibiales",
      "Curl femoral acostado unilateral",
      "prone",
    ],
    [
      "legCurlOne",
      "Isquiotibiales",
      "Sillón de isquiotibiales",
      "Curl femoral sentado unilateral",
      "legCurl",
    ],
    ["bike", "Cuádriceps", "Bicicleta fija", "Pedaleo sentado", "cycle"],
    ["bikeUp", "Glúteos", "Bicicleta fija", "Pedaleo de pie", "cycle"],
  ].map(([id, muscle, equipment, name, pose, gear = equipment]) => ({
    muscles: targets[id] || (["sumo", "sideStep"].includes(pose)
      ? [...lungeMuscles, "Aductores"]
      : Object.hasOwn(legVariants, pose) || pose === "frontBar" || pose === "gobletDB" ? lungeMuscles : [muscle]),
    accessory: ["hipThrust", "bulgarian", "boxSquat"].includes(pose) && gear !== body ? gear : ["facePull", "ropeDown", "cableCrunch"].includes(id)
      ? "Soga para polea"
      : id === "dorsalNeutral"
        ? "Agarre corto para polea"
        : null,
    id,
    muscle,
    equipment,
    name,
    pose,
    gear,
  }));
  const aliases = {
    "sentadilla libre": "free",
    "sentadilla copa": "goblet",
    "press arnold con mancuernas": "arnold",
    "zancadas caminando": "lunge",
    "zancadas caminando con mancuernas": "lungeDB",
    "zancadas caminando con pesa rusa": "lungeKB",
    "zancadas caminando con barra": "lungeBar",
    "giro ruso": "russianTwist",
    "giros rusos con balón medicinal": "russianTwist",
    "giro ruso con bola pesada": "russianTwist",
    "encogimientos con mancuernas": "shrugDB",
    "encogimientos con barra": "shrugBar",
    "hip thrust": "hipThrust",
    "hip thrust con bola pesada": "hipBall",
    "hip thrust sin peso": "hipBody",
    "hip thrust sin carga": "hipBody",
    "hip thrust con barra en banco": "hipThrust",
    "elevación de cadera con barra": "hipThrust",
    "bicicleta fija": "bike",
    bicicleta: "bike",
    dorsalera: "dorsal",
    "curl femoral tumbado": "prone",
    prebanca: "bench",
    "press banca": "bench",
    "press de banca con barra": "bench",
    plancha: "plank",
    "rueda abdominal": "rollout",
    "roll out": "rollout",
    rollout: "rollout",
    "ab wheel": "rollout",
    "saltar la soga": "rope",
    "saltar la cuerda": "rope",
    flexiones: "push",
    "prensa de piernas": "legpress",
  };
  const normalize = value => String(value ?? "").normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "").trim().replace(/\s+/g, " ").toLowerCase();
  const byId = new Map(catalog.map(x => [normalize(x.id), x]));
  const byName = new Map(catalog.map(x => [normalize(x.name), x]));
  for (const [name,id] of Object.entries(aliases))
    if (!byName.has(normalize(name))) byName.set(normalize(name), byId.get(normalize(id)));
  function match(m) {
    const reference = byId.get(normalize(m.guide));
    if (reference) return reference;
    const inferred = byName.get(normalize(m.name));
    if (m.equipment && normalize(m.equipment) !== normalize(inferred?.equipment)) return;
    return inferred;
  }
  const navy = "#06364d",
    shirt = "#1684a0",
    skin = "#cc8361",
    steel = "#7996a6",
    aqua = "#20afab";
  const line = (pts, c = navy, w = 4) =>
    `<polyline points="${pts.map((p) => p.join(",")).join(" ")}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const dot = ([x, y], r, c = navy) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const shift = ([x, y], dx, dy) => [x + dx, y + dy];
  function weight(p, g) {
    if (g === bar)
      return dot(p, 13) + dot(p, 8, "#40677d") + dot(p, 3, "white");
    if (g === db)
      return (
        line([shift(p, -7, 0), shift(p, 7, 0)], navy, 3) +
        [-6, 6]
          .map((d) => line([shift(p, d, -5), shift(p, d, 5)], navy, 5))
          .join("")
      );
    if (g === ball)
      return (
        dot(p, 12, navy) +
        dot(p, 9, aqua) +
        line([shift(p, 0, -9), shift(p, 0, 9)], navy, 2)
      );
    if (g === kb)
      return (
        line([
          shift(p, -5, 8),
          shift(p, -4, 0),
          shift(p, 4, 0),
          shift(p, 5, 8),
        ]) + dot(shift(p, 0, 12), 9)
      );
    return "";
  }
  function athleteHead([x, y], [dx, dy], female) {
    const rotation = (Math.atan2(dy, Math.abs(dx)) * 180) / Math.PI - 16;
    const hair = dy < 0
      ? dot([-9, -6], 5, navy)
      : '<path d="M-7 -6 Q-17 -13 -20 0 Q-21 7 -26 9 Q-15 12 -12 3 Q-11 -1 -6 0Z" fill="' + navy + '"/>';
    return `<g transform="translate(${x} ${y}) scale(${dx < 0 ? -1 : 1} 1) rotate(${rotation})">
      ${female ? hair + line([[-10, -8], [-12, -3]], aqua, 2) : ""}
      <circle r="10" fill="${navy}"/>
      <path d="M0 -6 Q11 -10 11 1 L13 4 L11 5 Q11 12 5 11 L-2 7Z" fill="${skin}"/>
      <path d="M-6 4 Q-2 5 4 -5 L11 -3 Q9 -11 -1 -10Z" fill="${navy}"/>
      <circle cy="4" r="2.5" fill="${skin}"/><circle cx="8" cy="1" r="1" fill="${navy}"/>
    </g>`;
  }
  function athleteTop([x, y], [hx, hy], female) {
    const angle = (Math.atan2(hy - y, hx - x) * 180) / Math.PI - 90;
    const len = Math.hypot(hy - y, hx - x);
    return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(1 ${len / 40})">
      <path d="${female ? "M-8 0 Q-6 -10 4 -7 Q11 -3 10 9 Q5 23 9 34 L-9 34 Q-5 22 -8 0" : "M-10 0 Q-8 -12 6 -7 Q14 -4 11 10 L9 34 H-9Z"}" fill="${shirt}"/>
      <path d="M-9 32 L9 32 Q13 49 0 49 Q-12 49 -9 32" fill="${navy}"/>
      <path d="M-9 31 H9" stroke="${aqua}" stroke-width="3"/>
    </g>`;
  }
  // Coordenadas en la vista lateral de 160 × 152. Los puntos de contacto
  // giran con los pedales, los rodillos y el brazo de la prensa.
  const red = "#b43b49",
    steelDark = "#374956",
    far = "#516d80";
  function polar(p, r, deg) {
    const a = (deg * Math.PI) / 180;
    return shift(p, r * Math.cos(a), r * Math.sin(a));
  }
  function joint(a, b, length, side = 1) {
    const x = b[0] - a[0],
      y = b[1] - a[1],
      d = Math.hypot(x, y);
    const scale = (side * Math.sqrt(Math.max(0, length ** 2 - d ** 2 / 4))) / d;
    return shift(a, x / 2 + y * scale, y / 2 - x * scale);
  }
  function torso(head, s, h, female, face = [6, 2]) {
    return (
      line([s, head], skin, 7) +
      athleteTop(s, h, female) +
      athleteHead(head, face, female)
    );
  }
  function arm(s, e, w) {
    return (
      line([s, e, w], skin, 7) +
      line([s, [(s[0] + e[0]) / 2, (s[1] + e[1]) / 2]], shirt, 11) +
      dot(w, 4, skin)
    );
  }
  function leg(h, k, f, toe, color = navy) {
    return (
      line([h, k], color, 14) +
      line([k, f], color, 10) +
      line([f, toe], color, 7) +
      line([shift(f, 1, 1), toe], aqua, 2)
    );
  }
  function stack(x, lift) {
    return (
      line(
        [
          [x, 134],
          [x, 10],
        ],
        steel,
        3,
      ) +
      Array.from({ length: 7 }, (_, i) =>
        line(
          [
            [x - 8, 130 - i * 5 - (i > 3 ? lift : 0)],
            [x + 8, 130 - i * 5 - (i > 3 ? lift : 0)],
          ],
          steelDark,
          4,
        ),
      ).join("")
    );
  }
  function cycle(t, female, standing) {
    const crank = [78, 103],
      hip = standing ? [77, 48 + 2 * t] : [62, 58],
      s = standing ? [102, 24 + 2 * t] : [90, 30],
      grip = [121, 50],
      angle = 90 + 120 * t;
    const pedal = (a, color) => {
      const pedal = polar(crank, 13, a),
        f = shift(pedal, -6, -5);
      return (
        line([crank, pedal], steelDark, 4) +
        line([shift(pedal, -7, 0), shift(pedal, 7, 0)], steelDark, 3) +
        leg(hip, joint(hip, f, 31), f, shift(f, 11, 2), color)
      );
    };
    return (
      pedal(angle + 180, far) +
      line(
        [
          [31, 136],
          [135, 136],
        ],
        steelDark,
        5,
      ) +
      line(
        [
          [42, 134],
          [69, 90],
          [117, 112],
          [114, 134],
        ],
        steelDark,
        6,
      ) +
      line([[60, 66], crank, [115, 111], [111, 56], grip], steelDark, 5) +
      line(
        [
          [48, 66],
          [69, 66],
        ],
        red,
        6,
      ) +
      line(
        [
          [111, 56],
          [125, 46],
        ],
        navy,
        4,
      ) +
      dot([116, 112], 20, steelDark) +
      dot([116, 112], 16, "#c9d7dd") +
      dot([116, 112], 12, red) +
      line([[116, 112], polar([116, 112], 10, angle)], "white", 2) +
      dot(crank, 10, steel) +
      dot(crank, 6, navy) +
      torso(shift(s, 8, -15), s, hip, female) +
      arm(s, joint(s, grip, 21, -1), grip) +
      pedal(angle, navy)
    );
  }
  function pressMachine(id, t, female) {
    const high = id === "pressHigh",
      single = id === "pressOne",
      calf = id === "pressCalf";
    const hip = [56, 108],
      s = [23, 87],
      pivot = [139, 107];
    const angle = calf ? 247 + t * 3 : 224 + t * 9;
    const plate = polar(pivot, 69, angle);
    const ankle = calf
      ? [102, 55]
      : shift(plate, high ? -11 : -2, high ? 0 : 9);
    const toe = calf ? polar(ankle, 14, -76 + 22 * t) : shift(ankle, -8, -8);
    const center = calf ? shift(toe, 2, -4) : plate;
    let scene =
      line([[16, 135], [149, 135], pivot, [133, 135]], steelDark, 6) +
      line(
        [
          [15, 95],
          [54, 119],
          [74, 117],
        ],
        red,
        9,
      ) +
      line(
        [
          [51, 118],
          [44, 135],
        ],
        steelDark,
        6,
      ) +
      line([pivot, center], red, 8) +
      line(
        [shift(center, -21, -21), shift(center, calf ? 3 : 20, calf ? 3 : 20)],
        steelDark,
        6,
      ) +
      dot(pivot, 6, steelDark) +
      dot(pivot, 2, steel) +
      weight(polar(pivot, 35, angle), bar);
    const wide = id === "pressWide";
    if (single) scene += leg(hip, [82, 105], [99, 130], [109, 130], far);
    else
      scene += leg(
        hip,
        joint(hip, shift(ankle, wide ? 10 : 4, wide ? 9 : 4), 37),
        shift(ankle, wide ? 10 : 4, wide ? 9 : 4),
        shift(toe, wide ? 10 : 4, wide ? 9 : 4),
        far,
      );
    // Recuadro frontal de los apoyos sobre la plataforma.
    scene += '<rect x="5" y="0" width="41" height="35" rx="5" fill="#cbdce3"/>';
    for (const side of single ? [0] : [-1, 1]) {
      const x = 25 + side * (wide ? 14 : 7),
        y = calf ? 34 : high ? 11 : 18;
      scene +=
        line(
          [
            [x, y + 6],
            [x + side * (wide ? 3 : 1), y - 6],
          ],
          navy,
          6,
        ) + dot([x + side * (wide ? 3 : 1), y - 6], 3.6, aqua);
    }
    return (
      scene +
      torso([14, 72], s, hip, female, [6, -3]) +
      leg(hip, joint(hip, ankle, 37), ankle, toe) +
      arm(s, [33, 109], [54, 114]) +
      line(
        [
          [53, 114],
          [58, 123],
        ],
        steelDark,
        4,
      )
    );
  }
  function legMachine(id, t, female) {
    const prone = id.startsWith("prone"),
      curl = prone || id.startsWith("legCurl"),
      single = id.endsWith("One");
    const h = prone ? [77, 78] : [59, 82],
      k = prone ? [112, 83] : [94, 85],
      s = prone ? [40, 85] : [53, 45];
    const angle = prone ? 10 - 53 * t : curl ? 6 + 46 * t : 88 - 41 * t;
    const f = polar(k, prone ? 34 : 39, angle),
      roller = polar(k, prone ? 27 : 32, angle);
    const shoe = polar(f, 10, angle + (prone ? 90 : -90));
    const tower = prone ? 72 : 17;
    let scene =
      stack(tower, t * 11) +
      line(
        [
          [9, 135],
          [135, 135],
        ],
        steelDark,
        5,
      ) +
      line(
        [
          [44, 135],
          [44, 92],
          [99, 91],
          [99, 134],
        ],
        steelDark,
        5,
      ) +
      line(
        prone
          ? [
              [25, 96],
              [75, 87],
              [108, 92],
            ]
          : [
              [39, 36],
              [48, 92],
              [89, 92],
            ],
        red,
        9,
      ) +
      line(
        [
          [tower, 100 - t * 11],
          [tower, 10],
          [tower + 12, 10],
          [tower + 12, 128],
          [101, 128],
          k,
        ],
        steelDark,
        2,
      ) +
      line([k, roller], steelDark, 5) +
      dot(k, 7, steel);
    if (single)
      scene += leg(
        h,
        shift(k, -4, 2),
        prone ? [140, 95] : [80, 121],
        prone ? [137, 105] : [91, 124],
        far,
      );
    const offset = angle + (curl ? 90 : -90);
    const pad = polar(roller, 9, prone ? angle - 90 : offset);
    return (
      scene +
      torso(
        prone ? [23, 81] : [52, 28],
        s,
        h,
        female,
        prone ? [-2, 6] : [6, 2],
      ) +
      leg(h, k, f, shoe) +
      arm(s, prone ? [50, 105] : [54, 68], prone ? [30, 111] : [66, 86]) +
      (!prone && curl ? dot([83, 76], 7, steelDark) : "") +
      line([k, pad], steelDark, 3) +
      dot(k, 4, steel) +
      dot(pad, 7, steelDark) +
      dot(pad, 2, steel)
    );
  }
  function cableMachine(id, t, female) {
    const pull = id.startsWith("dorsal"),
      crunch = id === "cableCrunch";
    const mount = [101, 3];
    let scene =
      stack(141, 12 * t) +
      line([[126, 135], [126, 4], mount], steelDark, 5) +
      line([[141, 100 - 12 * t], [141, 4], mount], steelDark, 2) +
      dot(mount, 5, steelDark) +
      line(
        [
          [32, 135],
          [152, 135],
        ],
        steelDark,
        5,
      );
    if (pull) {
      const y = 56;
      const neutral = id === "dorsalNeutral",
        wide = id === "dorsalWide",
        close = id === "dorsalUnder" || neutral;
      const width = wide ? 42 : neutral ? 9 : close ? 16 : 30;
      const z = (wide ? 20 : 12) + t * (wide ? 20 : 24);
      scene +=
        line(
          [
            [80, 135],
            [80, 96],
          ],
          steelDark,
          5,
        ) +
        line(
          [
            [55, 96],
            [107, 96],
          ],
          red,
          7,
        ) +
        line([mount, [80, 4], [80, z]], steelDark, 2) +
        dot([80, 4], 5, steelDark);
      for (const dir of [-1, 1]) {
        const foot = [80 + 17 * dir, 131];
        scene += leg(
          [80 + 6 * dir, 90],
          [80 + dir * 22, 99],
          foot,
          shift(foot, dir * 9, 0),
        );
      }
      scene +=
        line(
          [
            [56, 90],
            [104, 90],
          ],
          steelDark,
          7,
        ) +
        frontTorso(56, female);
      scene += line(
        neutral
          ? [
              [71, z + 4],
              [71, z - 4],
              [89, z - 4],
              [89, z + 4],
            ]
          : [
              [29, z + 7],
              [44, z],
              [116, z],
              [131, z + 7],
            ],
        steelDark,
        4,
      );
      for (const dir of [-1, 1]) {
        const shoulder = [80 + dir * 13, y],
          hand = [80 + dir * width, z + (wide ? 3 : 0)];
        const elbow = close
          ? [80 + dir * (15 + t * 3), 34 + t * 22]
          : [
              80 + dir * (wide ? [31, 42, 37] : [23, 36, 26])[t],
              (wide ? [38, 60, 78] : [33, 54, 78])[t],
            ];
        scene +=
          arm(shoulder, elbow, hand) +
          line(
            [shift(hand, -3, close ? -3 : 3), shift(hand, 3, close ? -3 : 3)],
            navy,
            2,
          );
      }
      return scene;
    }
    let h = [65, 76],
      s = [71, 39],
      head = [75, 22],
      e = [74, 62],
      w = polar(e, 22, -23 + 50 * t);
    if (id === "facePull") {
      h = [48, 79];
      s = [42, 40];
      head = [40, 23];
      w = [87 - 21 * t, 26 - 2 * t];
      e = [
        [64, 32],
        [58, 47],
        [33, 48],
      ][t];
    } else if (id === "straightPull") {
      h = [52, 78];
      s = [72, 44];
      head = [82, 30];
      e = polar(s, 23, -15 + 50 * t);
      w = polar(e, 22, -6 + 50 * t);
    } else if (crunch) {
      h = [59, 99];
      s = polar(h, 39, -78 + 24 * t);
      head = polar(s, 16, -55 + 34 * t);
      e = shift(s, 18, 5 + 7 * t);
      w = shift(head, 4, -4);
    }
    if (crunch || id === "facePull" || id === "ropeDown") {
      const hook = shift(w, 10, -12);
      scene +=
        line([mount, hook], steelDark, 2) +
        line([w, hook, shift(w, 5 + 3 * t, 2)], steelDark, 3) +
        dot(hook, 3, steel);
    } else
      scene +=
        line([mount, w], steelDark, 2) +
        line([shift(w, -6, -1), shift(w, 6, 1)], steelDark, 4);
    if (crunch) scene += leg(h, [70, 131], [36, 132], [26, 132]);
    else if (id === "facePull")
      scene += leg(h, [60, 105], [56, 131], [68, 132]);
    else scene += leg(h, [72, 103], [65, 131], [77, 132]);
    return (
      scene + torso(head, s, h, female, crunch ? [3, 6] : [6, 2]) + arm(s, e, w)
    );
  }
  function machineFrame({ id, pose, gear }, t, female) {
    if (pose === "hipThrust") {
      const shoulder = [39, 92], ankle = [117, 125];
      const hip = polar(shoulder, 45, [35, 18, 0][t]);
      const knee = joint(hip, ankle, 33);
      const load = shift(hip, 0, gear === ball ? -17 : -10);
      const hand = gear === body ? shift(hip, -7, -5) : shift(load, -8, -4);
      const elbow = joint(shoulder, hand, 21, gear === ball ? 1 : -1);
      const head = polar(shoulder, 19, [223, 211, 198][t]);
      return line([[16, 136], [148, 136]], steelDark, 6) +
        line([[35, 136], [35, 107]], steelDark, 8) +
        '<path d="M20 104 Q36 96 52 104 L51 112 Q36 107 21 112Z" fill="#121417"/>' +
        '<path d="M23 104 Q36 99 49 104" fill="none" stroke="#46494c" stroke-width="2"/>' +
        line([[141, 136], [141, 121]], steelDark, 6) +
        line([[106, 135], [146, 121]], steelDark, 6) +
        leg(hip, knee, ankle, [132, 120]) +
        torso(head, shoulder, hip, female, [4, -5]) +
        weight(load, gear) + arm(shoulder, elbow, hand);
    }
    if (id === "rollout") {
      const knee = [41, 132], hip = polar(knee, 30, [-102, -62, -28][t]);
      const shoulder = polar(hip, 38, [-15, -11, -12][t]);
      const head = polar(shoulder, 17, -25);
      // Mantener las rodillas fijas y el eje a un radio del piso.
      const dy = 129 - shoulder[1];
      const axle = [shoulder[0] + Math.sqrt(40 ** 2 - dy ** 2), 129];
      const elbow = shift(shoulder, (axle[0] - shoulder[0]) / 2, dy / 2);
      return line([[6, 139], [56, 139]], aqua, 3) +
        leg(hip, knee, [13, 127], [7, 135]) +
        torso(head, shoulder, hip, female, [3, 6]) +
        dot(axle, 10) + dot(axle, 7, aqua) +
        line([axle, polar(axle, 7, axle[0] * 18 / Math.PI)], navy, 2) +
        arm(shoulder, elbow, axle) + dot(axle, 2);
    }
    switch (id) {
      case "bike":
      case "bikeUp":
        return cycle(t, female, id === "bikeUp");
      case "legpress":
      case "pressWide":
      case "pressHigh":
      case "pressOne":
      case "pressCalf":
        return pressMachine(id, t, female);
      case "prone":
      case "proneOne":
      case "quadSeat":
      case "quadOne":
      case "legCurl":
      case "legCurlOne":
        return legMachine(id, t, female);
      case "dorsal":
      case "dorsalWide":
      case "dorsalUnder":
      case "dorsalNeutral":
      case "ropeDown":
      case "facePull":
      case "straightPull":
      case "pushDown":
      case "cableCrunch":
        return cableMachine(id, t, female);
    }
  }
  function walkingLunge(gear, female, mid, end) {
    // La cámara acompaña el avance. El color identifica la pierna que adelanta.
    const hip = mid ? [80, 76] : [77, 99];
    const shoulder = shift(hip, 4, -39);
    const forward = mid
      ? leg(hip, [85, 105], [85, 134], [97, 135], far)
      : leg(hip, [110, 101], [108, 134], [121, 135], end ? navy : far);
    const rear = mid
      ? leg(hip, [78, 105], [74, 134], [86, 135])
      : leg(hip, [68, 129], [36, 124], [42, 135], end ? far : navy);
    const wrist = gear === db ? shift(shoulder, -6, 45)
      : gear === bar ? shift(shoulder, -6, -2)
      : shift(shoulder, 19, -2);
    const elbow = gear === db ? shift(shoulder, -3, 23) : shift(shoulder, 10, 20);
    const other = shift(wrist, 20, -1);
    return (end ? rear + forward : forward + rear) +
      (gear === db ? arm(shoulder, shift(shoulder, 12, 22), other) + weight(other, db) : "") +
      torso(shift(shoulder, 3, -18), shoulder, hip, female) +
      arm(shoulder, elbow, wrist) + weight(wrist, gear);
  }
  function russianTwist(side, female) {
    // La pelvis y los talones quedan fijos durante los dos giros.
    const center = [80 + side * 41, side ? 115 : 89];
    const upperBody = side
      ? torso([80 + side * 13, 58], [80 + side * 8, 76], [80, 115], female, [side * 5, 4])
      : frontTorso(81, female);
    let legs = "", arms = "", hands = "";
    for (const d of [-1, 1]) {
      const x = 80 + 13 * d;
      legs += leg([80 + d * 6, 115], [x, 101], [x, 134], [x + d * 6, 134]);
      const shoulder = side ? [80 + side * 8 + d * 7, 76 + d * side * 3] : [x, 81];
      const elbow = side ? [80 + side * 20 + d * 11, 96] : [80 + 26 * d, 97];
      const hand = shift(center, 10 * d, -3);
      arms += arm(shoulder, elbow, hand);
      hands += dot(hand, 4, skin);
    }
    return upperBody + legs + arms + weight(center, ball) + hands;
  }
  function platform(x, y, bench) {
    return bench
      ? line([[x+5,135],[x+5,y],[x+42,y],[x+42,135]], steelDark, 5) +
        line([[x,y],[x+47,y]], red, 9)
      : '<rect x="'+x+'" y="'+y+'" width="51" height="'+(139-y)+'" rx="3" fill="#9e704d"/>' +
        line([[x+1,y],[x+50,y]], "#513d31", 3) + line([[x+20,y+11],[x+31,y+11]], "#513d31", 4);
  }
  function wideStance({pose,gear}, t, female) {
    const side = pose === "sideStep", x = side ? [60,72,83][t] : 80;
    const y = side ? [41,46,57][t] : [46,54,66][t];
    let legs = "", arms = "";
    for (const d of [-1,1]) {
      const hip = [x+d*7,y+34];
      const foot = [side ? (d < 0 ? 49 : [72,108,108][t]) : x+d*36,134];
      const knee = side ? (d < 0 ? [(foot[0]+hip[0])/2,(foot[1]+hip[1])/2]
        : [[71,105],[100,102],[108,102]][t]) : [x+d*[23,32,38][t], [107,104,102][t]];
      legs += leg(hip,knee,foot,shift(foot,d*(side ? 4 : 9),1),d < 0 ? far : navy);
      const shoulder = [x+13*d,y];
      const low = !side && gear !== body;
      const hand = [x+d*4,y+(low ? 41 : 7)];
      arms += arm(shoulder,[x+19*d,y+20],hand);
    }
    const load = [x,y+(side ? 7 : 41)];
    return legs + '<g transform="translate('+(x-80)+' 0)">'+frontTorso(y,female)+'</g>' +
      arms + (gear === db ? verticalDB(load) : weight(load,gear));
  }
  const verticalDB = p => '<g transform="rotate(90 '+p.join(" ")+')">'+weight(p,db)+'</g>';
  function splitStance({pose,gear}, t, female) {
    const forward = pose === "forward", reverse = pose === "reverse";
    const raised = pose === "bulgarian", box = pose === "boxSquat";
    const squat = box || pose === "frontBar" || pose === "gobletDB";
    // Los pies de apoyo se mantienen fijos. La rodilla se calcula a partir de la cadera y el tobillo.
    const hip = squat ? [[87,75],[73,84],[59,99]][t]
      : forward ? [[49,75],[69,83],[84,99]][t]
      : reverse ? [[111,75],[94,83],[84,99]][t]
      : raised ? [[89,80],[86,88],[84,99]][t] : [[81,85],[82,91],[84,99]][t];
    const ankle = [squat ? 87 : forward ? [52,107,111][t] : 111,134];
    const back = raised ? [37,103] : reverse && !t ? [105,134] : reverse && t===1 ? [49,119] : [39,124];
    const toe = raised ? [25,104] : reverse && !t ? [116,135] : reverse && t===1 ? [57,129] : [49,135];
    const shoulder = shift(hip,(squat ? [0,11,19] : [2,5,7])[t],squat && t===2 ? -33 : -38);
    let art = box ? platform(18,107,false) : raised ? platform(9,112,true) : "";
    if (!squat) {
      const rear = forward && !t ? [46,134] : back;
      art += leg(hip,joint(hip,rear,30),rear,forward && !t ? [57,135] : toe,far);
    }
    art += leg(hip,joint(hip,ankle,30),ankle,shift(ankle,11,1));
    if (gear === db && pose !== "gobletDB") {
      const hand = shift(shoulder,12,41);
      art += arm(shoulder,shift(shoulder,9,21),hand)+weight(hand,db);
    }
    art += torso(shift(shoulder,squat ? 6 : 3,-18),shoulder,hip,female);
    if (gear === bar) return art + arm(shoulder,shift(shoulder,23,0),shift(shoulder,6,-4)) + weight(shift(shoulder,6,-4),bar);
    if (gear === db && pose !== "gobletDB") {
      const hand = shift(shoulder,-9,43);
      return art + arm(shoulder,shift(shoulder,-5,22),hand)+weight(hand,db);
    }
    const hand = shift(shoulder,20,1);
    return art + arm(shoulder,shift(shoulder,10,20),hand) +
      (gear === db ? verticalDB(hand) : weight(hand,gear));
  }
  function standingDB(pose,t,female) {
    const press = pose === "pressAlt" || pose === "arnold", lateral = pose === "sideOne", hammer = pose === "hammer";
    const y = press ? 48 : 42;
    let legs = "", arms = "";
    for (const d of [-1,1]) {
      const pt = (x,h) => [80+d*x,y+h];
      legs += leg(pt(6,34),pt(10,106-y),pt(14,134-y),pt(21,135-y));
      const active = t === d+1;
      const s = pt(13,0);
      let e = pt(19,21), w = pt(22,43);
      if (pose === "arnold") {
        e = [pt(11,18),pt(34,0),pt(18,-21)][t];
        w = [pt(11,-4),pt(34,-22),pt(19,-43)][t];
        arms += arm(s,e,w) +
          (t === 1 ? dot(w,7) + dot(w,3,steel) : weight(w,db)) +
          dot(shift(w,t === 0 ? -4*d : 4*d,0),2.6,skin);
        continue;
      } else if (press) {
        e = active ? pt(19,-19) : pt(34,7);
        w = active ? pt(21,-41) : pt(34,-15);
      } else if (lateral && d===1) {
        e = [e,pt(29,15),pt(35,-1)][t];
        w = [w,pt(46,29),pt(57,1)][t];
      } else if (hammer) {
        w = [w,pt(28,20),pt(20,0)][t];
      } else if (active) {
        if (pose === "crossCurl") {
          e = pt(10,20);
          w = pt(-9,7);
        } else w = pt(17,1);
      }
      arms += arm(s,e,w);
      if (!lateral || d===1) arms += hammer || pose==="crossCurl" ? verticalDB(w) : weight(w,db);
    }
    return legs + frontTorso(y,female) + arms;
  }
  function profileDB(pose,t,female) {
    const row = pose==="benchRow", bent = row || pose==="kickback";
    const hip = bent ? [59,80] : [65,75], s = bent ? [94,65] : [65,37];
    const head = shift(s,bent ? 16 : 2,bent ? -10 : -17);
    let art = row ? platform(57,114,true) +
      leg(hip,[67,105],[38,105],[30,111],far) + arm(s,[98,86],[101,107]) : "";
    art += leg(hip,bent ? [68,106] : [66,105],[62,134],[75,135]);
    const raise = (i,dx) => {
      const start=shift(s,dx,0), elbow=polar(start,22,[84,44,0][i]);
      const hand=polar(elbow,22,[80,40,-4][i]);
      return arm(start,elbow,hand)+weight(hand,db);
    };
    if (pose==="frontAlt" || pose==="frontRaise") art+=raise(pose==="frontAlt" ? (t===0 ? 2 : 0) : t,10);
    art += torso(head,s,hip,female);
    if (pose==="frontAlt" || pose==="frontRaise") return art+raise(pose==="frontAlt" ? (t===2 ? 2 : 0) : t,-8);
    const elbow = row ? [[93,87],[78,80],[72,60]][t]
      : bent ? [73,73] : [60,16];
    const hand = row ? [[93,109],[81,101],[74,82]][t]
      : bent ? polar(elbow,22,[90,125,158][t]) : polar(elbow,21,[137,206,263][t]);
    return art+arm(s,elbow,hand)+(pose==="overhead" ? verticalDB(hand) : weight(hand,db));
  }
  // Vista desde la cabecera del banco o de frente, con el torso inclinado.
  function flyDB(t,female,bench) {
    const y = bench ? 89 : 58;
    let art = bench ? line([[80,107],[80,134]],steelDark,9)+line([[54,106],[106,106]],red,10)
      : leg([74,78],[65,106],[61,134],[53,135])+leg([86,78],[95,106],[99,134],[107,135]);
    art += line([[80,y],[80,y+(bench ? 5 : 15)]],shirt,26)+line([[62,y],[98,y]],shirt,13);
    for (const d of [-1,1]) {
      const shoulder=[80+17*d,y];
      const angle=bench ? [-91,-52,-5][t] : [91,49,3][t];
      const elbow=polar(shoulder,22,d===1 ? angle : 180-angle);
      const wristAngle=angle+(bench ? -15 : 14);
      const wrist=polar(elbow,22,d===1 ? wristAngle : 180-wristAngle);
      art+=arm(shoulder,elbow,wrist)+verticalDB(wrist);
    }
    return art+athleteHead([80,y-4],[2,5],female);
  }
  function floorDrill(pose,t,female) {
    const phase=t-1;
    if (pose==="sitUps") {
      const hip=[82,126], s=polar(hip,40,[180,224,274][t]);
      const head=polar(s,17,[190,233,278][t]);
      return leg(hip,[108,99],[124,134],[136,135])+
        torso(head,s,hip,female,[5,t===2?1:-6])+
        arm(s,shift(s,21,-7),shift(s,41,-12));
    }
    if (pose==="bridgePull") {
      const hip=[[86,126],[84,113],[80,102]][t], s=[46,125];
      const elbow=polar(s,22,[-85,-116,-151][t]);
      const hand=polar(elbow,21,[-82,-111,-145][t]);
      return leg(hip,[85,hip[1]-31],[110,hip[1]-36],[116,hip[1]-44],far)+
        leg(hip,[111,96],[124,134],[136,135])+torso([28,125],s,hip,female,[3,-5])+
        arm(s,elbow,hand)+weight(hand,db);
    }
    if (pose==="catCow") {
      const s=[102,90], hip=[60,91], y=[111,90,69][t];
      const path='M60 91 Q81 '+y+' 102 90';
      return leg(hip,[61,131],[30,132],[19,135])+
        '<path d="'+path+'" fill="none" stroke="'+shirt+'" stroke-linecap="round" stroke-width="18"/>'+
        dot(hip,10)+arm(s,[104,111],[105,134])+
        line([s,[116,89+phase*9]],skin,7)+athleteHead([119,89+phase*10],[6,phase*7],female);
    }
    if (pose==="climber" || pose==="plankPair") {
      const plank=pose==="plankPair", s=[105,plank?111:91], h=[65,plank?120:106];
      const straight=(color)=>leg(h,[39,121],[16,124],[22,135],color);
      const tucked=(color)=>leg(h,[90,125],[59,131],[65,135],color);
      if(plank && phase) {
        const side=phase===1 ? "" : ' transform="translate(160 0) scale(-1 1)"';
        return '<g'+side+'>'+straight(navy)+torso([124,107],s,h,female)+
          arm(s,[106,134],[126,134])+arm(s,[105,90],[106,68])+'</g>';
      }
      return (plank?"":(phase===1?tucked(far):straight(far)))+
        (phase===-1?tucked(navy):straight(navy))+torso([122,s[1]+4],s,h,female,[4,6])+
        arm(s,[107,plank?134:113],plank?[127,134]:[108,134]);
    }
    if(pose==="seatedChin") {
      const hip=[[65,126],[61,116],[61,103]][t], s=shift(hip,-4,-38);
      const hand=[72,46];
      return line([[21,135],[21,46],[72,46]],steelDark,5)+
        leg(hip,joint(hip,[120,132],34),[120,132],[126,122])+
        torso(shift(s,-2,-17),s,hip,female)+arm(s,joint(s,hand,23,1),hand)+dot(hand,5);
    }
  }
  function standingDrill(pose,t,female) {
    const d=t-1;
    if(pose==="halo"){
      const p=[[52,27],[80,12],[108,27]][t];
      let arms="",legs="";
      for (const side of [-1,1]){
        legs+=leg([80+side*6,76],[80+side*11,106],[80+side*12,134],[80+side*18,135]);
        const s=[80+side*13,42], hand=shift(p,side*5,1);
        arms+=arm(s,joint(s,hand,23,-side),hand);
      }
      return legs+arms+weight(p,kb)+frontTorso(42,female);
    }
    if(pose==="swingMob"){
      const h=[75,76],s=[75,38], k=polar(h,29,90+42*d),f=polar(k,28,96+41*d);
      const e=polar(s,22,90-58*d);
      return leg(h,[79,105],[79,134],[89,135],far)+leg(h,k,f,shift(f,11,1))+
        torso([77,21],s,h,female)+arm(s,e,polar(e,22,82-56*d));
    }
    if(pose==="ankleMob"){
      const f=[104,134],k=[[104,104],[118,108],[111,106]][t],h=shift(k,-29,3);
      return leg(h,shift(h,-14,23),[38,127],[45,135],far)+leg(h,k,f,[117,135])+
        torso(shift(h,6,-55),shift(h,4,-38),h,female)+arm(shift(h,4,-38),shift(h,17,-20),shift(k,-4,-6));
    }
    if(pose==="splitPallof"){
      const h=[74,98],s=[74,59],w=[[86,66],[104,62],[118,60]][t];
      return line([[18,134],[18,38]],steel,5)+line([[18,61],w],aqua,4)+
        leg(h,[55,125],[25,126],[31,135],far)+leg(h,[105,102],[105,134],[117,135])+
        torso([76,41],s,h,female)+arm(s,joint(s,w,23,-1),w)+dot(w,5,aqua);
    }
    if(pose==="verticalToss"){
      const h=[[63,97],[75,79],[76,75]][t],s=shift(h,t?1:12,-37);
      const w=[[98,61],[102,14],[103,12]][t];
      return leg(h,joint(h,[81,134],30),[81,134],[93,135])+
        torso(shift(s,2,-18),s,h,female,[6,-3])+arm(s,joint(s,w,23,-1),w)+
        weight([[105,54],[111,4],[115,-24]][t],ball);
    }
  }
  function frame(item, end, female, mid = false) {
    const t = mid ? 1 : end ? 2 : 0;
    const drill = floorDrill(item.pose,t,female) || standingDrill(item.pose,t,female);
    if(drill) return drill;
    switch(item.pose) {
      case "sideStep": case "sumo": return wideStance(item,t,female);
      case "forward": case "reverse": case "split": case "bulgarian":
      case "boxSquat": case "frontBar": case "gobletDB": return splitStance(item,t,female);
      case "arnold": case "pressAlt": case "hammer": case "crossCurl": case "curlAlt":
      case "sideOne": return standingDB(item.pose,t,female);
      case "frontRaise": case "frontAlt": case "kickback": case "benchRow":
      case "overhead": return profileDB(item.pose,t,female);
      case "benchFly": case "rearFly": return flyDB(t,female,item.pose==="benchFly");
    }
    const { id, pose, gear } = item;
    if (pose === "stepUp") {
      const hip = end ? [93,57] : mid ? [77,67] : [62,82];
      const shoulder = shift(hip, end ? 0 : 7, -38);
      const knee = end ? [94,83] : mid ? [101,82] : [93,83];
      const rear = end ? [[84,83],[83,109],[94,110]]
        : mid ? [[65,93],[59,120],[69,125]] : [[61,108],[60,134],[71,135]];
      return '<rect x="76" y="114" width="64" height="25" rx="2" fill="#9e704d"/><path d="M76 115h64M101 126h14" stroke="#513d31" stroke-width="4"/>' +
        leg(hip,...rear,far) + leg(hip,knee,[96,109],[108,110]) +
        torso(shift(shoulder,2,-17),shoulder,hip,female) +
        arm(shoulder,shift(shoulder,6,21),shift(shoulder,24,12));
    }
    if (pose === "russianTwist") return russianTwist(mid ? 0 : end ? 1 : -1, female);
    if (pose === "lunge") return walkingLunge(gear, female, mid, end);
    const machine = machineFrame(item, mid ? 1 : end ? 2 : 0, female);
    if (machine) return machine;
    let head = [70, 26],
      s = [70, 43],
      h = [70, 82],
      k = [72, 108],
      f = [70, 134],
      e = [74, 64],
      w = [81, 84],
      back = "",
      front = "",
      load = gear,
      face = [6, 2];
    const choose = (a, b, c) =>
      mid ? c || a.map((v, i) => (v + b[i]) / 2) : end ? b : a;
    const stand = (x = 140) =>
      line(
        [
          [x, 135],
          [x, 17],
        ],
        steelDark,
        5,
      ) +
      line(
        [
          [x - 11, 135],
          [x + 11, 135],
        ],
        steelDark,
        5,
      );
    const seat = (x, y) =>
      line(
        [
          [x, y],
          [x, 134],
        ],
        steelDark,
        6,
      ) +
      line(
        [
          [x - 16, y],
          [x + 16, y],
        ],
        red,
        8,
      );
    switch (pose) {
      case "walk":
        back =
          line(
            [
              [21, 136],
              [128, 136],
              [128, 57],
              [112, 47],
            ],
            steelDark,
            7,
          ) +
          line(
            [
              [115, 66],
              [140, 66],
            ],
            navy,
            5,
          );
        head = [80, 21];
        s = [78, 38];
        h = [74, 76];
        k = choose([90, 98], [66, 103], [77, 102]);
        f = choose([99, 129], [43, 125], [73, 130]);
        e = choose([63, 58], [88, 60]);
        w = choose([84, 67], [107, 48]);
        back +=
          line(
            [
              h,
              choose([66, 103], [90, 98], [92, 97]),
              choose([43, 125], [99, 129], [66, 116]),
            ],
            far,
            10,
          ) +
          line(
            [s, choose([88, 60], [63, 58]), choose([107, 48], [84, 67])],
            steelDark,
            7,
          );
        break;
      case "bench":
        back =
          seat(44, 99) +
          seat(94, 99) +
          line(
            [
              [23, 97],
              [110, 97],
            ],
            red,
            8,
          );
        head = [34, 85];
        face = [1, -6];
        s = [53, 84];
        h = [94, 84];
        k = [124, 90];
        f = [124, 134];
        e = choose([78, 97], [54, 60], [77, 78]);
        w = choose([78, 73], [55, 36], [66, 56]);
        break;
      case "chest":
      case "extension":
        back =
          seat(63, 91) +
          line(
            [
              [47, 88],
              [47, 34],
            ],
            red,
            9,
          );
        head = [60, 31];
        s = [60, 48];
        h = [61, 83];
        k = [93, 86];
        f = [95, 126];
        if (pose === "chest") {
          e = choose([64, 68], [84, 48], [77, 62]);
          w = choose([84, 51], [107, 48]);
          back += line([[48, 34], [51, 13], [w[0], 13], w], steelDark, 4);
        } else {
          e = [63, 69];
          w = [74, 84];
          f = choose(f, [132, 86], [121, 114]);
          back += line([[78, 90], k, f], steelDark, 6);
          front = dot(shift(f, 1, -4), 8);
        }
        break;
      case "push":
      case "plank": {
        const plank = pose === "plank";
        face = [-3, 6];
        head = plank ? [24, 96] : choose([24, 78], [21, 108]);
        s = plank ? [44, 102] : choose([42, 87], [39, 111]);
        h = plank ? [88, 114] : choose([86, 103], [85, 119]);
        k = [115, 122];
        f = [140, 134];
        e = plank ? [44, 135] : choose([42, 111], [60, 121], [57, 117]);
        w = plank ? [15, 135] : [42, 135];
        break;
      }
      case "row":
      case "hinge":
      case "dead": {
        const bent = pose === "row" || (pose === "dead" ? !end : end);
        if (bent) {
          const low = pose === "dead";
          head = low ? [95, 57] : [102, 56];
          s = low ? [81, 70] : [86, 64];
          h = low ? [51, 97] : [50, 82];
          k = low ? [74, 108] : [67, 106];
          f = [64, 134];
          e = [s[0], s[1] + 22];
          w = [s[0], s[1] + 45];
          if (mid && pose === "row") {
            e = [69, 76];
            w = [75, 96];
          }
          if (pose === "row" && end) {
            e = [59, 58];
            w = [68, 81];
          }
        }
        if (mid && pose !== "row") {
          head = [89, 36];
          s = [78, 49];
          h = [57, 83];
          k = [73, 107];
          f = [67, 134];
          e = [77, 71];
          w = [76, 94];
        }
        break;
      }
      case "seated":
        back = seat(54, 93);
        head = [51, 33];
        s = [51, 50];
        h = [54, 85];
        k = [89, 93];
        f = [122, 109];
        e = choose([74, 54], [35, 68], [59, 72]);
        w = choose([98, 60], [60, 70]);
        if (gear === band) back += line([f, w], aqua, 3);
        else back += stand() + line([[140, 85], w], steelDark, 2);
        break;
      case "curl":
      case "tri": {
        const curl = pose === "curl";
        e = [73, 65];
        w = curl
          ? choose([77, 88], [87, 46], [97, 66])
          : choose([96, 65], [80, 88], [92, 79]);
        if (gear === band && curl) back += line([f, w], aqua, 3);
        else if (gear !== bar && gear !== db)
          back +=
            stand() +
            line([[140, curl ? 132 : 17], w], gear === band ? aqua : steelDark, 3);
        break;
      }
      case "squat":
      case "thruster": {
        const down = pose === "squat" ? end : !end;
        f = [76, 134];
        if (down) {
          head = [79, 52];
          s = [69, 67];
          h = [49, 99];
          k = [88, 102];
          f = [78, 134];
        }
        if (mid) {
          head = [75, 36];
          s = [69, 52];
          h = [57, 88];
          k = [84, 106];
        }
        if (gear === bar) {
          e = shift(s, 12, 20);
          w = shift(s, -4, -3);
        } else if (gear === body) {
          e = shift(s, 24, 0);
          w = shift(e, 22, 0);
        } else if (gear === db) {
          e = shift(s, 20, 10);
          w = shift(s, 19, 0);
        } else if (down || gear === kb) {
          e = shift(s, 13, 17);
          w = shift(s, 24, 1);
        } else {
          head = [73, 43];
          s = [73, 60];
          h = [73, 93];
          k = [75, 113];
          e = [92, 38];
          w = [92, 14];
        }
        break;
      }
      case "bridge":
      case "crunch": {
        const up = pose === "crunch" && end;
        face = [3, -5];
        head = mid && pose === "crunch" ? [26, 103] : up ? [36, 86] : [22, 125];
        s = mid && pose === "crunch" ? [41, 115] : up ? [44, 103] : [41, 126];
        h = pose === "bridge" ? choose([82, 126], [78, 103]) : [82, 126];
        k = [110, 91];
        f = [128, 134];
        if (pose === "bridge") {
          e = [60, 132];
          w = [78, 134];
          if (gear === bar) front = weight(shift(h, 0, -9), bar);
          load = null;
        } else {
          e = shift(s, 21, -5);
          w = shift(s, 21, -24);
        }
        break;
      }
      case "kick":
        head = [92, 38];
        s = [84, 54];
        h = [56, 82];
        k = choose([60, 108], [35, 97]);
        f = choose([62, 132], [12, 107]);
        e = [106, 59];
        w = [129, 61];
        back =
          stand() +
          line([[140, 134], f], steelDark, 2) +
          leg(h, [64, 106], [66, 134], [76, 134], far);
        break;
      case "raise":
        if (mid) {
          head = [70, 22];
          s = [70, 39];
          h = [70, 78];
          k = [72, 104];
          f = [70, 130];
          e = [74, 60];
          w = [81, 80];
        }
        if (end) {
          e = [74, 55];
          w = [81, 75];
          head = [70, 17];
          s = [70, 34];
          h = [70, 73];
          k = [72, 99];
          f = [70, 125];
        }
        break;
      default:
        return upright(pose, gear, end, female, mid);
    }
    return (
      back +
      leg(h, k, f, shift(f, 10, pose === "raise" ? 134 - f[1] : 1)) +
      torso(head, s, h, female, face) +
      arm(s, e, w) +
      weight(w, load) +
      front
    );
  }
  function upright(pose, gear, end, female, mid) {
    const rope = pose === "rope",
      pull = pose === "pull",
      chin = pose === "chin",
      lateral = pose === "lateral",
      press = pose === "press";
    const y = rope ? (mid ? 39 : end ? 34 : 43)
      : chin ? (mid ? 41 : end ? 23 : 59)
      : press || pull ? 59 : 42;
    const lift = pose === "shrug" ? (mid ? 4 : end ? 8 : 0) : 0;
    let back = pull
      ? line(
          [
            [80, 10],
            [80, mid ? 36 : end ? 61 : 15],
          ],
          steelDark,
          3,
        ) +
        line(
          [
            [79, 101],
            [79, 134],
          ],
          steelDark,
          7,
        ) +
        line(
          [
            [57, 99],
            [103, 99],
          ],
          red,
          8,
        )
      : "";
    let arms = "",
      legs = "",
      load = "";
    for (const d of [-1, 1]) {
      const pt = (x, dy) => [80 + d * x, y + dy],
        s = pose === "shrug" ? pt(16, -lift) : pt(12, 0),
        f = pt(13, rope ? 91 : chin ? 74 : pull ? 76 : 134 - y);
      const e =
        mid && !rope
          ? lateral
            ? pt(29, 16)
            : pt(36, 0)
          : rope
            ? pt(22, 19)
            : lateral
              ? end
                ? pt(35, 0)
                : pt(18, 22)
              : end === press
                ? pt(24, -20)
                : pt(36, pull ? 20 : 13);
      const w =
        mid && !rope
          ? lateral
            ? pt(45, 31)
            : pt(32, chin ? -26 : -23)
          : pull && end
            ? pt(32, 2)
            : rope
              ? pt(41, 25)
              : lateral
                ? end
                  ? pt(58, 1)
                  : pt(20, 44)
                : end === press
                  ? pt(32, -44)
                  : pt(32, press ? -3 : -7);
      if (gear === band) back += line([w, f], aqua, 3);
      const knee = pt(pull ? 24 : 10, (f[1] - y + 34) / 2);
      legs += leg(pt(6, 34), knee, f, shift(f, d * 7, 0));
      if (pose === "shrug") {
        const wrist = pt(gear === db ? 26 : 20, 44 - lift);
        const elbow = [(s[0] + wrist[0]) / 2, s[1] + 22];
        arms += line([pt(8, 2), s], shirt, 11) + arm(s, elbow, wrist);
        if (gear === db) load += weight(wrist, db);
        else {
          if (d === -1) load += line([pt(-57, 44 - lift), pt(57, 44 - lift)], navy, 4);
          load += line([pt(48, 34 - lift), pt(48, 54 - lift)], navy, 8) + dot(wrist, 4, skin);
        }
        continue;
      }
      arms += arm(s, e, w);
      if (gear === db) load += weight(w, gear);
      if (d === 1 && (gear === bar || chin || pull)) {
        const level = chin ? 15 : pull && end ? y + 2 : w[1];
        load += line(
          [
            [24, level],
            [136, level],
          ],
          navy,
          4,
        );
        if (gear === bar)
          for (const x of [30, 130])
            load += line(
              [
                [x, level - 10],
                [x, level + 10],
              ],
              navy,
              8,
            );
      }
    }
    if (rope)
      back += `<path d="M39 ${y + 25} C 10 ${mid ? 92 : end ? 172 : -20} 150 ${mid ? 102 : end ? 168 : -20} 121 ${y + 25}" fill="none" stroke="${aqua}" stroke-width="3"/>`;
    return back + legs + frontTorso(y, female) + arms + load;
  }
  function frontTorso(y, female) {
    return `<g transform="translate(80 ${y})">
      ${female ? '<path d="M-9 -22 Q-20 -25 -17 -11 L-21 2 Q-9 1 -10 -9Z" fill="' + navy + '"/>' : ""}
      ${line([[0,-14],[0,0]], skin, 9) + dot([0,-17], 11)}
      <path d="M-8 -17 L-3 -23 Q1 -19 8 -18 Q8 -6 0 -5 Q-8 -6 -8 -17" fill="${skin}"/>
      ${dot([-4,-14], 1) + dot([4,-14], 1)}
      <path d="${female ? "M-15 -3 L-6 -5 Q0 3 6 -5 L15 -3 Q8 13 13 32 H-13 Q-8 13 -15 -3Z" : "M-17 -4 Q0 -9 17 -4 L12 32 H-12Z"}" fill="${shirt}"/>
      <path d="M-13 32 H13 L11 37 H-11Z" fill="${navy}"/>
      <path d="M-13 30 H13" stroke="${aqua}" stroke-width="3"/></g>`;
  }
  // El encuadre abarca la repetición completa para evitar saltos entre poses.
  const cropTop = { verticalToss:-42, sitUps:47, bridgePull:43, catCow:54, plankPair:48, climber:62,
    overhead: -19, stepUp: -17, bench: 15, push: 49, plank: 64, row: 23, bridge: 67,
    crunch: 51, russianTwist: 33, hipThrust: 41, rollout: 42, seated: 6, kick: 9 };
  function viewBox({ pose }) {
    const top = cropTop[pose] ?? -9;
    return `-4 ${top} 168 ${148 - top}`;
  }
  function guide(item, female = false) {
    if (!item) return "";
    const still = item.pose === "plank";
    const paused = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const label = (female ? "Mujer · " : "") + item.name;
    const art = `<svg aria-hidden="true" viewBox="${viewBox(item)}">${line(
      [
        [9, 139],
        [151, 139],
      ],
      "#cadde5",
      2,
    )}${Array.from({ length: still ? 1 : 3 }, (_, i) => `<g class="pose">${frame(item, i === 2, female, i === 1)}</g>`).join("")}</svg>`;
    const cue = cues[item.id] || poseCues[item.pose];
    const detail = `<span class="exerciseCue">${cue}</span><span class="muscles">${item.muscles.join(" · ")}</span>`;
    return still
      ? `<div class="technique" role="img" aria-label="${label} · Mantener">${art}${detail}</div>`
      : `<button class="technique${item.pose === "cycle" ? " pedaling" : ""}" type="button" data-act="motion" aria-label="${label} · Pausar animación" aria-pressed="${paused}">${art}${detail}</button>`;
  }
  return {
    catalog,
    match,
    guide,
    thumbnail: (item, female) =>
      item
        ? `<svg class="liftFigure" viewBox="${viewBox(item)}" role="img" aria-label="${female ? "Mujer · " : ""}${item.name}">${frame(item, true, female)}</svg>`
        : "",
  };
})();
