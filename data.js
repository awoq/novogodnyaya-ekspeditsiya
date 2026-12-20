/* Новогодняя экспедиция — данные игры.
   Координаты x/y — в процентах от сцены 1920×1080. h — высота спрайта в % высоты сцены. */

const SPEAKERS = {
  tick:    { name: "Тик",               img: "assets/chars/tick.webp" },
  plombir: { name: "Пломбир",           img: "assets/chars/plombir.webp" },
  hare:    { name: "Заяц-почтальон",    img: "assets/chars/hare.webp" },
  walrus:  { name: "Морж",              img: "assets/chars/walrus.webp" },
  master:  { name: "Мастер",            img: "assets/chars/master.webp" },
  fox:     { name: "Лис",               img: "assets/chars/fox.webp" },
  vyuga:   { name: "Вьюга",             img: "assets/chars/vyuga.webp" },
  squirrel:{ name: "Белка",             img: "assets/chars/squirrel.webp" },
  magpie:  { name: "Сорока",            img: "assets/chars/magpie.webp" },
  hedgehog:{ name: "Ёж",                img: "assets/chars/hedgehog.webp" },
  narrator:{ name: "",                  img: null },
};

const RESOURCES = {
  crystal: { name: "Снежные кристаллы",   icon: "assets/icons/crystal.webp" },
  gear:    { name: "Волшебные шестерёнки", icon: "assets/icons/gear.webp" },
  dust:    { name: "Звёздная пыль",       icon: "assets/icons/stardust.webp" },
  coin:    { name: "Золотые монеты",      icon: "assets/icons/coin.webp" },
};

const ITEMS = {
  tick_gear:  { name: "Маленькая шестерёнка", icon: "assets/icons/tick_gear.webp" },
  stick:      { name: "Палка",                icon: "assets/icons/stick.webp" },
  line:       { name: "Моток лески",          icon: "assets/icons/line.webp" },
  rod:        { name: "Удочка",               icon: "assets/icons/rod.webp" },
  letter:     { name: "Письма Зайца",         icon: "assets/icons/letter.webp" },
  skates:     { name: "Коньки",               icon: "assets/icons/skates.webp" },
  lantern:    { name: "Фонарь",               icon: "assets/icons/lantern.webp" },
  starmap:    { name: "Звёздная карта",       icon: "assets/icons/starmap.webp" },
  code_scrap: { name: "Обрывок с кодом",      icon: "assets/icons/code_scrap.webp" },
  key_half_1: { name: "Половинка ключа",      icon: "assets/icons/key_half_1.webp" },
  key_half_2: { name: "Половинка ключа",      icon: "assets/icons/key_half_2.webp" },
  key:        { name: "Ключ от Фабрики",      icon: "assets/icons/key.webp" },
};

/* Предметы, которые остаются в инвентаре навсегда (снаряжение). Их нельзя «потратить». */
const GEAR_ITEMS = ["skates", "lantern", "starmap"];
const GEAR_DESC = {
  skates:  "Коньки — можно ходить по льду Замёрзшего озера",
  lantern: "Фонарь — освещает Тёмную пещеру и тёмные дупла",
  starmap: "Звёздная карта — ведёт на Вершину и показывает тайники",
};

const RECIPES = [
  { a: "stick", b: "line", result: "rod", text: "Палка + леска = удочка. Не шедевр, но рыба не придирчива." },
  { a: "key_half_1", b: "key_half_2", result: "key", text: "Половинки защёлкнулись. Ключ снова целый." },
];

const ACHIEVEMENTS = [
  { id: "tick",       name: "Снова в строю",    desc: "Починить Тика" },
  { id: "curious",    name: "Любопытный",       desc: "Прочитать чужое письмо" },
  { id: "tactful",    name: "Тактичный",        desc: "Вернуть письма нераспечатанными" },
  { id: "detective",  name: "Следопыт",         desc: "Вычислить, кто унёс кристалл" },
  { id: "hacker",     name: "Хакер",            desc: "Взломать терминал" },
  { id: "cryptograph",name: "Криптограф",       desc: "Пройти шлюз по коду" },
  { id: "normandy",   name: "Капитан саней",    desc: "Найти сани «Нормандия»" },
  { id: "nohints",    name: "Сам справлюсь",    desc: "Пройти игру без подсказок" },
  { id: "friend",     name: "Друг Вьюги",       desc: "Мирный финал" },
  { id: "perfect",    name: "Перфекционист",    desc: "Все секреты и Фабрика" },
  { id: "first_build",name: "Первый камень",    desc: "Починить первое здание" },
  { id: "insider",    name: "Свой человек",     desc: "Найти все отсылки к любимым играм" },
  { id: "flakes",     name: "Ловец снежинок",   desc: "Найти все тайные снежинки" },
  { id: "hardcore",   name: "Железная сова",    desc: "Пройти игру в режиме «Хардкор»" },
];

/* Здания деревни. cost — какой ресурс и сколько нужно. */
const BUILDINGS = {
  snowman: {
    name: "Домик снеговика", res: "crystal", cost: 3,
    broken: "assets/sprites/snowman_broken.webp", fixed: "assets/sprites/snowman_fixed.webp",
    x: 20, y: 100, h: 29,
  },
  workshop: {
    name: "Мастерская подарков", res: "gear", cost: 3,
    broken: "assets/sprites/workshop_broken.webp", fixed: "assets/sprites/workshop_fixed.webp",
    x: 80, y: 100, h: 33,
  },
  observatory: {
    name: "Обсерватория", res: "dust", cost: 3,
    broken: "assets/sprites/observatory_broken.webp", fixed: "assets/sprites/observatory_fixed.webp",
    x: 24, y: 57, h: 30,
  },
  factory: {
    name: "Фабрика игрушек", res: null, cost: 0, secret: true,
    broken: "assets/sprites/factory_locked.webp", fixed: "assets/sprites/factory_working.webp",
    x: 73, y: 56, h: 25,
  },
  tree: {
    name: "Главная ёлка", res: null, cost: 0,
    broken: "assets/sprites/tree_bare.webp", fixed: "assets/sprites/tree_bare.webp",
    star: "assets/sprites/star.webp",
    x: 50, y: 70, h: 50,
  },
};

/* Зоны карты */
const ZONES = [
  { id: "village", name: "Деревня Огонёк",     img: "assets/bg/village.webp", need: null },
  { id: "forest",  name: "Заснеженный лес",    img: "assets/bg/forest.webp",  need: g => g.s.flags.tickFixed, lockNote: "Сначала почините Тика" },
  { id: "lake",    name: "Замёрзшее озеро",    img: "assets/bg/lake.webp",    need: g => g.hasItem("skates"), lockNote: "По льду без коньков не пройти" },
  { id: "cave",    name: "Тёмная пещера",      img: "assets/bg/cave.webp",    need: g => g.hasItem("lantern"), lockNote: "Слишком темно — нужен фонарь" },
  { id: "peak",    name: "Вершина",            img: "assets/bg/peak.webp",    need: g => g.hasItem("starmap"), lockNote: "Путь знают только звёзды — нужна звёздная карта" },
];

/* Точки зон на нарисованной карте (в % от картинки) */
const MAP_PINS = { village: [50, 80], forest: [15, 62], lake: [82, 58], cave: [28, 34], peak: [64, 18] };

/* Ледяная тропа: S — старт, C — кристалл, # — сугроб. Решение за 10 ходов: URDRURULDR */
const ICE_LEVEL = [
  "...#...",
  ".......",
  ".....C.",
  "....##.",
  "..#....",
  "S.#..#.",
];

/* ─────────────── Сцены ─────────────── */

