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
    ["seated", "Espalda", "Polea baja", "Remo sentado", "seated"],
    ["elasticRow", "Espalda", band, "Remo con elástico", "seated"],
    ["chin", "Espalda", "Barra fija", "Dominadas", "chin"],
    ["press", "Hombros", bar, "Press militar", "press"],
    ["shoulder", "Hombros", db, "Press de hombros", "press"],
    ["lateral", "Hombros", db, "Elevaciones laterales", "lateral"],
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
    ["front", "Cuádriceps", db, "Sentadilla con mancuernas", "squat"],
    ["legpress", "Cuádriceps", "Prensa de piernas", "Prensa", "legpress"],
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
    ["kick", "Glúteos", cable, "Patada de glúteo en polea", "kick"],
    ["raise", "Gemelos", body, "Elevación de talones", "raise"],
    ["calf", "Gemelos", db, "Elevación de talones con mancuernas", "raise"],
    ["plank", "Abdomen", body, "Plancha abdominal", "plank"],
    ["crunch", "Abdomen", body, "Crunch abdominal", "crunch"],
    ["crunchBall", "Abdomen", ball, "Crunch con balón medicinal", "crunch"],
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
  ].map(([id, muscle, equipment, name, pose, gear = equipment]) => ({
    id,
    muscle,
    equipment,
    name,
    pose,
    gear,
  }));
  const aliases = {
    prebanca: "bench",
    "press banca": "bench",
    "press de banca con barra": "bench",
    plancha: "plank",
    "saltar la soga": "rope",
    "saltar la cuerda": "rope",
    flexiones: "push",
    "prensa de piernas": "legpress",
  };
  function match(m) {
    if (m.guide !== undefined) return catalog.find((x) => x.id === m.guide);
    const key = String(m.name || "")
      .trim()
      .toLowerCase();
    return catalog.find(
      (x) => x.name.toLowerCase() === key || x.id === aliases[key],
    );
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
  function frame({ pose, gear }, end) {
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
    const choose = (a, b) => (end ? b : a);
    const stand = (x = 140) =>
      line(
        [
          [x, 135],
          [x, 17],
        ],
        steel,
        5,
      ) +
      line(
        [
          [x - 11, 135],
          [x + 11, 135],
        ],
        steel,
        5,
      );
    const seat = (x, y) =>
      line(
        [
          [x, y],
          [x, 134],
        ],
        steel,
        6,
      ) +
      line(
        [
          [x - 16, y],
          [x + 16, y],
        ],
        navy,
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
            steel,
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
        k = choose([90, 98], [66, 103]);
        f = choose([99, 129], [43, 125]);
        e = choose([63, 58], [88, 60]);
        w = choose([84, 67], [107, 48]);
        back +=
          line(
            [h, choose([66, 103], [90, 98]), choose([43, 125], [99, 129])],
            steel,
            10,
          ) +
          line(
            [s, choose([88, 60], [63, 58]), choose([107, 48], [84, 67])],
            steel,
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
            navy,
            8,
          );
        head = [34, 85];
        face = [1, -6];
        s = [53, 84];
        h = [94, 84];
        k = [124, 90];
        f = [124, 134];
        e = choose([78, 97], [54, 60]);
        w = choose([78, 73], [55, 36]);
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
            steel,
            9,
          );
        head = [60, 31];
        s = [60, 48];
        h = [61, 83];
        k = [93, 86];
        f = [95, 126];
        if (pose === "chest") {
          e = choose([64, 68], [84, 48]);
          w = choose([84, 51], [107, 48]);
          back += line([[48, 34], [51, 13], [w[0], 13], w], steel, 4);
        } else {
          e = [63, 69];
          w = [74, 84];
          if (end) f = [132, 86];
          back += line([[78, 90], k, f], steel, 6);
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
        e = plank ? [44, 135] : choose([42, 111], [60, 121]);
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
          if (pose === "row" && end) {
            e = [59, 58];
            w = [68, 81];
          }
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
        e = choose([74, 54], [35, 68]);
        w = choose([98, 60], [60, 70]);
        if (gear === band) back += line([f, w], aqua, 3);
        else back += stand() + line([[140, 85], w], steel, 2);
        break;
      case "curl":
      case "tri": {
        const curl = pose === "curl";
        e = [73, 65];
        w = curl ? choose([77, 88], [87, 46]) : choose([96, 65], [80, 88]);
        if (gear === band && curl) back += line([f, w], aqua, 3);
        else if (gear !== bar && gear !== db)
          back +=
            stand() +
            line([[140, curl ? 132 : 17], w], gear === band ? aqua : steel, 3);
        break;
      }
      case "squat":
      case "thruster": {
        const down = pose === "squat" ? end : !end;
        if (down) {
          head = [79, 52];
          s = [69, 67];
          h = [49, 99];
          k = [88, 102];
          f = [78, 134];
        }
        if (gear === bar) {
          e = shift(s, 12, 20);
          w = shift(s, -4, -3);
        } else if (gear === body) {
          e = shift(s, 24, 0);
          w = shift(e, 22, 0);
        } else if (gear === db) {
          e = shift(s, 20, 10);
          w = shift(s, 6, -6);
        } else if (down || gear === kb) {
          e = shift(s, 13, 17);
          w = shift(s, 20, -4);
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
      case "legpress":
        head = [27, 60];
        s = [33, 77];
        h = [56, 110];
        e = [39, 97];
        w = [51, 111];
        k = choose([58, 70], [81, 82]);
        f = choose([95, 64], [109, 51]);
        back =
          line(
            [
              [22, 135],
              [145, 15],
            ],
            steel,
            5,
          ) +
          line(
            [
              [24, 81],
              [49, 119],
              [75, 119],
            ],
            navy,
            9,
          ) +
          line([shift(f, -8, -17), shift(f, 19, 11)], navy, 7);
        break;
      case "bridge":
      case "crunch": {
        const up = pose === "crunch" && end;
        face = [3, -5];
        head = up ? [36, 86] : [22, 125];
        s = up ? [44, 103] : [41, 126];
        h = pose === "bridge" && end ? [78, 103] : [82, 126];
        k = [110, 91];
        f = [128, 134];
        if (pose === "bridge") {
          e = [60, 132];
          w = [78, 134];
          if (gear === bar) front = weight(h, bar);
          load = null;
        } else {
          e = shift(s, 21, -5);
          w = shift(s, 14, -24);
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
          line([[140, 134], f], steel, 2) +
          line([h, [64, 106], [66, 134]], steel, 10);
        break;
      case "raise":
        if (end) {
          head = [70, 17];
          s = [70, 34];
          h = [70, 73];
          k = [72, 99];
          f = [70, 125];
        }
        break;
      default:
        return upright(pose, gear, end);
    }
    return (
      back +
      line([h, k], navy, 15) +
      line([k, f], navy, 10) +
      line([f, shift(f, 10, pose === "raise" && end ? 10 : 1)], navy, 7) +
      line([s, head], skin, 8) +
      line([s, h], shirt, 19) +
      line([shift(s, -4, 0), shift(h, -4, 0)], "#126980", 5) +
      dot(head, 10, navy) +
      dot(shift(head, ...face), 7, skin) +
      line([s, e, w], skin, 7) +
      line([s, [(s[0] + e[0]) / 2, (s[1] + e[1]) / 2]], shirt, 11) +
      dot(w, 4, skin) +
      weight(w, load) +
      front
    );
  }
  function upright(pose, gear, end) {
    const rope = pose === "rope",
      pull = pose === "pull",
      chin = pose === "chin",
      lateral = pose === "lateral",
      press = pose === "press";
    const y = rope
      ? end
        ? 34
        : 43
      : pull
        ? end
          ? 46
          : 58
        : chin
          ? end
            ? 23
            : 59
          : press
            ? 59
            : 42;
    const h = [80, y + 34];
    let back = pull
      ? line(
          [
            [80, 10],
            [80, end ? 48 : 11],
          ],
          steel,
          3,
        ) +
        line(
          [
            [79, 101],
            [79, 134],
          ],
          steel,
          7,
        ) +
        line(
          [
            [57, 99],
            [103, 99],
          ],
          navy,
          8,
        )
      : "";
    let arms = "",
      legs = "",
      load = "";
    for (const d of [-1, 1]) {
      const pt = (x, dy) => [80 + d * x, y + dy],
        s = pt(12, 0),
        f = pt(13, rope ? 91 : chin ? 74 : pull ? 76 : 134 - y);
      const e = rope
        ? pt(22, 19)
        : lateral
          ? end
            ? pt(35, 0)
            : pt(18, 22)
          : end === press
            ? pt(24, -20)
            : pt(36, pull ? 20 : 13);
      const w =
        pull && end
          ? pt(32, 2)
          : rope
            ? pt(41, 25)
            : lateral
              ? end
                ? pt(58, 1)
                : pt(20, 44)
              : end === press
                ? pt(32, -44)
                : pt(32, -7);
      if (gear === band) back += line([w, f], aqua, 3);
      const knee = pt(pull ? 24 : 10, (f[1] - y + 34) / 2);
      legs +=
        line([pt(6, 34), knee], navy, 13) +
        line([knee, f], navy, 9) +
        line([f, shift(f, d * 7, 0)], navy, 7);
      arms +=
        line([s, e, w], skin, 7) +
        line([s, [(s[0] + e[0]) / 2, (s[1] + e[1]) / 2]], shirt, 11) +
        dot(w, 4, skin);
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
      back += `<path d="M39 ${y + 25} C 10 ${end ? 172 : -20} 150 ${end ? 168 : -20} 121 ${y + 25}" fill="none" stroke="${aqua}" stroke-width="3"/>`;
    return (
      back +
      legs +
      line(
        [
          [80, y - 14],
          [80, y],
        ],
        skin,
        9,
      ) +
      dot([80, y - 18], 11, navy) +
      dot([80, y - 14], 8, skin) +
      `<path d="M64 ${y - 4} q16 -5 32 0 l-5 36 h-22Z" fill="${shirt}"/>` +
      arms +
      load
    );
  }
  function guide(item) {
    if (!item) return "";
    const still = item.pose === "plank";
    return `<div class="technique" role="img" aria-label="${item.name} · ${still ? "Posición" : "Inicio y final"}">${(still
      ? [false]
      : [false, true]
    )
      .map(
        (end) =>
          `<div><svg aria-hidden="true" viewBox="0 0 160 145">${line(
            [
              [9, 139],
              [151, 139],
            ],
            "#cadde5",
            2,
          )}${frame(item, end)}</svg>${still ? "Mantener" : end ? "Final" : "Inicio"}</div>`,
      )
      .join("")}</div>`;
  }
  return { catalog, match, guide };
})();
