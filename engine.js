window.PROFI_ENGINE = (function () {
  // Веса критериев для прозрачной демонстрации жюри Infomatrix Asia
  const WEIGHTS = {
    hobbies: 0.35,      // 35% — природная мотивация и свободное время
    actions: 0.20,      // 20% — любимые действия
    subjects: 0.15,     // 15% — любимые предметы
    environment: 0.15,  // 15% — желаемая среда обитания
    goals: 0.15         // 15% — жизненные приоритеты
  };

  function tokenize(text) {
    if (!text || typeof text !== "string") return [];
    return text
      .toLowerCase()
      .replace(/[^a-zа-яё0-9\s-]/gi, " ")
      .split(/\s+/)
      .filter((w) => w.length >= 3);
  }

  function calculateMatch(userProfile, profession) {
    const {
      subjects = [],
      actions = [],
      hobbies = [],
      environment = [],
      antipathies = [],
      goals = [],
      freeTexts = {}
    } = userProfile;

    // 1. Расчет базовых совпадений по категориям (0..100)
    const calcRatio = (userArr, profArr) => {
      if (!userArr.length) return 45; // нейтральный базовый уровень, если шаг пропущен
      const hits = userArr.filter((item) => profArr.includes(item)).length;
      const denom = Math.min(userArr.length, Math.max(2, profArr.length));
      return Math.min(100, Math.round((hits / denom) * 100));
    };

    const hobbiesScore = calcRatio(hobbies, profession.tags.hobbies || []);
    const actionsScore = calcRatio(actions, profession.tags.actions || []);
    const subjectsScore = calcRatio(subjects, profession.tags.subjects || []);
    const envScore = calcRatio(environment, profession.tags.environment || []);
    const goalsScore = calcRatio(goals, profession.tags.goals || []);

    // 2. NLP-лайт: поиск совпадений в свободном тексте пользователя
    const allFreeText = Object.values(freeTexts).join(" ");
    const tokens = tokenize(allFreeText);
    const matchedKeywords = [];
    (profession.keywords || []).forEach((kw) => {
      const stem = kw.slice(0, Math.max(3, kw.length - 1));
      if (tokens.some((t) => t.startsWith(stem) || kw.startsWith(t.slice(0, 4)))) {
        matchedKeywords.push(kw);
      }
    });
    const textBonus = Math.min(14, matchedKeywords.length * 5);

    // 3. Штрафы за пересечение со стоп-факторами (антипатиями)
    const profAntipathies = profession.tags.antipathies || [];
    const conflicts = antipathies.filter((a) => profAntipathies.includes(a));
    const penalty = conflicts.length * 9;

    // 4. Итоговый взвешенный балл совпадения
    let rawTotal =
      hobbiesScore * WEIGHTS.hobbies +
      actionsScore * WEIGHTS.actions +
      subjectsScore * WEIGHTS.subjects +
      envScore * WEIGHTS.environment +
      goalsScore * WEIGHTS.goals +
      textBonus -
      penalty;

    const matchPercent = Math.max(28, Math.min(98, Math.round(rawTotal)));

    // 5. Расчет Индекса реалистичности ожиданий (сможет ли реализовать запрос)
    let realism = 88;
    const realismWarnings = [];

    // Проверка конфликта среды работы
    if (environment.length > 0 && envScore < 40) {
      realism -= 22;
      realismWarnings.push(
        "Желаемое место работы не совсем совпадает со стандартной средой этой профессии."
      );
    }

    // Проверка конфликта "быстрый доход" vs долгое обучение
    if (goals.includes("fast_money") && profAntipathies.includes("long_study")) {
      realism -= 24;
      realismWarnings.push(
        "Ты хочешь выйти на доход быстро, но здесь требуется долгое обучение в вузе (4–7 лет)."
      );
    }

    // Проверка стоп-факторов
    if (conflicts.length > 0) {
      realism -= conflicts.length * 10;
      realismWarnings.push(
        `Обнаружено пересечение с твоими антипатиями (${conflicts.length} шт.) — в работе могут встречаться неприятные для тебя задачи.`
      );
    }

    // Проверка сложной математики
    if (antipathies.includes("math_heavy") && (profession.tags.subjects || []).includes("math")) {
      realism -= 15;
      realismWarnings.push(
        "В этой сфере много математики и аналитики, хотя ты указал это как стоп-фактор."
      );
    }

    const realismPercent = Math.max(32, Math.min(96, realism));

    return {
      profession,
      matchPercent,
      realismPercent,
      realismWarnings,
      matchedKeywords,
      conflicts,
      breakdown: {
        hobbies: hobbiesScore,
        actions: actionsScore,
        subjects: subjectsScore,
        environment: envScore,
        goals: goalsScore,
        textBonus,
        penalty
      }
    };
  }

  function evaluateAll(userProfile, professions) {
    const scored = professions.map((p) => calculateMatch(userProfile, p));
    scored.sort((a, b) => b.matchPercent - a.matchPercent);

    // Для каждой топ-профессии подбираем "Вариант получше" (если реалистичность < 75%)
    return scored.map((item) => {
      let betterAlternative = null;
      if (item.realismPercent < 76) {
        const candidate = scored.find(
          (other) =>
            other.profession.id !== item.profession.id &&
            other.realismPercent >= item.realismPercent + 10 &&
            other.matchPercent >= 55
        );
        if (candidate) {
          betterAlternative = {
            title: candidate.profession.title,
            realismPercent: candidate.realismPercent,
            matchPercent: candidate.matchPercent,
            reason:
              "Близко по твоим интересам, но гораздо лучше совпадает с твоими условиями работы и графиком."
          };
        }
      }
      return { ...item, betterAlternative };
    });
  }

  return {
    WEIGHTS,
    evaluateAll
  };
})();