const SCENES = {

  village: {
    title: "Деревня Огонёк",
    bg: "assets/bg/village.webp",
    buildings: ["observatory", "factory", "tree", "snowman", "workshop"],
    hotspots: [
      {
        id: "tick_broken", x: 43, y: 86, label: "Механический совёнок",
        sprite: { src: "assets/chars/tick_full.webp", h: 15, dim: true },
        visible: g => !g.s.flags.tickFixed,
        click: g => g.say([
          { who: null, text: "Механический совёнок из латуни. Глаза погасли, а в груди — пустое гнездо для шестерёнки." },
        ]),
        use: {
          tick_gear: g => {
            g.takeItem("tick_gear");
            g.s.flags.tickFixed = true;
            g.unlockAch("tick");
            g.refresh();
            g.say([
              { who: "tick", text: "Тик-так… Тик-так! Работаю! Благодарю, экспедиция." },
              { who: "tick", text: "Я Тик, хранитель деревенских механизмов. Был им, пока Вьюга не швырнула меня в сугроб." },
              { who: "tick", text: "Деревня разрушена, но всё поправимо. Каждый дом можно починить — нужны материалы, которые Вьюга разнесла по округе." },
              { who: "tick", text: "Начнём с Домика снеговика: ему нужны три снежных кристалла. Они в Заснеженном лесу. Карта — справа вверху." },
              { who: "tick", text: "Я полечу с тобой. Застрянешь — жми «Подсказку», я что-нибудь придумаю." },
            ]);
          },
        },
      },
      {
        id: "msg_village", x: 66, y: 70, label: "Надпись на снегу", kind: "msg", deco: "msg", msgText: "Впереди нечто потрясающее… отсутствует",
        click: g => eldenMsg(g, "Впереди нечто потрясающее… отсутствует", 1347, true),
      },
      {
        id: "master_npc", x: 67, y: 97, label: "Мастер", sprite: { src: "assets/chars/master_full.webp", h: 18 },
        visible: g => !!g.s.built.workshop,
        click: g => g.say([{ who: "master", text: g.s.ending ? "С праздником, экспедиция! Станки поют, игрушки едут. Лучший Новый год за много лет." : "Заглядывай, если что сломается. Кроме сердца — с этим к Тику, он у нас по тонкой механике." }]),
      },
      {
        id: "plombir_npc", x: 31, y: 98, label: "Пломбир", sprite: { src: "assets/chars/plombir_full.webp", h: 18 },
        visible: g => !!g.s.built.snowman,
        click: g => g.say([{ who: "plombir", text: g.s.ending ? "Праздник как праздник. Шумно, светло… Ладно. Мне нравится. Только никому не говори." : "Я не скучаю. Я просто стою. Снеговики так отдыхают." }]),
      },
      {
        id: "glint", x: 58, y: 80, area: [55, 76, 61, 84], glint: true, label: "Что-то блестит в снегу",
        visible: g => !g.s.flags.tickFixed && !g.hasItem("tick_gear"),
        click: g => {
          g.giveItem("tick_gear");
          g.say([{ who: null, text: "В снегу — маленькая латунная шестерёнка с бирюзовой серединкой. Кажется, она откуда-то выпала." }]);
        },
      },
      {
        id: "stall", x: 9, y: 70, label: "Лавка Лиса", sprite: { src: "assets/chars/fox_full.webp", h: 18 },
        click: g => foxTalk(g),
      },
      {
        id: "sleigh", x: 91, y: 58, area: [84, 51, 98, 68], label: "Старые сани",
        visible: g => g.s.flags.tickFixed,
        click: g => {
          if (g.s.flags.normandy) {
            g.say([{ who: null, text: "Сани «Нормандия». Капитана нигде не видно, записка на месте." }]);
            return;
          }
          g.s.flags.normandy = true;
          g.addRes("coin", 2);
          g.unlockAch("normandy");
          g.say([
            { who: null, text: "На борту саней облупившимися буквами выведено: «НОРМАНДИЯ». Под сиденьем — записка и две монеты." },
            { who: null, text: "«Ушёл спасать галактику. Вернусь к Новому году. Сани не трогать. — Капитан»" },
            { who: "tick", text: "Не трогать — значит не трогать. А монеты, думаю, он оставил на чай." },
          ]);
        },
      },
    ],
  },

  forest: {
    title: "Заснеженный лес",
    bg: "assets/bg/forest.webp",
    hotspots: [
      {
        id: "kenshi_note", x: 40, y: 70, label: "Записка на палке", sprite: { src: "assets/sprites/note_stick.webp", h: 15, still: true },
        click: g => {
          g.s.flags.egg_kenshi = true; checkEggs(g);
          g.say([
            { who: null, text: "К палке привязана записка, нацарапанная углём: «ОТДАЙ ЕДУ. ПОЖАЛУЙСТА. МЫ ОЧЕНЬ ГОЛОДНЫЕ. — Голодные бандиты»." },
            { who: "tick", text: "Голодные бандиты? В нашем лесу? По-моему, они заблудились. Очень, очень далеко заблудились." },
          ]);
        },
      },
      {
        id: "ice", x: 24, y: 84, area: [12, 78, 45, 98], label: "Ледяная тропа",
        visible: g => !g.s.flags.iceSolved,
        click: g => g.openIce(),
      },
      {
        id: "hare", x: 12, y: 74, label: "Заяц-почтальон", sprite: { src: "assets/chars/hare_full.webp", h: 23 },
        click: g => hareTalk(g),
        use: { letter: g => hareTalk(g) },
      },
      { id: "letter1", x: 33, y: 51, label: "Письмо", icon: "assets/icons/letter.webp",
        visible: g => g.s.flags.hareAsked && !g.s.picked.letter1, click: g => pickLetter(g, "letter1") },
      { id: "letter2", x: 63, y: 57, label: "Письмо", icon: "assets/icons/letter.webp",
        visible: g => g.s.flags.hareAsked && !g.s.picked.letter2, click: g => pickLetter(g, "letter2") },
      { id: "letter3", x: 93, y: 73, label: "Письмо", icon: "assets/icons/letter.webp",
        visible: g => g.s.flags.hareAsked && !g.s.picked.letter3, click: g => pickLetter(g, "letter3") },
      {
        id: "sus_squirrel", x: 38, y: 85, label: "Белка", sprite: { src: "assets/chars/squirrel.webp", h: 13 },
        visible: g => !g.s.flags.tracksSolved, click: g => g.openLogic(),
      },
      {
        id: "sus_magpie", x: 55, y: 71, label: "Сорока", sprite: { src: "assets/chars/magpie.webp", h: 11 },
        visible: g => !g.s.flags.tracksSolved, click: g => g.openLogic(),
      },
      {
        id: "sus_hedgehog", x: 66, y: 87, label: "Ёж", sprite: { src: "assets/chars/hedgehog.webp", h: 11 },
        visible: g => !g.s.flags.tracksSolved, click: g => g.openLogic(),
      },
      {
        id: "tracks", x: 55, y: 77, area: [49, 69, 62, 83], deco: "tracks", label: "Следы на снегу",
        visible: g => !g.s.flags.tracksSolved,
        click: g => g.openLogic(),
      },
      {
        id: "stick", x: 7, y: 83, label: "Палка", icon: "assets/icons/stick.webp",
        visible: g => !g.s.picked.stick,
        click: g => { g.s.picked.stick = true; g.giveItem("stick"); g.tickSay("Палка. Осталось найти камень — и это классический старт выживания."); },
      },
      {
        id: "line", x: 73, y: 82, label: "Моток лески", icon: "assets/icons/line.webp",
        visible: g => !g.s.picked.line,
        click: g => { g.s.picked.line = true; g.giveItem("line"); },
      },
      {
        id: "hollow", x: 81, y: 41, area: [77, 33, 87, 60], label: "Тёмное дупло", kind: "locked",
        visible: g => !g.s.picked.hollow,
        click: g => {
          if (!g.hasItem("lantern")) {
            g.say([{ who: "tick", text: "Там что-то есть, но темно, как в кармане у Вьюги. Без фонаря я туда не полезу. И тебе не советую." }]);
            return;
          }
          g.s.picked.hollow = true;
          g.addRes("coin", 3);
          g.refresh();
          g.say([{ who: null, text: "Фонарь выхватывает из темноты беличий тайник: орехи, пуговица и три золотые монеты." }]);
        },
      },
    ],
  },

  lake: {
    title: "Замёрзшее озеро",
    bg: "assets/bg/lake.webp",
    hotspots: [
      {
        id: "walrus", x: 89, y: 88, label: "Морж-рыбак", sprite: { src: "assets/chars/walrus_full.webp", h: 24 },
        click: g => {
          if (g.s.flags.walrusDone) {
            g.say([{ who: "walrus", text: "Клюёт! Впервые за сорок лет клюёт под Новый год. Спасибо, экспедиция." }]);
            return;
          }
          g.s.flags.walrusMet = true;
          g.say([
            { who: "walrus", text: "Сорок лет рыбачу на этом озере. А нынче Вьюга унесла удочку. Сижу, смотрю в лунку. Лунка смотрит на меня." },
            { who: "walrus", text: "Мой род правит этой прорубью двенадцать поколений. Претензий на неё не принимаю." },
            { who: "walrus", text: "Будет удочка — будет и разговор. У меня тут кое-что завалялось, тебе пригодится." },
          ]);
        },
        use: {
          rod: g => {
            g.takeItem("rod");
            g.s.flags.walrusDone = true;
            g.addRes("gear", 1);
            g.say([
              { who: "walrus", text: "Вот это вещь! Палка, леска… Простота — сестра рыбалки." },
              { who: "walrus", text: "Держи. Выудил на прошлой неделе — блестит, а мне ни к чему." },
            ]);
          },
        },
      },
      {
        id: "machine", x: 25, y: 58, area: [5, 32, 40, 82], label: "Вмёрзший механизм",
        click: g => {
          if (g.s.flags.gearsSolved) { g.say([{ who: "tick", text: "Механизм крутится и тихо поскрипывает. Звучит как музыка. Ну, почти." }]); return; }
          g.openGears();
        },
      },
      {
        id: "sluice", x: 44.5, y: 32, area: [41, 26, 49, 39], label: "Терминал шлюза",
        click: g => {
          if (g.s.flags.sluiceOpen) { g.say([{ who: "tick", text: "Шлюз открыт, терминал мирно мигает. Мы его победили — по-хорошему или по-плохому." }]); return; }
          g.openTerminal();
        },
      },
      {
        id: "msg_lake", x: 42, y: 84, label: "Надпись на льду", kind: "msg", deco: "msg", msgText: "Впереди сундук",
        click: g => eldenMsg(g, "Впереди сундук", 862),
      },
      {
        id: "chest", x: 55, y: 71, label: "Тень подо льдом", icon: "assets/icons/starmap.webp",
        visible: g => g.hasItem("starmap") && !g.s.picked.chest,
        click: g => {
          g.s.picked.chest = true;
          g.sfx("ice");
          g.addRes("coin", 3);
          g.giveItem("key_half_1");
          g.say([
            { who: null, text: "Звёздная карта светится над этим местом. Подо льдом — сундучок. Коньки отлично подходят, чтобы проломить лёд." },
            { who: null, text: "Внутри — три монеты и половинка старинного латунного ключа со снежинкой." },
            { who: "tick", text: "Половинка ключа… Где-то должна быть вторая. И я, кажется, знаю, какой замок она открывает." },
          ]);
          checkPerfect(g);
        },
      },
      { id: "scrap1", x: 72, y: 78, label: "Обрывок бумаги", icon: "assets/icons/code_scrap.webp",
        visible: g => !g.s.picked.scrap1, click: g => pickScrap(g, "scrap1") },
      { id: "scrap2", x: 6, y: 47, label: "Обрывок бумаги", icon: "assets/icons/code_scrap.webp",
        visible: g => !g.s.picked.scrap2, click: g => pickScrap(g, "scrap2") },
      { id: "scrap3", x: 73, y: 46, label: "Обрывок бумаги", icon: "assets/icons/code_scrap.webp",
        visible: g => !g.s.picked.scrap3, click: g => pickScrap(g, "scrap3") },
    ],
  },

  cave: {
    title: "Тёмная пещера",
    bg: "assets/bg/cave.webp",
    hotspots: [
      {
        id: "mirrors", x: 58, y: 52, area: [42, 42, 74, 80], label: "Ледяные зеркала",
        click: g => {
          if (g.s.flags.mirrorsSolved) { g.say([{ who: "tick", text: "Луч фонаря всё ещё пляшет по зеркалам. Красиво — хоть открытку рисуй." }]); return; }
          g.openMirrors();
        },
      },
      {
        id: "paintings", x: 12, y: 38, area: [2, 20, 22, 62], label: "Наскальная надпись",
        click: g => {
          if (g.s.flags.cipherSolved) { g.say([{ who: "tick", text: "«Звезда». Древние жители явно знали, чем закончится эта история." }]); return; }
          g.openAnswer(g.s.hard ? CIPHER_HARD : CIPHER);
        },
      },
      {
        id: "passage", x: 88, y: 55, area: [84, 40, 96, 74], label: "Трещина в стене", icon: "assets/icons/starmap.webp",
        visible: g => g.hasItem("starmap") && !g.s.picked.passage,
        click: g => {
          g.s.picked.passage = true;
          g.addRes("coin", 2);
          g.giveItem("key_half_2");
          g.say([
            { who: null, text: "На звёздной карте здесь мерцает точка. За трещиной — узкий проход и ниша, где Вьюга спрятала свои трофеи." },
            { who: null, text: "Две монеты и половинка латунного ключа — та, что с бородкой." },
            { who: "tick", text: "Хватай и уходим, синий портал вот-вот закроется! …А, нет. Это просто лёд синим блестит. Всё равно пошли." },
          ]);
          checkPerfect(g);
        },
      },
      {
        id: "guard", x: 40, y: 47, area: [33, 38, 41, 56], deco: "eyes", label: "Голос из темноты", kind: "npc",
        click: g => gothicGuard(g),
      },
      {
        id: "echo", x: 26, y: 30, area: [22, 15, 32, 42], label: "Гулкий тоннель", kind: "npc",
        click: g => {
          if (g.s.flags.echoSolved) { g.say([{ who: null, text: "Из тоннеля доносится довольное: «…сибо… сибо…»" }]); return; }
          g.openAnswer(g.s.hard ? ECHO_HARD : ECHO);
        },
      },
    ],
  },
  peak: {
    title: "Вершина",
    bg: "assets/bg/peak.webp",
    hotspots: [
      {
        id: "msg_peak", x: 30, y: 80, label: "Надпись на снегу", kind: "msg", deco: "msg", msgText: "Впереди объятия",
        click: g => eldenMsg(g, "Впереди объятия", 2024),
      },
      {
        id: "vyuga", x: 50, y: 30, area: [36, 8, 62, 60], label: "Вьюга", kind: "npc",
        visible: g => !g.s.ending,
        click: g => vyugaTalk(g),
      },
    ],
  },

  factory: {
    title: "Фабрика игрушек",
    bg: "assets/bg/factory.webp",
    hotspots: [
      {
        id: "factory_term", x: 51, y: 42, area: [37, 29, 62, 80], label: "Главный терминал",
        click: g => {
          if (g.s.built.factory) { g.say([{ who: "tick", text: "Конвейеры гудят, игрушки едут. Фабрика снова работает." }]); return; }
          g.openFactoryHack();
        },
      },
    ],
  },
};

