(function () {
  const { useState, useMemo } = React;
  const html = htm.bind(React.createElement);
  const { steps, professions } = window.PROFI_DATA;
  const { evaluateAll } = window.PROFI_ENGINE;

  function SimulatorModal({ profession, onClose, onAdjustFilters }) {
    const [stepIdx, setStepIdx] = useState(0);
    const [energy, setEnergy] = useState(80);
    const [stress, setStress] = useState(20);
    const [progress, setProgress] = useState(0);
    const [lastFeedback, setLastFeedback] = useState(null);
    const [history, setHistory] = useState([]);

    const scenarios = profession.simulator || [];
    const current = scenarios[stepIdx];
    const isFinished = stepIdx >= scenarios.length;

    const handleChoice = (choice) => {
      const nextEnergy = Math.max(0, Math.min(100, energy + choice.energy));
      const nextStress = Math.max(0, Math.min(100, stress + choice.stress));
      const nextProgress = Math.max(0, Math.min(100, progress + choice.progress));

      setEnergy(nextEnergy);
      setStress(nextStress);
      setProgress(nextProgress);
      setLastFeedback(choice.feedback);
      setHistory([...history, choice]);
    };

    const handleNextStep = () => {
      setLastFeedback(null);
      setStepIdx(stepIdx + 1);
    };

    const getVerdict = () => {
      if (stress >= 65) {
        return {
          title: "Высокий темп и напряжение",
          desc: "Ты справился с задачами, но уровень стресса оказался высоким. Если такое давление утомляет, посмотри более спокойные смежные роли в «Плане Б»."
        };
      }
      if (progress >= 85 && energy >= 45) {
        return {
          title: "Идеальный баланс и продуктивность!",
          desc: "Ты принимал системные решения, сохранил энергию и довел задачи до результата. Эта среда отлично подходит твоему стилю мышления."
        };
      }
      return {
        title: "Уверенный старт в профессии",
        desc: "Ты увидел реальные рабочие дилеммы без прикрас. Теперь выбор профессии опирается на опыт, а не на догадки."
      };
    };

    return html`
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/50 backdrop-blur-sm fi">
        <div className="glass-strong w-full max-w-2xl rounded-3xl p-6 md:p-8 max-h-[90vh] overflow-y-auto">
          <div className="flex items-start justify-between gap-4 mb-5">
            <div>
              <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-brand/10 text-brand mb-2">
                Симулятор рабочего дня • ${profession.title}
              </span>
              <h3 className="font-display text-xl md:text-2xl font-bold text-ink">
                ${isFinished ? "Итоги твоего рабочего дня" : `Ситуация ${stepIdx + 1} из ${scenarios.length}`}
              </h3>
            </div>
            <button
              onClick=${onClose}
              className="w-9 h-9 rounded-full bg-white/80 hover:bg-white flex items-center justify-center text-ink/70 font-bold"
            >
              ✕
            </button>
          </div>

          <div className="grid grid-cols-3 gap-3 mb-6">
            <div className="bg-white/75 rounded-2xl p-3 border border-white">
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span>⚡ Энергия</span>
                <span>${energy}%</span>
              </div>
              <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                <div className="h-full bg-mint transition-all duration-500" style=${{ width: `${energy}%` }}></div>
              </div>
            </div>

            <div className="bg-white/75 rounded-2xl p-3 border border-white">
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span>🔥 Стресс</span>
                <span>${stress}%</span>
              </div>
              <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                <div className="h-full bg-coral transition-all duration-500" style=${{ width: `${stress}%` }}></div>
              </div>
            </div>

            <div className="bg-white/75 rounded-2xl p-3 border border-white">
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span>🎯 Прогресс</span>
                <span>${progress}%</span>
              </div>
              <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                <div className="h-full bg-brand transition-all duration-500" style=${{ width: `${progress}%` }}></div>
              </div>
            </div>
          </div>

          ${!isFinished
            ? html`
                <div className="bg-white/80 rounded-2xl p-5 border border-white mb-5">
                  <div className="text-xs font-bold uppercase tracking-wider text-brand mb-1">
                    ${current.time}
                  </div>
                  <p className="text-base md:text-lg font-semibold text-ink leading-relaxed">
                    ${current.situation}
                  </p>
                </div>

                ${!lastFeedback
                  ? html`
                      <div className="space-y-3">
                        ${current.choices.map(
                          (c, idx) => html`
                            <button
                              key=${idx}
                              onClick=${() => handleChoice(c)}
                              className="w-full text-left p-4 rounded-2xl bg-white/80 hover:bg-white border border-slate-200/80 hover:border-brand transition-all flex items-start gap-3 group"
                            >
                              <span className="w-7 h-7 rounded-xl bg-brand/10 text-brand font-bold text-sm flex items-center justify-center shrink-0 group-hover:bg-brand group-hover:text-white transition-colors">
                                ${["A", "B", "C", "D"][idx]}
                              </span>
                              <span className="text-sm md:text-base font-medium text-ink">${c.text}</span>
                            </button>
                          `
                        )}
                      </div>
                    `
                  : html`
                      <div className="bg-brand/5 border border-brand/20 rounded-2xl p-5 mb-5 fi">
                        <div className="text-xs font-bold text-brand uppercase mb-1">Что произошло дальше:</div>
                        <p className="text-sm md:text-base font-medium text-ink mb-4">${lastFeedback}</p>
                        <button
                          onClick=${handleNextStep}
                          className="btn-main text-white font-bold px-6 py-3 rounded-xl text-sm"
                        >
                          ${stepIdx + 1 < scenarios.length ? "Следующая ситуация →" : "Завершить рабочий день →"}
                        </button>
                      </div>
                    `}
              `
            : html`
                <div className="bg-white/85 rounded-2xl p-6 border border-white mb-6 fi">
                  <h4 className="font-display text-lg font-bold text-ink mb-2">${getVerdict().title}</h4>
                  <p className="text-sm md:text-base text-ink/80 leading-relaxed mb-4">${getVerdict().desc}</p>
                  <div className="p-4 rounded-xl bg-mint/10 border border-mint/25 text-sm text-ink">
                    <strong>Анти-тревога:</strong> даже если сегодня было сложно, в реальности у тебя всегда есть наставник (тимлид), команда и время на обучение.
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    onClick=${onClose}
                    className="btn-main text-white font-bold px-6 py-3 rounded-xl text-sm"
                  >
                    Вернуться к результатам
                  </button>
                  <button
                    onClick=${() => {
                      onClose();
                      onAdjustFilters();
                    }}
                    className="px-5 py-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 font-bold text-sm text-ink"
                  >
                    Скорректировать мои ответы
                  </button>
                </div>
              `}
        </div>
      </div>
    `;
  }

  function App() {
    const [screen, setScreen] = useState("hero");
    const [currentStep, setCurrentStep] = useState(0);
    const [answers, setAnswers] = useState({
      subjects: [],
      actions: [],
      hobbies: [],
      environment: [],
      antipathies: [],
      goals: []
    });
    const [freeTexts, setFreeTexts] = useState({
      subjects: "",
      actions: "",
      hobbies: "",
      environment: "",
      antipathies: "",
      goals: ""
    });
    const [activeSimProf, setActiveSimProf] = useState(null);
    const [openAlgoId, setOpenAlgoId] = useState(null);

    const toggleOption = (stepId, optionId) => {
      setAnswers((prev) => {
        const list = prev[stepId] || [];
        const exists = list.includes(optionId);
        return {
          ...prev,
          [stepId]: exists ? list.filter((i) => i !== optionId) : [...list, optionId]
        };
      });
    };

    const startAnalysis = () => {
      setScreen("analyzing");
      setTimeout(() => {
        setScreen("results");
        window.scrollTo({ top: 0, behavior: "smooth" });
      }, 1600);
    };

    const results = useMemo(() => {
      return evaluateAll({ ...answers, freeTexts }, professions);
    }, [answers, freeTexts]);

    const topResults = results.slice(0, 4);
    const stepData = steps[currentStep];

    return html`
      <div className="min-h-screen flex flex-col">
        <header className="w-full max-w-6xl mx-auto px-4 pt-5 pb-3 flex items-center justify-between">
          <button
            onClick=${() => setScreen("hero")}
            className="flex items-center gap-2.5 text-left group"
          >
            <div className="w-10 h-10 rounded-2xl btn-main flex items-center justify-center text-white font-display font-bold text-lg">
              П
            </div>
            <div>
              <div className="font-display font-bold text-base leading-none text-ink">ПРОФИ</div>
              <div className="text-[11px] font-semibold text-ink/60">Infomatrix Asia Edition</div>
            </div>
          </button>

          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full glass text-xs font-bold text-brand">
              ● Многофакторный скоринг-алгоритм
            </span>
            ${screen !== "hero" &&
            html`
              <button
                onClick=${() => {
                  setCurrentStep(0);
                  setScreen("quiz");
                }}
                className="px-3.5 py-1.5 rounded-full bg-white/80 hover:bg-white border border-slate-200 text-xs font-bold text-ink"
              >
                Изменить ответы
              </button>
            `}
          </div>
        </header>

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-6 md:py-10">
          ${screen === "hero" &&
          html`
            <section className="max-w-4xl mx-auto text-center py-6 md:py-12 fi">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-xs md:text-sm font-bold text-brand mb-6">
                <span>🛡️ Профориентация без паники и давления</span>
              </div>

              <h1 className="font-display text-3xl sm:text-5xl md:text-6xl font-bold text-ink tracking-tight leading-[1.12] mb-6">
                Твоя профессия — <span className="grad-text">не приговор</span> на всю жизнь. Протестируй будущее до выбора вуза
              </h1>

              <p className="text-base md:text-xl text-ink/75 max-w-2xl mx-auto leading-relaxed mb-8">
                Забудь про скучные тесты на 100 вопросов. Наш алгоритм взвешивает твои реальные хобби, любимые действия, желаемую среду работы и стоп-факторы — а затем дает прожить один рабочий день в профессии.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
                <button
                  onClick=${() => {
                    setCurrentStep(0);
                    setScreen("quiz");
                  }}
                  className="btn-main text-white font-bold text-base md:text-lg px-8 py-4 rounded-2xl w-full sm:w-auto"
                >
                  Начать подбор будущего →
                </button>
                <button
                  onClick=${startAnalysis}
                  className="px-6 py-4 rounded-2xl glass hover:bg-white/90 font-bold text-sm md:text-base text-ink w-full sm:w-auto"
                >
                  Посмотреть демо-результат
                </button>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 text-left">
                <div className="glass rounded-2xl p-5">
                  <div className="text-2xl mb-2">🧠</div>
                  <div className="font-bold text-sm text-ink mb-1">6 глубоких шагов</div>
                  <p className="text-xs text-ink/70">По 16 вариантов в каждом этапе + свободный ввод своих мыслей.</p>
                </div>
                <div className="glass rounded-2xl p-5">
                  <div className="text-2xl mb-2">📊</div>
                  <div className="font-bold text-sm text-ink mb-1">Индекс реалистичности</div>
                  <p className="text-xs text-ink/70">Честно покажем шанс успеха и предложим варианты получше.</p>
                </div>
                <div className="glass rounded-2xl p-5">
                  <div className="text-2xl mb-2">🕹️</div>
                  <div className="font-bold text-sm text-ink mb-1">Симулятор дня 3×4</div>
                  <p className="text-xs text-ink/70">3 реальные рабочие ситуации с контролем стресса и энергии.</p>
                </div>
                <div className="glass rounded-2xl p-5">
                  <div className="text-2xl mb-2">🎓</div>
                  <div className="font-bold text-sm text-ink mb-1">ЕНТ, вузы и План Б</div>
                  <p className="text-xs text-ink/70">Профильные предметы, вузы РК и маршруты смены роли без потерь.</p>
                </div>
              </div>
            </section>
          `}

          ${screen === "quiz" &&
          html`
            <section className="max-w-4xl mx-auto fi">
              <div className="glass-strong rounded-3xl p-6 md:p-8">
                <div className="flex items-center justify-between text-xs font-bold text-ink/60 mb-2">
                  <span>ШАГ ${currentStep + 1} ИЗ ${steps.length}</span>
                  <span>${Math.round(((currentStep + 1) / steps.length) * 100)}%</span>
                </div>
                <div className="h-2.5 bg-slate-200/80 rounded-full overflow-hidden mb-7">
                  <div
                    className="h-full btn-main transition-all duration-300"
                    style=${{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
                  ></div>
                </div>

                <h2 className="font-display text-xl md:text-3xl font-bold text-ink mb-2">
                  ${stepData.title}
                </h2>
                <p className="text-sm md:text-base text-ink/70 mb-6">${stepData.subtitle}</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 mb-6">
                  ${stepData.options.map((opt) => {
                    const selected = (answers[stepData.id] || []).includes(opt.id);
                    return html`
                      <button
                        key=${opt.id}
                        onClick=${() => toggleOption(stepData.id, opt.id)}
                        className=${`chip text-left p-3.5 rounded-2xl border flex items-center gap-2.5 ${
                          selected
                            ? "bg-brand text-white border-brand shadow-md shadow-brand/20"
                            : "bg-white/75 hover:bg-white text-ink border-slate-200/80"
                        }`}
                      >
                        <span className="text-lg shrink-0">${opt.icon}</span>
                        <span className="text-xs md:text-sm font-semibold leading-snug">${opt.label}</span>
                      </button>
                    `;
                  })}
                </div>

                <div className="mb-7">
                  <label className="block text-xs font-bold uppercase tracking-wider text-ink/60 mb-2">
                    ✍️ Напиши своими словами (алгоритм учтет ключевые слова):
                  </label>
                  <textarea
                    rows="2"
                    value=${freeTexts[stepData.id] || ""}
                    onInput=${(e) =>
                      setFreeTexts((prev) => ({ ...prev, [stepData.id]: e.target.value }))}
                    placeholder=${stepData.placeholder}
                    className="w-full rounded-2xl bg-white/85 border border-slate-200 focus:border-brand focus:outline-none p-3.5 text-sm text-ink placeholder:text-ink/40"
                  ></textarea>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <button
                    onClick=${() =>
                      currentStep > 0 ? setCurrentStep(currentStep - 1) : setScreen("hero")
                    }
                    className="px-5 py-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 font-bold text-sm text-ink"
                  >
                    ← Назад
                  </button>

                  ${currentStep < steps.length - 1
                    ? html`
                        <button
                          onClick=${() => setCurrentStep(currentStep + 1)}
                          className="btn-main text-white font-bold px-7 py-3 rounded-xl text-sm md:text-base"
                        >
                          Далее →
                        </button>
                      `
                    : html`
                        <button
                          onClick=${startAnalysis}
                          className="btn-main text-white font-bold px-7 py-3 rounded-xl text-sm md:text-base"
                        >
                          Рассчитать мои профессии ✨
                        </button>
                      `}
                </div>
              </div>
            </section>
          `}

          ${screen === "analyzing" &&
          html`
            <section className="max-w-xl mx-auto text-center py-20 fi">
              <div className="glass-strong rounded-3xl p-10">
                <div className="w-16 h-16 rounded-2xl btn-main mx-auto mb-6 flex items-center justify-center text-3xl text-white animate-bounce">
                  ⚡
                </div>
                <h2 className="font-display text-2xl font-bold text-ink mb-3">
                  Алгоритм анализирует твой профиль...
                </h2>
                <p className="text-sm text-ink/70 mb-6">
                  Взвешиваем хобби (35%), действия (20%), предметы (15%), среду обитания (15%), цели (15%) и вычитаем стоп-факторы.
                </p>
                <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                  <div className="h-full btn-main grow-bar" style=${{ width: "100%" }}></div>
                </div>
              </div>
            </section>
          `}

          ${screen === "results" &&
          html`
            <section className="space-y-8 fi">
              <div className="glass-strong rounded-3xl p-6 md:p-8 border-l-4 border-mint">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-mint/15 text-mint mb-2">
                      🛡️ Анти-тревога: твой План Б
                    </span>
                    <h2 className="font-display text-xl md:text-2xl font-bold text-ink mb-2">
                      Выбор первой профессии — это стартовая площадка, а не клетка
                    </h2>
                    <p className="text-sm md:text-base text-ink/75 max-w-3xl">
                      Современные навыки перетекают друг в друга. Начав с лидера твоего рейтинга (${topResults[0].profession.title}), ты сможешь за 1–2 года перейти в смежные роли (${topResults[0].profession.planB.join(", ")}) без потери опыта и дохода.
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                ${topResults.map((item, index) => {
                  const {
                    profession: p,
                    matchPercent,
                    realismPercent,
                    realismWarnings,
                    matchedKeywords,
                    betterAlternative,
                    breakdown
                  } = item;
                  const isAlgoOpen = openAlgoId === p.id;

                  return html`
                    <article key=${p.id} className="glass-strong rounded-3xl p-6 md:p-7 flex flex-col justify-between">
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                          <span className="px-3 py-1 rounded-full text-xs font-bold bg-brand/10 text-brand">
                            #${index + 1} • ${p.category}
                          </span>
                          <div className="flex items-center gap-2">
                            <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-mint/15 text-mint">
                              Совпадение: ${matchPercent}%
                            </span>
                            <span
                              className=${`px-3 py-1 rounded-full text-xs font-extrabold ${
                                realismPercent >= 75
                                  ? "bg-brand/10 text-brand"
                                  : "bg-amber/20 text-amber-800"
                              }`}
                            >
                              Реалистичность: ${realismPercent}%
                            </span>
                          </div>
                        </div>

                        <h3 className="font-display text-xl md:text-2xl font-bold text-ink mb-2">
                          ${p.title}
                        </h3>
                        <p className="text-sm text-ink/80 leading-relaxed mb-4">${p.tagline}</p>

                        ${matchedKeywords.length > 0 &&
                        html`
                          <div className="mb-4 px-3.5 py-2 rounded-xl bg-brand/5 border border-brand/15 text-xs text-ink">
                            <strong>NLP-анализ текста:</strong> учли твой интерес к словам: ${matchedKeywords.join(", ")}
                          </div>
                        `}

                        <div className="space-y-3 text-xs md:text-sm bg-white/70 rounded-2xl p-4 border border-white mb-4">
                          <div>
                            <span className="font-bold text-ink">⏱️ Честная рутина (80% дня): </span>
                            <span className="text-ink/80">${p.routine}</span>
                          </div>
                          <div>
                            <span className="font-bold text-ink">📚 Профильные предметы ЕНТ: </span>
                            <span className="text-brand font-semibold">${p.ent}</span>
                          </div>
                          <div>
                            <span className="font-bold text-ink">🏛️ Куда поступать (РК): </span>
                            <span className="text-ink/80">${p.universities}</span>
                          </div>
                          <div>
                            <span className="font-bold text-ink">🚀 Вход в профессию: </span>
                            <span className="text-ink/80">${p.entryTime}</span>
                          </div>
                          <div>
                            <span className="font-bold text-ink">🔄 План Б (куда легко перейти): </span>
                            <span className="text-mint font-semibold">${p.planB.join(" • ")}</span>
                          </div>
                        </div>

                        ${realismWarnings.length > 0 &&
                        html`
                          <div className="rounded-2xl bg-amber/10 border border-amber/30 p-4 mb-4 text-xs">
                            <div className="font-bold text-amber-900 mb-1">
                              ⚠️ Проверка реалистичности ожиданий (${realismPercent}%):
                            </div>
                            <ul className="list-disc pl-4 space-y-1 text-amber-950/80 mb-2">
                              ${realismWarnings.map((w, i) => html`<li key=${i}>${w}</li>`)}
                            </ul>
                            ${betterAlternative &&
                            html`
                              <div className="mt-2 pt-2 border-t border-amber/20 text-ink">
                                <strong>💡 Вариант получше под твои условия:</strong> ${betterAlternative.title} (реалистичность ${betterAlternative.realismPercent}%). ${betterAlternative.reason}
                              </div>
                            `}
                          </div>
                        `}

                        ${isAlgoOpen &&
                        html`
                          <div className="rounded-2xl bg-ink text-white p-4 mb-4 text-xs space-y-2 fi">
                            <div className="font-bold text-mint uppercase tracking-wider mb-1">
                              Прозрачность алгоритма (для жюри Infomatrix Asia)
                            </div>
                            <div>Хобби и свободное время (вес 35%): <strong>${breakdown.hobbies}%</strong></div>
                            <div>Любимые действия (вес 20%): <strong>${breakdown.actions}%</strong></div>
                            <div>Школьные предметы (вес 15%): <strong>${breakdown.subjects}%</strong></div>
                            <div>Желаемая среда работы (вес 15%): <strong>${breakdown.environment}%</strong></div>
                            <div>Жизненные цели (вес 15%): <strong>${breakdown.goals}%</strong></div>
                            <div>Бонус за NLP-ключевые слова: <strong>+${breakdown.textBonus}</strong> | Штраф за стоп-факторы: <strong>-${breakdown.penalty}</strong></div>
                          </div>
                        `}
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5 pt-2">
                        <button
                          onClick=${() => setActiveSimProf(p)}
                          className="btn-main text-white font-bold px-5 py-3 rounded-xl text-xs md:text-sm flex-1"
                        >
                          🕹️ Прожить 1 день в профессии (3 ситуации)
                        </button>
                        <button
                          onClick=${() => setOpenAlgoId(isAlgoOpen ? null : p.id)}
                          className="px-4 py-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 font-bold text-xs text-ink"
                        >
                          ${isAlgoOpen ? "Скрыть формулу" : "Как сработал алгоритм?"}
                        </button>
                      </div>
                    </article>
                  `;
                })}
              </div>
            </section>
          `}
        </main>

        ${activeSimProf &&
        html`
          <${SimulatorModal}
            profession=${activeSimProf}
            onClose=${() => setActiveSimProf(null)}
            onAdjustFilters=${() => {
              setCurrentStep(0);
              setScreen("quiz");
            }}
          />
        `}
      </div>
    `;
  }

  ReactDOM.createRoot(document.getElementById("root")).render(html`<${App} />`);
})();