/* ─────────────── Сюжетные функции ─────────────── */

function hareTalk(g) {
  const f = g.s.flags;
  if (f.hareDone) {
    g.say([{ who: "hare", text: "Все письма на месте. Теперь бы ещё понять, куда их нести…" }]);
    return;
  }
  if (!f.hareAsked) {
    f.hareAsked = true;
    g.refresh();
    g.say([
      { who: "hare", text: "Ой! Простите, я весь на нервах. Вьюга налетела и разметала письма из моей сумки!" },
      { who: "hare", text: "Их было три. Они где-то здесь, в лесу. Без них мне в деревне лучше не показываться. Поможете?" },
      { who: "hare", text: "Только… вы читать-то умеете? В этих краях, знаете ли, не каждый умеет." },
    ]);
    return;
  }
  const found = ["letter1", "letter2", "letter3"].filter(k => g.s.picked[k]).length;
  if (found < 3) {
    g.say([{ who: "hare", text: `Нашли ${found} из трёх. Остальные где-то неподалёку — Вьюга далеко не уносит, она ленивая.` }]);
    return;
  }
  g.say([
    { who: "hare", text: "Все три! Вы меня спасли." },
    { who: "tick", text: "Странно. На конвертах нет ни адреса, ни имени. Только печать-снежинка." },
    {
      who: null, text: "Что сделать с письмами?",
      choices: [
        { text: "«Можно, я прочитаю одно? Вдруг поймём, куда их нести»", then: g => readLetter(g) },
        { text: "«Вот ваши письма. Чужое я читать не буду»", then: g => returnLetters(g) },
      ],
    },
  ]);
}

function pickLetter(g, key) {
  g.s.picked[key] = true;
  const found = ["letter1", "letter2", "letter3"].filter(k => g.s.picked[k]).length;
  if (found === 1) g.giveItem("letter", { silent: true });
  g.sfx("pickup");
  g.toast(`Письмо ${found} из 3`, ITEMS.letter.icon);
  g.refresh();
}

function readLetter(g) {
  g.takeItem("letter");
  g.s.flags.hareDone = true;
  g.s.flags.readLetter = true;
  g.unlockAch("curious");
  g.addRes("crystal", 1);
  g.queueVyuga("letters_read");
  g.say([
    { who: null, html: `<span class="letter">«Дорогие жители Огонька! Каждый год я смотрю на ваш праздник с вершины горы. Огни, музыка, смех… Может быть, в этом году вы позовёте и меня? — В.»</span>` },
    { who: "hare", text: "Это… это письма с вершины. Они приходят каждую зиму, а я так и не узнал, от кого." },
    { who: "hare", text: "Держите, нашёл, пока искал письма. Вам нужнее." },
  ]);
}

function returnLetters(g) {
  g.takeItem("letter");
  g.s.flags.hareDone = true;
  g.s.flags.hareToy = true;
  giveToys(g, ["hare"]);
  g.unlockAch("tactful");
  g.addRes("crystal", 1);
  g.queueVyuga("letters_kept");
  g.say([
    { who: "hare", text: "Редкая порядочность в наши метельные дни!" },
    { who: "hare", text: "Держите кристалл — нашёл, пока искал письма. И вот, сам вырезал: игрушка на ёлку. Повесите, когда ёлка засияет." },
  ]);
}

/* Подсказки Тика — по текущему состоянию, от первого невыполненного шага */
function getHint(g) {
  const s = g.s, f = s.flags;
  if (!f.tickFixed) {
    if (!g.hasItem("tick_gear")) return "Тик пока молчит. Осмотри снег на площади: там что-то блестит.";
    return "Перетащи шестерёнку из инвентаря на совёнка. Или выбери её щелчком, а потом нажми на него.";
  }
  if (!s.built.snowman) {
    if (s.res.crystal >= 3) return "Три кристалла есть! Возвращайся в деревню и нажми на Домик снеговика.";
    if (s.scene !== "forest") return "Кристаллы — в Заснеженном лесу. Открой карту справа вверху.";
    const left = [];
    if (!f.iceSolved) left.push("ледяная тропа у ручья");
    if (!f.hareDone) left.push(f.hareAsked ? "письма Зайца — ищи конверты по лесу" : "Заяц-почтальон слева, у ели");
    if (!f.tracksSolved) left.push("следы на снегу у ручья");
    return "Кристаллы ещё здесь: " + left.join("; ") + ".";
  }
  if (!s.built.workshop) {
    if (s.res.gear >= 3) return "Три шестерёнки есть! Возвращайся в деревню и почини Мастерскую подарков.";
    if (!f.lakeVisited || s.scene !== "lake") return "Шестерёнки ждут на Замёрзшем озере. Открой карту.";
    const left = [];
    if (!f.gearsSolved) left.push("вмёрзший механизм слева — поверни валы, чтобы вращение дошло до колеса");
    if (!f.walrusDone) {
      if (g.hasItem("rod")) left.push("отдай удочку Моржу: перетащи её на него");
      else if (g.hasItem("stick") && g.hasItem("line")) left.push("Моржу нужна удочка: перетащи палку на леску в инвентаре");
      else left.push("Моржу нужна удочка — палка и леска лежат в лесу");
    }
    if (!f.sluiceOpen) {
      const n = ["scrap1", "scrap2", "scrap3"].filter(k => s.picked[k]).length;
      left.push(n < 3 ? `терминал шлюза: найди обрывки с подсказками (${n} из 3) — или попробуй взлом` : "терминал шлюза: все подсказки собраны, код — три цифры");
    }
    return "На озере осталось: " + left.join("; ") + ".";
  }
  if (!s.built.observatory) {
    if (s.res.dust >= 3) return "Три горсти звёздной пыли! Возвращайся в деревню и почини Обсерваторию.";
    if (s.scene !== "cave") return (!s.picked.hollow ? "С фонарём можно заглянуть в тёмное дупло в лесу — там монеты. А звёздная пыль ждёт в Тёмной пещере." : "Звёздная пыль ждёт в Тёмной пещере. Открой карту.");
    const left = [];
    if (!f.mirrorsSolved) left.push("ледяные зеркала — поворачивай их, чтобы луч фонаря дошёл до кристалла на постаменте");
    if (!f.cipherSolved) left.push("надпись на стене слева — часть знаков стёрлась, но слово угадывается");
    if (!f.echoSolved) left.push("гулкий тоннель — Эхо повторяет только окончания, прислушайся к ним");
    return "В пещере осталось: " + left.join("; ") + ".";
  }
  if (!g.hasItem("starmap")) return "Нажми на Обсерваторию и найди в телескоп созвездие Путеводной Звезды.";
  if (!s.ending) {
    const extra = [];
    if (!s.picked.hollow) extra.push("тёмное дупло в лесу");
    if (!s.picked.chest) extra.push("тень подо льдом на озере");
    if (!s.picked.passage) extra.push("трещина в стене пещеры");
    if (g.hasItem("key_half_1") && g.hasItem("key_half_2")) extra.push("две половинки ключа — соедини их в инвентаре");
    if (g.hasItem("key")) extra.push("ключ: перетащи его на Фабрику игрушек");
    if (s.flags.factoryOpen && !s.built.factory) extra.push("Фабрика: взломай главный терминал");
    return "Путь на Вершину открыт — там ждёт Вьюга." + (extra.length ? " А по желанию: " + extra.join("; ") + "." : "");
  }
  return "Всё сделано! Можно ещё поукрашать ёлку: нажми на неё на площади.";
}

/* Головоломка «Следы на снегу» */
const LOGIC = {
  title: "Следы на снегу",
  lead: "Здесь лежал кристалл — осталась только ямка в снегу и три цепочки следов: беличьи, сорочьи и ежиные. Все трое сидят неподалёку и уверяют, что они ни при чём.",
  statements: [
    { who: "Белка",  img: "assets/chars/squirrel.webp", text: "«Я кристалл не брала»." },
    { who: "Сорока", img: "assets/chars/magpie.webp",   text: "«Его взял Ёж»." },
    { who: "Ёж",     img: "assets/chars/hedgehog.webp", text: "«Сорока врёт»." },
  ],
  rule: "Тик: «Я эту троицу знаю: правду из них сегодня говорит только один». Кто унёс кристалл?",
  options: ["Белка", "Сорока", "Ёж"],
  answer: "Белка",
  after: [
    { who: "squirrel", text: "(смущённо) Он так красиво блестел… Я хотела повесить его в дупле вместо ёлочной игрушки. Забирайте." },
    { who: "hedgehog", text: "Я же говорил. Я всегда говорю правду. Это даже немного утомительно." },
    { who: "magpie", text: "Ну ошиблась, с кем не бывает. Зато какая была версия!" },
    { who: "tick", text: "Правду, выходит, говорил Ёж. Кто бы мог подумать." },
  ],
  wrong: {
    "Сорока": "Если вор — Сорока, то правду говорят и Белка, и Ёж. Двое правдивых — не сходится.",
    "Ёж":     "Если вор — Ёж, то правду говорят и Белка, и Сорока. Двое правдивых — не сходится.",
  },
};

/* Что происходит после починки здания */
/* Голос Вьюги в ключевые моменты (один раз каждый) */
const VYUGA_MOMENTS = {
  repair1: [
    { who: "vyuga", text: "Чините? Чините. Я всё равно вернусь — к утру всё занесёт." },
    { who: "tick", text: "Это… была она? Голос будто из-под снега." },
  ],
  letters_read: [
    { who: "vyuga", text: "Прочитали, значит. Ну и что. Всё равно никто никогда не отвечает." },
    { who: "tick", text: "Мне показалось, или ей… грустно?" },
  ],
  letters_kept: [
    { who: "vyuga", text: "Даже не открыли. Как всегда." },
    { who: "tick", text: "Мне показалось, или ей… грустно?" },
  ],
  cave: [
    { who: "vyuga", text: "Темно? Привыкайте. У меня на вершине всегда так." },
    { who: "tick", text: "Фонарь мигнул… Держись ко мне поближе. То есть это я к тебе. В общем, держимся вместе." },
  ],
  lake: [
    { who: "vyuga", text: "Шлюз открыли. Лёд всё помнит. И я помню — каждый ваш праздник без меня." },
  ],
  starmap: [
    { who: "vyuga", text: "Ищете дорогу ко мне? Не надо. Наверху холодно… и одиноко." },
    { who: "tick", text: "Слышал? «Одиноко». Запомним это." },
  ],
};

function onBuilt(g, id) {
  if (Object.keys(g.s.built).filter(k => k !== "tree").length === 1) g.queueVyuga("repair1");
  if (id === "snowman") {
    g.giveItem("skates");
    g.say([
      { who: "plombir", text: "Хм. Крыша на месте. Стены на месте. Морковка… на месте! Ладно, признаю: неплохо." },
      { who: "plombir", text: "Я Пломбир. Я не просил, чтобы меня спасали. Но… спасибо." },
      { who: "plombir", text: "Держи, мои старые коньки. Мне они без надобности: у меня, видишь ли, нет ног. А по озеру без них не пройти." },
      { who: "tick", text: "Коньки! На карте открылось Замёрзшее озеро." },
    ]);
    return;
  }
  if (id === "workshop") {
    g.giveItem("lantern");
    g.say([
      { who: "master", text: "Мои станки! Мои верстаки! Эх, экспедиция, вы не представляете, как я соскучился по запаху стружки." },
      { who: "master", text: "Я Мастер. Делаю подарки для всей деревни — когда мне не мешают метели." },
      { who: "master", text: "Вот, собрал вам из старых запасов. Фонарь — пригодится там, куда луна не заглядывает." },
      { who: "tick", text: "Фонарь! Теперь откроется Тёмная пещера. И, кстати, помнишь тёмное дупло в лесу? Самое время туда заглянуть." },
    ]);
    return;
  }
  if (id === "observatory") {
    g.say([
      { who: "tick", text: "Обсерватория! Я тут когда-то протирал линзы. И подглядывал за звёздами — исключительно в научных целях." },
      { who: "tick", text: "На старых картах путь на вершину отмечен созвездием Путеводной Звезды. Найдём его в телескоп — будет и дорога." },
    ], () => g.openConstellation());
    return;
  }
  g.say([{ who: "tick", text: `${BUILDINGS[id].name} снова как новенькая! Деревня оживает.` }]);
}

/* ─────────────── Озеро ─────────────── */

/* Обрывки с подсказками к коду шлюза. Ответ — 042 (единственный, проверено перебором). */
const SCRAPS = {
  scrap1: ["682 — одна цифра верна и стоит на своём месте", "614 — одна цифра верна, но не на своём месте"],
  scrap2: ["206 — две цифры верны, но обе не на своих местах", "738 — ни одной верной цифры"],
  scrap3: ["780 — одна цифра верна, но не на своём месте"],
};
const SLUICE_CODE = "042";

function pickScrap(g, key) {
  g.s.picked[key] = true;
  const n = ["scrap1", "scrap2", "scrap3"].filter(k => g.s.picked[k]).length;
  if (n === 1) g.giveItem("code_scrap", { silent: true });
  g.toast(`Обрывок кода ${n} из 3`, ITEMS.code_scrap.icon); g.sfx("pickup");
  g.refresh();
  g.say([
    { who: null, html: `Обрывок ${n} из 3. Чьим-то аккуратным почерком:<span class="letter">${(g.s.hard ? SCRAPS_HARD : SCRAPS)[key].join("<br>")}</span>` },
    ...(n === 1 ? [{ who: "tick", text: "Похоже на подсказки к коду. Все найденные обрывки будут видны в терминале шлюза." }] : []),
  ]);
}

/* Механизм: поверни валы так, чтобы вращение дошло от рукояти (слева) до большого колеса (справа).
   Типы: I — прямой вал, L — угол, T — тройник. rot — поворот по часовой стрелке (×90°). */
const GEAR_LEVEL = {
  w: 5, h: 4,
  src: { x: 0, y: 1 },   // рукоять слева от клетки (0,1)
  dst: { x: 4, y: 2 },   // колесо справа от клетки (4,2)
  tiles: [
    // y = 0
    ["L", 2], ["L", 3], ["I", 0], ["L", 0], ["T", 1],
    // y = 1
    ["I", 0], ["L", 1], ["T", 2], ["I", 1], ["L", 2],
    // y = 2
    ["T", 3], ["I", 0], ["L", 1], ["L", 2], ["I", 0],
    // y = 3
    ["L", 1], ["T", 0], ["I", 1], ["L", 3], ["T", 2],
  ],
};

function onLakeReward(g, kind) {
  if (kind === "gears") {
    g.s.flags.gearsSolved = true;
    g.addRes("gear", 1);
    g.say([
      { who: null, text: "Валы сцепляются, лёд трескается, и большое колесо со скрипом проворачивается. Из ступицы выпадает блестящая шестерёнка." },
      { who: "tick", text: "Классическая механика. Обожаю. Если бы у меня было сердце, оно бы сейчас тикало чаще." },
    ]);
  } else {
    g.s.flags.sluiceOpen = true;
    g.queueVyuga("lake");
    if (g.hasItem("code_scrap")) g.takeItem("code_scrap");
    g.addRes("gear", 1);
    g.say([
      { who: null, text: "Терминал мигает зелёным, створки шлюза со стоном расходятся. В желобе застряла шестерёнка." },
      { who: "tick", text: kind === "hack" ? "Взлом без единого выстрела. Где-то в далёком будущем один человек с аугментациями гордится тобой." : "Код с первой попытки — ну, с какой-то попытки. Логика победила." },
    ]);
  }
}

/* ─────────────── Пещера ─────────────── */

/* Зеркала: луч фонаря входит слева в ряд src и идёт вправо. M — зеркало (поворачивается щелчком),
   # — ледяная глыба, T — кристалл. Решение (единственное по сути): см. MIRROR_LEVEL.solution. */
const MIRROR_LEVEL = {
  grid: [
    "M...M#M",
    "...T...",
    "M..M..#",
    "....M.#",
    "#......",
  ],
  srcRow: 3,
  start: { "0,0": "\\", "4,0": "/", "6,0": "/", "0,2": "/", "3,2": "\\", "4,3": "\\" },
  // solution: { "0,0": "/", "4,0": "\\", "0,2": "\\", "3,2": "/", "4,3": "/" }
};

const CIPHER = {
  flag: "cipherSolved", ach: null,
  title: "Наскальная надпись",
  lead: "Древние жители Огонька оставили надпись. Рядом выбит ключ — но время стёрло часть знаков.",
  html: `<div class="runes"><div class="rune-msg">ᛉ ᚹ ᛖ ᛉ ᛞ ᚨ</div>
    <div class="rune-key">${[["ᛉ","З"],["ᚹ","В"],["ᛞ","Д"],["ᛚ","Л"],["ᛊ","С"],["ᛏ","Т"],["ᚾ","Н"],["ᛟ","О"]].map(([r,l]) => `<span><b>${r}</b> = ${l}</span>`).join("")}
    <span class="worn"><b>ᛖ</b> = ?</span><span class="worn"><b>ᚨ</b> = ?</span></div></div>`,
  prompt: "Что здесь написано?",
  answers: ["звезда", "звёзда"],
  wrong: "Тик: Не сходится. Подставь известные буквы — а недостающие подскажет смысл.",
  reward: g => {
    g.addRes("dust", 1);
    g.say([
      { who: null, text: "Под надписью со щелчком отходит каменная плитка. В нише — склянка звёздной пыли." },
      { who: "tick", text: "«Звезда». Древние жители явно знали, чем закончится эта история." },
    ]);
  },
};

const ECHO = {
  flag: "echoSolved", ach: null,
  title: "Гулкий тоннель",
  lead: "Тик крикнул в тоннель «Эй!», и Эхо ответило загадкой. Беда в том, что Эхо повторяет только окончания.",
  html: `<div class="echo">
    <div class="echo-line">«Я живу там, где никто не говорит…» <i>…рит… рит…</i></div>
    <div class="echo-line">«Меня легко нарушить, но нельзя потрогать…» <i>…гать… гать…</i></div>
    <div class="echo-line">«Стоит назвать меня — и меня уже нет…» <i>…нет… нет…</i></div>
    <div class="echo-line">«Кто я?» <i>…на… на… на…</i></div></div>`,
  prompt: "Ответь Эху:",
  answers: ["тишина", "молчание", "безмолвие"],
  wrong: "Эхо: …нет… нет… нет…",
  reward: g => {
    g.addRes("dust", 1);
    g.say([
      { who: null, text: "«…ши-на… на… на…» — довольно повторяет Эхо. С потолка тоннеля осыпается мерцающая пыль." },
      { who: "tick", text: "Ты только что сказал «тишина» — и тишины не стало. Эхо обожает эту шутку. Ей тут одиноко." },
    ]);
  },
};

function onMirrorsSolved(g) {
  g.s.flags.mirrorsSolved = true;
  g.addRes("dust", 1);
  g.say([
    { who: null, text: "Луч, отразившись от пяти зеркал, ударяет в кристалл на постаменте. Тот вспыхивает — и рассыпается звёздной пылью." },
    { who: "tick", text: "Физика! Угол падения равен углу отражения. Записываю в мемуары." },
  ]);
}

/* Созвездие Путеводной Звезды: найти 5 звёзд и соединить их пентаграммой. */
const CONSTELLATION = {
  // координаты в процентах поля 1000×600
  stars: [
    [696, 181], [790, 330], [676, 466], [513, 399], [525, 224],   // 0–4: Путеводная Звезда (повёрнута)
    [288, 141], [428, 266], [362, 417], [204, 413], [170, 239],   // кривой «двойник»
    [844, 249], [876, 86], [692, 277], [189, 117], [61, 547], [65, 157], [381, 542],
  ],
  edges: [[0, 2], [2, 4], [4, 1], [1, 3], [3, 0]],
};

function onConstellationSolved(g) {
  g.s.flags.constellation = true;
  g.giveItem("starmap");
  g.queueVyuga("starmap");
  g.say([
    { who: null, text: "Пять звёзд вспыхивают одна за другой, и на пергаменте под телескопом проступает карта: тропа от деревни к самой вершине." },
    { who: "tick", text: "Путь на вершину открыт! А ещё карта светится в местах, где Вьюга что-то спрятала. Секреты, мой любимый жанр." },
  ]);
}

/* ─────────────── Игрушки для ёлки ─────────────── */

const TOYS = {
  ball_red:    { name: "Красный шар",        icon: "assets/toys/ball_red.webp",    from: "base" },
  ball_teal:   { name: "Шар со снежинкой",   icon: "assets/toys/ball_teal.webp",   from: "base" },
  bell:        { name: "Колокольчик",        icon: "assets/toys/bell.webp",        from: "base" },
  icicle:      { name: "Сосулька",           icon: "assets/toys/icicle.webp",      from: "base" },
  gingerbread: { name: "Пряничная звезда",   icon: "assets/toys/gingerbread.webp", from: "base" },
  glass_house: { name: "Стеклянный домик",   icon: "assets/toys/glass_house.webp", from: "base" },
  pinecone:    { name: "Золотая шишка",      icon: "assets/toys/pinecone.webp",    from: "base" },
  hare:        { name: "Деревянный заяц",    icon: "assets/toys/hare.webp",        from: "hare" },
  owl:         { name: "Стеклянная сова",    icon: "assets/toys/owl.webp",         from: "shop", price: 3 },
  fish:        { name: "Серебряная рыбка",   icon: "assets/toys/fish.webp",        from: "shop", price: 2 },
  fox:         { name: "Лисичка",            icon: "assets/toys/fox.webp",         from: "shop", price: 3 },
  lantern:     { name: "Фонарик",            icon: "assets/toys/lantern.webp",     from: "shop", price: 2 },
  snowman:     { name: "Снеговик",           icon: "assets/toys/snowman.webp",     from: "factory" },
  gear:        { name: "Латунная шестерёнка",icon: "assets/toys/gear.webp",        from: "factory" },
  crystal:     { name: "Ледяной кристалл",   icon: "assets/toys/crystal.webp",     from: "factory" },
  snowflake:   { name: "Снежинка Вьюги",     icon: "assets/toys/snowflake.webp",   from: "vyuga" },
  globe:       { name: "Снежный шар",        icon: "assets/toys/globe.webp",       from: "flakes" },
};

/* Тайные снежинки: 10 штук по всем локациям, без маркеров. x/y — в процентах сцены. */
const SNOWFLAKES = [
  { id: "v1", scene: "village", x: 7,  y: 40 },   // на крыше лавки
  { id: "v2", scene: "village", x: 94, y: 31 },   // в ветвях большой ели справа
  { id: "f1", scene: "forest",  x: 74, y: 16 },   // на ветке у луны
  { id: "f2", scene: "forest",  x: 66, y: 44 },   // на нижней лапе ёлки у ручья
  { id: "l1", scene: "lake",    x: 61, y: 47 },   // на опоре моста
  { id: "l2", scene: "lake",    x: 82, y: 45 },   // под коньком избушки
  { id: "c1", scene: "cave",    x: 70, y: 28 },   // среди кристаллов под сводом
  { id: "c2", scene: "cave",    x: 5,  y: 68 },   // в друзе кристаллов у входа
  { id: "p1", scene: "peak",    x: 14, y: 20 },   // среди созвездий
  { id: "w1", scene: "factory", x: 18, y: 36 },   // на заиндевевшем окне
];

const FLAKE_SVG = (() => {
  const arm = `<line x1="0" y1="0" x2="0" y2="-42"/><polyline points="-11,-27 0,-18 11,-27"/><polyline points="-8,-39 0,-31 8,-39"/>`;
  const arms = [0, 60, 120, 180, 240, 300].map(a => `<g transform="rotate(${a})">${arm}</g>`).join("");
  return `<svg viewBox="-50 -50 100 100" xmlns="http://www.w3.org/2000/svg"><g fill="none" stroke="#eaf6ff" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round">${arms}</g><circle r="7" fill="#d6efff"/></svg>`;
})();
const FLAKE_ICON = "data:image/svg+xml," + encodeURIComponent(FLAKE_SVG);

function onSnowflake(g, n) {
  const total = SNOWFLAKES.length;
  if (n === total) {
    g.say([
      { who: null, text: "Десятая снежинка ложится к остальным — и все они вдруг слипаются в звонкий стеклянный шар. Внутри идёт снег над крошечной деревней." },
      { who: "tick", text: "Снежный шар! Говорят, Вьюга делает такой раз в сто лет — для того, кто нашёл всё, что она обронила." },
      { who: "tick", text: "Ему самое место на ёлке." },
    ], () => { g.giveToys(["globe"]); g.unlockAch("flakes"); });
    return;
  }
  if (g.s.flags.tickFixed && !g.s.flags.flakeTalk) {
    g.s.flags.flakeTalk = true;
    g.say([
      n === 1 ? { who: null, text: "Снежинка не тает в ладони — она тёплая и тихо светится." }
              : { who: null, text: `Ещё одна светящаяся снежинка. Теперь их у тебя ${n}.` },
      { who: "tick", text: "Искорка Вьюги! Она роняет их, когда кружит над округой. Говорят, всего их десять." },
      { who: "tick", text: "Соберёшь все — посмотрим, что получится. Только чур искать самому: я тут не помощник." },
    ]);
    return;
  }
  if (n === 1) {
    g.say([{ who: null, text: "Снежинка не тает в ладони — она тёплая и тихо светится. Кажется, где-то есть и другие." }]);
    return;
  }
  g.toast(`Тайная снежинка · <b>${n} из ${total}</b>`, FLAKE_ICON);
}

/* ─────────────── Хардкор: другие условия задач для второго прохождения ─────────────── */
/* Ледяная тропа 8×6, оптимум — 15 ходов: URURDLDRULULULD */
const ICE_LEVEL_HARD = [
  ".#....#.",
  "#.......",
  "..C..#..",
  "#.#....#",
  "..#.#...",
  "S..#....",
];
const ICE_BEST = 10, ICE_BEST_HARD = 15;

const LOGIC_HARD = {
  title: "Следы на снегу",
  lead: "Здесь лежал кристалл — осталась только ямка в снегу и три цепочки следов: беличьи, сорочьи и ежиные. Все трое сидят неподалёку и наперебой рассказывают свои версии.",
  statements: [
    { who: "Белка",  img: "assets/chars/squirrel.webp", text: "«Я кристалл не брала»." },
    { who: "Сорока", img: "assets/chars/magpie.webp",   text: "«Белка врёт»." },
    { who: "Ёж",     img: "assets/chars/hedgehog.webp", text: "«Кристалл унесла Сорока»." },
  ],
  rule: "Тик: «Сегодня эта троица на редкость честная: врёт только один». Кто унёс кристалл?",
  options: ["Белка", "Сорока", "Ёж"],
  answer: "Сорока",
  wrong: {
    "Белка": "Если вор — Белка, то врут сразу двое: сама Белка и Ёж. А врёт только один — не сходится.",
    "Ёж":    "Если вор — Ёж, то врут сразу двое: Сорока и сам Ёж. А врёт только один — не сходится.",
  },
  after: [
    { who: "magpie", text: "(отводя глаза) Ну блестел же! Сороки не могут пройти мимо блестящего — это научный факт. Забирайте." },
    { who: "squirrel", text: "Я же говорила, что не брала. Хоть бы раз поверили сразу." },
    { who: "hedgehog", text: "Я видел, как она его тащила. Я всегда всё вижу. Это даже немного утомительно." },
    { who: "tick", text: "Сорока! Кто бы мог подумать. Хотя… все могли подумать." },
  ],
};

/* Механизм 6×5: путь от рукояти до колеса — 14 валов */
const GEAR_LEVEL_HARD = {
  w: 6, h: 5,
  src: { x: 0, y: 1 },
  dst: { x: 5, y: 3 },
  tiles: [
    ["T", 2], ["L", 1], ["T", 1], ["L", 2], ["L", 2], ["I", 2],
    ["I", 0], ["T", 2], ["I", 3], ["I", 2], ["L", 3], ["I", 2],
    ["T", 3], ["L", 2], ["L", 1], ["T", 3], ["I", 1], ["T", 0],
    ["L", 2], ["L", 2], ["T", 0], ["T", 2], ["T", 3], ["I", 3],
    ["L", 1], ["T", 2], ["L", 3], ["L", 1], ["T", 1], ["L", 1],
  ],
};

/* Шлюз: другой код и другие обрывки. Ответ однозначный. */
const SLUICE_CODE_HARD = "548";
const SCRAPS_HARD = {
  scrap1: ["610 — ни одной верной цифры", "924 — одна цифра верна, но не на своём месте"],
  scrap2: ["834 — две цифры верны, но обе не на своих местах", "352 — одна цифра верна, но не на своём месте"],
  scrap3: ["618 — одна цифра верна и стоит на своём месте"],
};
const HACK_TRIES = 8, HACK_TRIES_HARD = 6;
const FACTORY_TRIES = 10, FACTORY_TRIES_HARD = 8;

/* Зеркала 8×6: шесть зеркал на пути луча, решение единственное */
const MIRROR_LEVEL_HARD = {
  grid: [
    "M.M.....",
    "........",
    "MM..#..#",
    ".MMM.#..",
    "...M..#.",
    "#M..T...",
  ],
  srcRow: 2,
  start: { "0,0": "\\", "2,0": "/", "0,2": "/", "1,2": "/", "1,3": "\\", "2,3": "\\", "3,3": "\\", "3,4": "\\", "1,5": "\\" },
};

const CIPHER_HARD = {
  flag: "cipherSolved", ach: null,
  title: "Наскальная надпись",
  lead: "Древние жители Огонька оставили надпись. Рядом выбит ключ — но время стёрло часть знаков.",
  html: `<div class="runes"><div class="rune-msg">ᛈ ᛟ ᛚ ᚾ ᛟ ᚳ ᛁ</div>
    <div class="rune-key">${[["ᛈ","П"],["ᛉ","З"],["ᛚ","Л"],["ᛊ","С"],["ᚾ","Н"],["ᛏ","Т"],["ᛟ","О"],["ᚹ","В"]].map(([r,l]) => `<span><b>${r}</b> = ${l}</span>`).join("")}
    <span class="worn"><b>ᚳ</b> = ?</span><span class="worn"><b>ᛁ</b> = ?</span></div></div>`,
  prompt: "Что здесь написано?",
  answers: ["полночь"],
  wrong: "Не сходится. Подставь известные буквы — недостающие подскажет смысл.",
  reward: g => {
    g.addRes("dust", 1);
    g.say([
      { who: null, text: "Под надписью со щелчком отходит каменная плитка. В нише — склянка звёздной пыли." },
      { who: "tick", text: "«Полночь». Древние жители знали, когда всё решится. Нам бы их часы." },
    ]);
  },
};

const ECHO_HARD = {
  flag: "echoSolved", ach: null,
  title: "Гулкий тоннель",
  lead: "Тик крикнул в тоннель «Эй!», и Эхо ответило загадкой. Беда в том, что Эхо повторяет только окончания.",
  html: `<div class="echo">
    <div class="echo-line">«Меня не видно, зато слышно…» <i>…шно… шно…</i></div>
    <div class="echo-line">«Языка у меня нет, а я всё равно отвечаю…» <i>…чаю… чаю…</i></div>
    <div class="echo-line">«Зови меня — и я приду последним…» <i>…ним… ним…</i></div>
    <div class="echo-line">«Кто я?» <i>…хо… хо… хо…</i></div></div>`,
  prompt: "Ответь Эху:",
  answers: ["эхо", "отзвук", "отголосок"],
  wrong: "Эхо: …нет… нет… нет…",
  reward: g => {
    g.addRes("dust", 1);
    g.say([
      { who: null, text: "«…хо… хо… хо…» — довольно смеётся тоннель. С потолка осыпается мерцающая пыль." },
      { who: "tick", text: "Загадка была про неё саму. Эхо обожает поговорить о себе — больше ведь не с кем. Ей тут одиноко." },
    ]);
  },
};

/* Созвездие: тот же рисунок, но повёрнут иначе, и двойников больше */
const CONSTELLATION_HARD = {
  stars: [
    [767, 273], [832, 417], [715, 524], [577, 446], [609, 290],   // 0–4: Путеводная Звезда
    [301, 289], [168, 249], [188, 126], [303, 86], [391, 200],    // кривой двойник
    [370, 348], [488, 337], [595, 390], [487, 504], [382, 487],   // ещё один
    [137, 501], [748, 206], [780, 127], [585, 147], [77, 555],
    [661, 233], [346, 141], [501, 275],
  ],
  edges: [[0, 2], [2, 4], [4, 1], [1, 3], [3, 0]],
};

const HARD_NO_HINT = [
  "В хардкоре подсказок нет. Ты сам выбрал этот путь. Я просто сова.",
  "Подсказка? Ну уж нет. Мы договорились: всё сам.",
  "Я бы подсказал, но в этом режиме у меня заклинило шестерёнку вежливости.",
  "Смотри внимательнее. Это не подсказка, это совет на все случаи жизни.",
];

/* ─────────────── Дневник экспедиции (ведёт Тик) ───────────────
   when(g) — когда запись открывается; text — строка или функция от g. img — картинка, glyph — значок вместо картинки. */
const CODEX_CATS = [
  { id: "folk",   name: "Жители" },
  { id: "places", name: "Места" },
  { id: "vyuga",  name: "Вьюга" },
];
const CODEX = [
  /* Жители */
  { id: "tick", cat: "folk", title: "Тик", img: "assets/chars/tick.webp", pic: "assets/chars/tick_full.webp", when: g => g.s.flags.tickFixed,
    text: "Это я. Хранитель деревенских механизмов, механическая сова и автор этого дневника. Вьюга швырнула меня в сугроб и вытряхнула главную шестерёнку — без неё я не мог ни летать, ни говорить, ни жаловаться. Особенно жаловаться.\n\nЭкспедиция меня починила. С тех пор я лечу рядом и записываю всё, что видим. Застрянешь — проси подсказку." },
  { id: "fox", cat: "folk", title: "Лис", img: "assets/chars/fox.webp", pic: "assets/chars/fox_full.webp", when: g => g.s.flags.foxMet,
    text: "Торговец редкостями. Держит лавку у дороги и уверяет, что торгует честно. Цены у него и правда честные — честно высокие. Принимает только золотые монеты.\n\nОткуда он столько знает о ценах на коров в далёких краях, я спрашивать не стал. Некоторые тайны лучше не знать." },
  { id: "hare", cat: "folk", title: "Заяц-почтальон", img: "assets/chars/hare.webp", pic: "assets/chars/hare_full.webp", when: g => g.s.flags.hareAsked,
    text: g => "Разносит почту по всей округе — быстро, аккуратно и вечно на нервах. Вьюга налетела на него в лесу и разметала три письма из сумки. Без них бедняга боялся показаться в деревне." +
      (g.s.flags.hareDone ? "\n\nПисьма мы нашли. В благодарность Заяц отдал нам игрушку, которую сам вырезал из дерева. Оказывается, у него золотые лапы." : "") },
  { id: "plombir", cat: "folk", title: "Пломбир", img: "assets/chars/plombir.webp", pic: "assets/chars/plombir_full.webp", when: g => g.s.built.snowman,
    text: "Снеговик, ворчун и владелец лучшей морковки в Огоньке. Говорит, что не просил его спасать, — но спасибо сказал. Отдал нам свои коньки: ему они без надобности, ног-то нет.\n\nТайно любит праздники. Это секрет. Я записываю его только потому, что дневник никто не читает. Правда ведь?" },
  { id: "master", cat: "folk", title: "Мастер", img: "assets/chars/master.webp", pic: "assets/chars/master_full.webp", when: g => g.s.built.workshop,
    text: "Барсук, столяр и главный по подаркам: каждый подарок в деревне так или иначе прошёл через его верстак. Начинает скучать, если день не слышал запаха стружки.\n\nСобрал нам фонарь из старых запасов. Сказал: «Пригодится там, куда луна не заглядывает». Он вообще говорит так, будто пишет надписи на открытках." },
  { id: "walrus", cat: "folk", title: "Морж", img: "assets/chars/walrus.webp", pic: "assets/chars/walrus_full.webp", when: g => g.s.flags.walrusMet || g.s.flags.walrusDone,
    text: g => "Сорок лет рыбачит на Замёрзшем озере. Его род правит этой прорубью двенадцать поколений, и претензии он не принимает. Вьюга унесла его удочку — с тех пор он смотрит в лунку, а лунка смотрит на него." +
      (g.s.flags.walrusDone ? "\n\nМы смастерили новую удочку из палки и лески. Теперь у него клюёт впервые за сорок лет. Простота — сестра рыбалки, говорит он." : "") },
  { id: "witnesses", cat: "folk", title: "Белка, Сорока и Ёж", img: "assets/chars/hedgehog.webp", pics: ["assets/chars/squirrel.webp", "assets/chars/magpie.webp", "assets/chars/hedgehog.webp"], when: g => g.s.flags.tracksSolved,
    text: g => g.s.hard
      ? "Трое лесных жителей, которых мы допрашивали из-за пропавшего кристалла. В тот день врала только одна — Сорока. Она же кристалл и унесла.\n\nЗаписываю себе на будущее: сорокам блестящее не доверять. Впрочем, это все и так знают, кроме самих сорок."
      : "Трое лесных жителей, которых мы допрашивали из-за пропавшего кристалла. Правду из них в тот день говорил только один — и это был Ёж. Кристалл унесла Белка.\n\nЗаписываю себе на будущее: верить ежам. И не оставлять блестящее там, где ходят белки." },
  { id: "echo", cat: "folk", title: "Эхо", glyph: "〰", when: g => g.s.flags.echoSolved,
    text: "Живёт в гулком тоннеле Тёмной пещеры. Повторяет только окончания слов и очень этим гордится. Самая любимая шутка — сказать «тишина» и тут же её нарушить.\n\nЕй там одиноко. Кажется, в этих краях одиноко не только ей." },
  { id: "guard", cat: "folk", title: "Голос из темноты", glyph: "?", when: g => g.s.flags.egg_gothic,
    text: "Кто-то в пещере сторожит проход и спрашивает пароль. Что именно он охраняет, неизвестно, но пароль мы знаем: «Тетриандох».\n\nЕсли кто-нибудь скажет вам «Териантрох» или «Тетриданох» — не верьте. Это проверка. Или просто опечатка. В пещере их не различают." },
  { id: "captain", cat: "folk", title: "Капитан саней", glyph: "✉", when: g => g.s.flags.normandy,
    text: "Лично не встречен. Оставил на санях «Нормандия» записку: ушёл спасать галактику, вернётся к Новому году, сани не трогать.\n\nСани мы не трогали. Монеты — немного трогали. Капитан, если читаете: они ушли на хорошее дело." },
  /* Места */
  { id: "village", cat: "places", title: "Деревня Огонёк", img: "assets/bg/village.webp", wide: true, when: g => g.s.flags.tickFixed,
    text: "Наш дом. Площадь, лавка Лиса, Домик снеговика, Мастерская подарков, Обсерватория и главная ёлка посередине. Каждый Новый год на ёлке зажигают звезду, и её видно со всей округи.\n\nВ этом году Вьюга перевернула здесь всё вверх дном. Ничего, починим." },
  { id: "forest", cat: "places", title: "Заснеженный лес", img: "assets/bg/forest.webp", wide: true, when: g => g.s.seen.forest,
    text: "Тихий лес — даже слишком тихий. Здесь растут снежные кристаллы, ходит по своим делам Заяц-почтальон, а Белка, Сорока и Ёж вечно что-то друг на друга сваливают.\n\nВ старом дереве у ручья есть дупло. Тёмное, как карман у Вьюги." },
  { id: "lake", cat: "places", title: "Замёрзшее озеро", img: "assets/bg/lake.webp", wide: true, when: g => g.s.seen.lake,
    text: "Лёд крепкий — проверено коньками Пломбира. У проруби сидит Морж, на берегу ржавеет старая водяная машина, а шлюз под мостом заперт на код.\n\nПахнет машинным маслом. Для меня это запах дома." },
  { id: "cave", cat: "places", title: "Тёмная пещера", img: "assets/bg/cave.webp", wide: true, when: g => g.s.seen.cave,
    text: "Ледяные зеркала, знаки древних жителей на стенах и тоннель, в котором живёт Эхо. Фонарь держать повыше, громко не кричать.\n\nДревние жители, судя по надписям, знали, чем всё закончится. Хотел бы я с ними поговорить." },
  { id: "factory", cat: "places", title: "Фабрика игрушек", img: "assets/bg/factory.webp", wide: true, when: g => g.s.seen.factory,
    text: "Её заперли на два замка так давно, что даже я забыл, кто и зачем. Внутри станки, конвейеры и главный терминал, который не пускает кого попало.\n\nЕсли запустить Фабрику, она делает игрушки, каких нет больше нигде. Проверено." },
  { id: "peak", cat: "places", title: "Вершина", img: "assets/bg/peak.webp", wide: true, when: g => g.s.seen.peak,
    text: "Отсюда видно всю деревню — каждый фонарь, каждую крышу. Путь сюда знают только звёзды.\n\nЗдесь живёт Вьюга. И отсюда, оказывается, каждый Новый год видно нашу ёлку." },
  /* Вьюга */
  { id: "vy_who", cat: "vyuga", title: "Кто такая Вьюга", img: "assets/chars/vyuga.webp", when: g => g.s.flags.vy_repair1,
    text: "Метель с характером. Налетела на Огонёк накануне Нового года, разметала дома, унесла звезду с главной ёлки и пообещала, что к утру всё заметёт.\n\nГолос у неё такой, будто говорит из-под снега. Сердитый. Но, по-моему, не только сердитый." },
  { id: "vy_letters", cat: "vyuga", title: "Письма без адреса", glyph: "✉", when: g => g.s.flags.hareDone,
    text: g => "Три письма из сумки Зайца. Ни адреса, ни имени — только печать-снежинка. Заяц говорит, такие приходят каждую зиму, а от кого — неизвестно.\n\n" +
      (g.s.flags.readLetter ? "Мы прочитали одно. Кто-то с вершины пишет в деревню каждую зиму — и ни разу не получил ответа." : "Мы их не вскрывали. Чужие письма — это чужие письма. Но мне всё равно не даёт покоя эта снежинка на печати.") },
  { id: "vy_lonely", cat: "vyuga", title: "«Наверху одиноко»", img: "assets/bg/peak.webp", wide: true, when: g => g.s.flags.vy_starmap,
    text: "Когда мы нашли путь на вершину, Вьюга сказала: «Не надо. Наверху холодно… и одиноко». Записываю дословно.\n\nПохоже, она не столько злится, сколько скучает. Это многое объясняет. Почти всё, если честно." },
  { id: "vy_flakes", cat: "vyuga", title: "Искорки Вьюги", glyph: "❄", when: g => g.s.flakes && g.s.flakes.length > 0,
    text: g => `Светящиеся снежинки, которые не тают в ладони. Вьюга роняет их, когда кружит над округой. Всего их десять, найдено ${g.s.flakes.length}.` +
      (g.s.flakes.length >= SNOWFLAKES.length ? "\n\nВсе десять слились в снежный шар с крошечной деревней внутри. Он висит на нашей ёлке. Ну, или будет висеть — если кто-то его повесит." : "\n\nИщи там, куда обычно не смотрят. Больше ничего не скажу — я обещал.") },
  { id: "vy_meet", cat: "vyuga", title: "Встреча на вершине", img: "assets/chars/vyuga.webp", when: g => g.s.ending,
    text: g => ({
      alone: "Мы забрали звезду, и Вьюга осталась на вершине одна. Ёлка горит, деревня празднует, небо ясное.\n\nВсё правильно. Только мне до сих пор кажется, что в ту ночь было слишком тихо.",
      friend: "Мы позвали Вьюгу с собой. Она сказала: «Я же метель, я всё замету», — и всё-таки пошла. Звезду мы понесли сами: у неё дрожали руки.\n\nВ ту ночь над Огоньком шёл самый мягкий снег за много лет.",
      letters: "Письма без адреса писала она. Каждую зиму — и каждую зиму они терялись в лесу. Ответа она так и не получила, пока не пришли мы.\n\nВ этот раз Вьюга сама вернула звезду. А Заяц сказал ей: «Добро пожаловать в Огонёк!»",
    })[g.s.ending] || "" },
];

const TOY_ICON = "assets/toys/ball_red.webp";
function giveToys(g, ids) { g.giveToys(ids); }

/* Лавка Лиса */
function foxTalk(g) {
  if (!g.s.flags.tickFixed) {
    g.say([{ who: "fox", text: "О, покупатель! В такую-то ночь. Лавка пока закрыта — Вьюга перепутала мне весь товар." }]);
    return;
  }
  if (!g.s.flags.foxMet) {
    g.s.flags.foxMet = true;
    g.say([
      { who: "fox", text: "О, экспедиция! Наслышан, наслышан. Вьюга перепутала мне весь товар, но кое-что я уже разобрал." },
      { who: "fox", text: "Редкие игрушки для главной ёлки. Таких больше нигде не найдёте. Принимаю только золотые монеты — и только честные." },
      { who: "fox", text: "Дорого? В Кальрадии за такие деньги дали бы трёх коров. Но мы, к счастью, не в Кальрадии." },
    ], () => g.openShop());
    return;
  }
  g.openShop();
}

/* Пасхалки */
const EGGS = ["egg_elden", "egg_rust", "egg_poe", "egg_kenshi", "egg_kcd", "egg_gothic"];
function checkEggs(g) { if (EGGS.every(k => g.s.flags[k])) g.unlockAch("insider"); }

function eldenMsg(g, text, rating, egg) {
  const k = "rated_" + text.length;
  const n = rating + (g.s.flags[k] ? 1 : 0);
  if (egg) { g.s.flags.egg_elden = true; checkEggs(g); }
  const lines = [{ who: null, text: `Кто-то вывел на снегу светящимися буквами: «${text}». Ниже приписка: «Оценили: ${n}».` }];
  if (!g.s.flags[k]) lines.push({ who: null, text: "Оценить надпись?", choices: [
    { text: "«Хорошо»", then: g => { g.s.flags[k] = true; g.say([{ who: null, text: "Где-то в другом мире у чьего-то автора надписи восстановилось немного здоровья." }]); } },
    { text: "«Плохо»", then: g => g.say([g.s.flags.tickFixed
      ? { who: "tick", text: "Строго ты. Хотя справедливо." }
      : { who: null, text: "Снег под надписью обиженно осыпался. Видимо, автор старался." }]) },
  ] });
  g.say(lines);
}

function gothicGuard(g) {
  if (g.s.flags.egg_gothic) {
    g.say([{ who: null, text: "Из темноты ворчат: «Пароль ты уже называл. Не мешай, я сторожу»." }]);
    return;
  }
  const wrong = t => ({ text: `«${t}»`, then: g => g.say([{ who: null, text: "«Неправильно. Проваливай, пока цел»." }, { who: "tick", text: "Кажется, там было что-то с «-андох»… Или «-антрох»? Ох." }]) });
  g.say([
    { who: null, text: "Из тёмного прохода доносится хриплый голос: «Стой! Кто идёт? Назови пароль!»", choices: [
      wrong("Териантрох"),
      wrong("Тетриданох"),
      { text: "«Тетриандох»", then: g => {
        g.s.flags.egg_gothic = true; g.addRes("coin", 2); checkEggs(g);
        g.say([{ who: null, text: "Долгая пауза. «…Проходи». Пауза ещё длиннее. «Хотя проходить тут некуда. Держи за труды»." }, { who: null, text: "Из темноты выкатываются две монеты." }]);
      } },
      { text: "«Я просто мимо проходил»", then: g => g.say([{ who: null, text: "«Вот и проходи»." }]) },
    ] },
  ]);
}

/* Секрет: все тайники и Фабрика */
function checkPerfect(g) {
  const p = g.s.picked;
  if (g.s.flags.normandy && p.hollow && p.chest && p.passage && g.s.built.factory) g.unlockAch("perfect");
}

function onFactorySolved(g) {
  g.s.built.factory = true;
  giveToys(g, ["snowman", "gear", "crystal"]);
  checkPerfect(g);
  g.say([
    { who: null, text: "Терминал вспыхивает золотом. Где-то в глубине фабрики оживает мотор, конвейеры трогаются, и по ним едут игрушки — первые за эту зиму." },
    { who: "tick", text: "Фабрика работает! А с конвейера нам достались три особенные игрушки: снеговик, шестерёнка и ледяной кристалл. Повесим их на ёлку." },
    { who: "tick", text: "Кстати, фабрика сделала ещё кое-что. Но это сюрприз для финала." },
  ], () => g.go("village"));
}

/* ─────────────── Финал ─────────────── */

function vyugaTalk(g) {
  const choices = [
    { text: "«Верни звезду. Она принадлежит деревне»", then: g => finale(g, "alone") },
    { text: "«Пойдём с нами на праздник. Места хватит всем»", then: g => finale(g, "friend") },
  ];
  if (g.s.flags.readLetter) choices.push({ text: "«Я читал твои письма. Мы тебя зовём»", then: g => finale(g, "letters") });
  g.say([
    { who: "vyuga", text: "Вы пришли за звездой." },
    { who: "vyuga", text: "Каждый год вы зажигаете её — и каждый год я смотрю на ваш праздник отсюда. Одна." },
    { who: "vyuga", text: "В этом году я решила: если праздника не будет у меня, его не будет ни у кого." },
    { who: "tick", text: "(шёпотом) Тут важно не ошибиться. Хотя… ошибиться тут, пожалуй, невозможно. Просто по-разному." },
    { who: "vyuga", text: "Ну? Что скажешь?", choices },
  ]);
}

const ENDINGS = {
  alone: {
    reply: [
      { who: "vyuga", text: "Забирайте. Мне она всё равно не светит." },
      { who: null, text: "Вьюга разжимает ладони, звезда падает в снег, а вихрь уносится за дальние горы. Над вершиной становится тихо и ясно." },
    ],
    village: [
      { who: null, text: "Звезда снова на макушке, ёлка вспыхивает тысячей огней. Ночь над Огоньком тихая и ясная — ни снежинки." },
      { who: "tick", text: "Красиво. Только… слишком тихо, тебе не кажется? Ладно. Осталось главное — украсить ёлку!" },
    ],
    final: "Деревня встретила Новый год под ясным небом. Говорят, где-то далеко, за горами, всю ночь мела одинокая метель.",
  },
  friend: {
    reply: [
      { who: "vyuga", text: "Со мной? Я же… метель. Я всё замету." },
      { who: "tick", text: "А я механическая сова. В нашей деревне все немного странные. Пойдём." },
      { who: "vyuga", text: "…Хорошо. Только понесите её сами. У меня дрожат руки." },
    ],
    village: [
      { who: null, text: "Звезда снова на макушке, ёлка вспыхивает тысячей огней. Над площадью кружит Вьюга — тихо, бережно, ровно настолько, чтобы снег искрился." },
      { who: "vyuga", text: "Вот, держите. Это всё, что я умею делать красиво." },
      { who: "tick", text: "Снежинка Вьюги! Она не тает. Осталось главное — украсить ёлку!" },
    ],
    final: "Деревня встретила Новый год под самым мягким снегопадом в своей истории. Вьюга осталась до утра — и, кажется, впервые за много лет не была одна.",
  },
  letters: {
    reply: [
      { who: "vyuga", text: "Ты… их прочитал? Их же никто никогда не читал." },
      { who: "vyuga", text: "Я писала каждую зиму. И каждую зиму они терялись где-то в лесу." },
      { who: "tick", text: "Заяц их не терял. Он просто не знал, кому их отдать. Теперь знает." },
      { who: "vyuga", text: "Тогда… позвольте мне самой вернуть звезду." },
    ],
    village: [
      { who: null, text: "Вьюга опускается над площадью и сама водружает звезду на макушку. Ёлка вспыхивает тысячей огней, а с неба идёт тихий искрящийся снег." },
      { who: "hare", text: "Это вы писали мне письма? То есть… не мне. Всем. Добро пожаловать в Огонёк!" },
      { who: "vyuga", text: "Возьмите. Это всё, что я умею делать красиво." },
      { who: "tick", text: "Снежинка Вьюги! Она не тает. Осталось главное — украсить ёлку!" },
    ],
    final: "Вьюга встретила Новый год на главной площади — среди тех, кому столько лет писала письма. Заяц обещал отвечать на каждое.",
  },
};

function finale(g, kind) {
  g.s.ending = kind;
  g.music("finale");
  if (kind !== "alone") { g.unlockAch("friend"); giveToys(g, ["snowflake"]); }
  if (kind === "alone") g.s.flags.noSnow = true;
  giveToys(g, ["ball_red", "ball_teal", "bell", "icicle", "gingerbread", "glass_house", "pinecone"]);
  if (g.s.flags.hareToy) giveToys(g, ["hare"]);
  if (g.hasItem("starmap")) {} // карта остаётся на память
  g.say(ENDINGS[kind].reply, () => {
    g.s.built.tree = true;
    g.justBuilt = "tree";
    g.go("village");
    g.fireworks(14000);
    setTimeout(() => g.say(ENDINGS[kind].village, () => g.openDecorate()), 1600);
  });
}

/* ─────────────── Живая деревня и Тик-напарник ─────────────── */

/* Фонари на площади (координаты головы фонаря на фоне деревни). Загораются по одному за каждое здание. */
const VILLAGE_LAMPS = [[43.6, 41.5], [19.5, 62.5], [82.1, 60], [38.6, 71]];

/* Дым из труб починенных домов: точка трубы в долях размера спрайта */
const CHIMNEYS = { snowman: [0.66, 0.11], workshop: [0.66, 0.16], factory: [0.25, 0.23] };

/* Реплики Тика при первом входе в зону */
const SCENE_INTRO = {
  forest:  "Заснеженный лес. Тихо… Даже слишком. Кристаллы где-то здесь — смотри внимательно.",
  lake:    "Озеро! Лёд крепкий — проверено коньками Пломбира. Чую запах машинного масла.",
  cave:    "Бр-р. Держи фонарь повыше. И не кричи — тут, говорят, живёт Эхо. Очень разговорчивое.",
  factory: "Фабрика игрушек… Тут пахнет стружкой и тайнами. Главный терминал — в центре.",
  peak:    "Вершина. Отсюда видно всю деревню. И её тоже видно — Вьюгу. Подойдём?",
};

/* Реплики, когда в деревне зажигается новый фонарь */
const LAMP_LINES = [
  "Смотри, на площади зажёгся первый фонарь! Деревня просыпается.",
  "Ещё один фонарь! В Огоньке становится светлее.",
  "Три фонаря! Слышишь? Кто-то уже напевает новогоднюю песню.",
  "Все фонари горят. Осталась только ёлка.",
];

const ENDING_NAMES = { alone: "Ясное небо", friend: "Снегопад", letters: "Письма с вершины" };

/* ─────────────── Звук ─────────────── */
/* gain — выравнивание громкости треков до −14 LUFS (измерено ffmpeg ebur128) */
const MUSIC = {
  title:         { src: "assets/music/title.mp3",         gain: 1.00 },
  village:       { src: "assets/music/village.mp3",       gain: 1.00 },
  village_happy: { src: "assets/music/village_happy.mp3", gain: 1.00 },
  forest:        { src: "assets/music/forest.mp3",        gain: 1.00 },
  lake:          { src: "assets/music/lake.mp3",          gain: 1.00 },
  cave:          { src: "assets/music/cave.mp3",          gain: 1.00 },
  factory:       { src: "assets/music/factory.mp3",       gain: 1.00 },
  peak:          { src: "assets/music/peak.mp3",          gain: 1.00 },
  finale:        { src: "assets/music/finale.mp3",        gain: 1.00 },
};
const SFX_FILES = {
  bell:      { src: "assets/sfx/bell.mp3",                gain: 1.00 },
  wind:      { src: "assets/sfx/blizzard_wind.mp3",       gain: 0.30 },
  drip:      { src: "assets/sfx/cave_water_drip.mp3",     gain: 0.90 },
  fire:      { src: "assets/sfx/fireplace_crackling.mp3", gain: 0.45 },
  fireworks: { src: "assets/sfx/fireworks.mp3",           gain: 0.60 },
  gears:     { src: "assets/sfx/gears_turning.mp3",       gain: 0.35 },
  ice:       { src: "assets/sfx/ice_crack.mp3",           gain: 0.45 },
};
