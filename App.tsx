<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8">
<title>Профи — подбор профессии</title>
<meta name="claude:search" content="Интерактивное веб-приложение для профориентации школьников: пятишаговый квиз, анимация анализа, три подходящие профессии с процентом совпадения и мини-симулятором рабочего дня. Похоже на тест на профессию, EdTech-платформу.">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<script src="https://cdn.tailwindcss.com/3.4.17"></script>
<script src="https://cdn.jsdelivr.net/npm/react@18.3.1/umd/react.production.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/react-dom@18.3.1/umd/react-dom.production.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/htm@3.1.1/dist/htm.umd.js"></script>
<style>
:root{box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}
body{background:#f8f9fc;font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif}
@keyframes fi{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
.fi{animation:fi .35s ease both}
@keyframes ld{from{width:0}to{width:100%}}
body{background:radial-gradient(1000px 480px at 8% -8%,#e0e7ff 0,transparent 60%),radial-gradient(800px 480px at 100% 0,#fae8ff 0,transparent 55%),#f8f9fc;background-attachment:fixed}
</style>
</head>
<body>
<div id="root"></div>
<script>
const {useState,useEffect}=React;
const html=htm.bind(React.createElement);
const P={
 arr:"M5 12h14M12 5l7 7-7 7",back:"M19 12H5M12 19l-7-7 7-7",ok:"M20 6 9 17l-5-5",x:"M18 6 6 18M6 6l12 12",
 clk:"M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM12 6v6l4 2",sp:"M12 3l1.9 5.8L20 10l-6.1 1.2L12 17l-1.9-5.8L4 10l6.1-1.2z",
 ban:"M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM4.9 4.9l14.2 14.2",tg:"M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",
 re:"M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5",pl:"M6 4l14 8-14 8z"};
const Ic=({n,c="w-5 h-5"})=>html`<svg className=${c} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d=${P[n]}/></svg>`;

const L=s=>Object.fromEntries(s.split("|").map(x=>x.split(":")));
const SUBJ=L("math:Математика|it:Информатика|phys:Физика|bio:Биология|chem:Химия|hist:История|soc:Обществознание|lit:Литература|lang:Иностранные языки|art:Искусство / Рисование|pe:Физкультура|econ:Экономика|geo:География|tech:Технология и черчение|music:Музыка|psy:Психология");
const ACT={idea:"Придумывать идеи и креативить",code:"Разбираться в коде и цифрах",people:"Общаться и помогать людям",manage:"Управлять проектами и командами",hands:"Работать руками и создавать физические вещи",research:"Исследовать и анализировать данные",analyze:"Анализировать и искать закономерности",visual:"Создавать визуал, дизайн и видео",organize:"Организовывать людей и процессы",repair:"Чинить, собирать и тестировать технику",write:"Писать тексты, сценарии и истории",sell:"Убеждать, продавать и вести переговоры",nature:"Изучать природу, медицину и как устроен человек",program:"Программировать и автоматизировать рутину"};
// Новые карточки сводятся к базовым форматам + дают бонус конкретным профессиям
const ALIAS={analyze:"research",visual:"idea",organize:"manage",repair:"hands",write:"idea",sell:"people",nature:"research",program:"code"};
const EX={analyze:["Аналитик данных","Биоинформатик","Специалист по кибербезопасности"],visual:["UX/UI-дизайнер","Видеопродюсер / монтажёр","Архитектор","Геймдизайнер"],organize:["Event-менеджер","Продакт-менеджер","Видеопродюсер / монтажёр"],repair:["Инженер-робототехник","Биотехнолог"],write:["Геймдизайнер","Лингвист-локализатор","Видеопродюсер / монтажёр"],sell:["Продакт-менеджер","Event-менеджер","UX/UI-дизайнер"],nature:["Биотехнолог","Клинический психолог","Биоинформатик"],program:["Frontend-разработчик","Специалист по кибербезопасности","Инженер-робототехник","Биоинформатик","Аналитик данных"]};
// Ключевые слова (основы) для анализа свободного текста из шагов 2 и 3
const K={"UX/UI-дизайнер":["дизайн","рису","интерфейс","фигм","визуал","иллюстр","приложен"],"Биоинформатик":["днк","геном","биолог","данн","python","питон","генетик"],"Продакт-менеджер":["продукт","стартап","команд","бизнес","метрик","проект"],"Инженер-робототехник":["робот","arduino","ардуино","паяль","3d","механик","двигател","дрон","чинить","собира"],"Геймдизайнер":["игр","геймдев","сюжет","сценар","истори","уровн","minecraft","майнкрафт"],"Клинический психолог":["психолог","эмоци","помога","поддерж","разговор","слуша","людей"],"Аналитик данных":["аналит","таблиц","excel","статист","цифр","график","sql","закономер"],"Frontend-разработчик":["сайт","веб","код","программ","javascript","html","приложен"],"Видеопродюсер / монтажёр":["видео","монтаж","ролик","блог","съёмк","съемк","кино","клип"],"Биотехнолог":["хими","лаборатор","опыт","эксперимент","клетк","медицин","природ","биолог"],"Архитектор":["архитект","здани","чертеж","3d","строить","интерьер","город"],"Специалист по кибербезопасности":["хакер","взлом","безопасн","защит","пароль","ctf","сеть"],"Event-менеджер":["мероприят","организ","вечеринк","фестивал","концерт","событи","ведущ"],"Лингвист-локализатор":["язык","перевод","англи","корей","японск","слов","лингв","текст"]};
const kw=(p,s)=>{s=(s||"").toLowerCase();return p.h.concat(K[p.n]||[]).filter(k=>s.includes(k))};
const ANTI=L("office:Сидеть в офисе с 9 до 6|talk:Много общаться с незнакомцами|theory:Зубрить сухую теорию|paper:Рутинная бумажная работа|resp:Нести ответственность за чужие ошибки|mono:Однообразные задачи|early:Рано вставать|travel:Постоянные командировки|stress:Жёсткие дедлайны|public:Выступать перед публикой|sit:Весь день сидеть за компьютером|blood:Работать с кровью и болезнями|math:Много считать|noisy:Шумные места|boss:Жёсткий контроль начальника");
const GOAL=L("money:Высокий доход на старте|remote:Удалённая работа|fast:Быстрый вход без 6 лет вуза|social:Польза обществу|creative:Творческая свобода|growth:Быстрый карьерный рост|stable:Стабильность и надёжность|travel:Путешествия|team:Классная команда|science:Наука и открытия|freedom:Свободный график|prestige:Статус и признание|balance:Баланс работы и жизни|startup:Возможность запустить своё|learn:Постоянно учиться новому");
const TAGS=["Видеоигры","Монтаж видео","Рисование","Спорт","Блогинг","Робототехника","Чтение","Организация мероприятий","Музыка","Фотография","Программирование","Настольные игры","Путешествия","Кулинария","Волонтёрство","Конструкторы и 3D-печать"];

// База профессий: s — предметы, a — форматы, x — что в профессии есть из антипатий, g — цели, h — слова из хобби
const J=[
{n:"UX/UI-дизайнер",d:"Делает приложения и сайты понятными и красивыми: от схем экранов до готовых макетов.",s:["art","it","soc"],a:["idea","research"],x:["talk"],g:["remote","creative","fast","money"],h:["рис","дизайн","игр"],w:"Макеты в Figma, правки после обсуждений с разработчиками, интервью с пользователями, проверка гипотез.",e:"Русский, информатика / обществознание + портфолио (творческий экзамен)",q:"Заказчик просит «сделать кнопку заметнее», но на экране уже 7 кнопок.",o:[["Просто сделать кнопку огромной и красной","Быстро, но экран стал хуже. Дизайнер решает проблему, а не выполняет пожелание буквально.",0],["Убрать лишние кнопки и выделить главное действие","Верно! Приоритет и порядок на экране — главный инструмент дизайнера.",1],["Показать заказчику тест с 5 пользователями","Тоже сильный ход — данные убеждают лучше мнений, но требует времени.",1]]},
{n:"Биоинформатик",d:"Ищет закономерности в данных ДНК и белков с помощью кода — на стыке биологии и IT.",s:["bio","it","math"],a:["code","research"],x:["theory","paper"],g:["remote","money"],h:["чтен","наук"],w:"Python-скрипты, очистка данных секвенирования, чтение статей, обсуждение результатов с биологами.",e:"Математика, информатика / биология, русский",q:"Скрипт анализа выдал «революционный» результат на выборке из 6 образцов.",o:[["Сразу написать статью","Слишком рано: на 6 образцах легко получить случайность.",0],["Проверить на независимых данных и статистикой","Верно! Скепсис к собственным результатам — база профессии.",1],["Выкинуть образцы, которые «портят» картину","Так делать нельзя — это подгонка данных.",0]]},
{n:"Продакт-менеджер",d:"Решает, какой продукт делать и зачем: связывает пользователей, команду и бизнес.",s:["it","soc","math"],a:["manage","people","idea"],x:["talk","resp"],g:["money","remote"],h:["организ","блог","игр"],w:"Встречи с командой, разбор метрик, приоритизация задач, общение с пользователями и дизайнерами.",e:"Математика, информатика / обществознание, русский",q:"Разработчики успевают сделать только одну из двух фич к релизу.",o:[["Выбрать ту, что просит самый громкий клиент","Громкость ≠ ценность для большинства.",0],["Сравнить, какая фича сильнее двигает ключевую метрику","Верно! Решения на данных и целях продукта.",1],["Заставить команду делать обе в выходные","Короткий путь к выгоранию и багам.",0]]},
{n:"Инженер-робототехник",d:"Проектирует и программирует роботов: от складских тележек до промышленных манипуляторов.",s:["phys","it","math"],a:["hands","code"],x:["theory"],g:["money"],h:["робот","констр","игр"],w:"Сборка прототипов, отладка кода для контроллеров, тесты на стенде, чертежи.",e:"Математика, физика, информатика",q:"Робот-манипулятор на тесте дрожит при подъёме груза.",o:[["Увеличить скорость, чтобы «проскочить» дрожание","Станет только хуже.",0],["Проверить настройки регулятора и жёсткость крепления","Верно! Идём от причины к настройке.",1],["Заменить мотор на более мощный","Возможно, но дорого — сначала диагностика.",0]]},
{n:"Геймдизайнер",d:"Придумывает правила, уровни и механики игр — то, из-за чего в них интересно играть.",s:["it","art","lit"],a:["idea","code"],x:["talk"],g:["creative","remote"],h:["игр","рис","чтен"],w:"Балансировка параметров, документация механик, прототипы, плейтесты и обсуждения с командой.",e:"Русский, информатика / литература + портфолио",q:"На плейтесте игроки застревают на втором уровне и бросают игру.",o:[["Сделать уровень легче для всех","Может помочь, но не факт, что дело в сложности.",0],["Посмотреть, где именно застревают, и добавить подсказку","Верно! Наблюдение за игроками — основа работы.",1],["Сказать, что игроки «не доросли»","Виноват дизайн, а не игроки.",0]]},
{n:"Клинический психолог",d:"Помогает людям справляться с тревогой, кризисами и трудными эмоциями через разговор и методики.",s:["bio","soc"],a:["people","research"],x:["resp","theory"],g:["social"],h:["чтен","помо"],w:"Приём клиентов, ведение записей, супервизии, изучение литературы по терапии.",e:"Биология, русский, обществознание / химия",q:"Клиент на приёме говорит: «Просто скажите, что мне делать».",o:[["Дать чёткий совет","Приятно, но подменяет его самостоятельность.",0],["Задать вопросы, помогающие самому увидеть варианты","Верно! Терапия — про поддержку, а не про приказы.",1],["Перенаправить к другу","Уход от задачи.",0]]},
{n:"Аналитик данных",d:"Превращает таблицы в выводы: что работает, что нет и куда расти бизнесу.",s:["math","it"],a:["research","code"],x:["office","paper"],g:["remote","fast","money"],h:["игр","спорт"],w:"SQL-запросы, дашборды, чистка данных, презентации выводов команде.",e:"Математика, информатика, русский",q:"Продажи упали на 15%, руководитель просит объяснение к вечеру.",o:[["Назвать первую пришедшую причину","Рискованно: без проверки легко ошибиться.",0],["Разбить падение по регионам и каналам и найти источник","Верно! Декомпозиция — главный приём аналитика.",1],["Попросить ещё неделю","Иногда нужно, но сначала сделайте быстрый срез.",0]]},
{n:"Frontend-разработчик",d:"Пишет код того, что видит пользователь: сайты, кабинеты, интерактивные интерфейсы.",s:["it","math"],a:["code","idea"],x:[],g:["remote","fast","money"],h:["игр","монтаж","блог"],w:"Вёрстка и JavaScript, исправление багов, код-ревью, обсуждение задач с дизайнерами.",e:"Математика, информатика, русский (+ курсы и портфолио)",q:"На телефоне страница ломается, а на ноутбуке всё работает.",o:[["Сказать «у меня работает»","Классика, которая не помогает.",0],["Открыть режим эмуляции мобильного и найти сломанный стиль","Верно! Воспроизвести — значит наполовину исправить.",1],["Убрать мобильную версию","Это не решение.",0]]},
{n:"Видеопродюсер / монтажёр",d:"Собирает ролики, клипы и сериалы: сценарий, съёмка, монтаж, звук.",s:["art","lit"],a:["idea","manage"],x:["office"],g:["creative","fast","remote"],h:["монтаж","видео","блог","рис"],w:"Монтаж и цветокоррекция, согласование правок, поиск материалов, организация съёмок.",e:"Литература, русский + творческий конкурс",q:"Заказчик за час до дедлайна просит всё переделать.",o:[["Ночью переделать всё без вопросов","Выгорание — не стратегия.",0],["Уточнить, что именно нужно, и согласовать срок","Верно! Конкретика и честные сроки.",1],["Отказаться","Крайняя мера.",0]]},
{n:"Биотехнолог",d:"Создаёт лекарства, ферменты и материалы с помощью живых клеток и лабораторных методов.",s:["chem","bio"],a:["research","hands"],x:["theory"],g:["social"],h:["наук","чтен"],w:"Эксперименты в лаборатории, документирование опытов, анализ результатов, повторные тесты.",e:"Химия, биология, русский",q:"Эксперимент дал другой результат, чем ожидалось.",o:[["Записать ожидаемое","Это подгонка, так нельзя.",0],["Повторить опыт и проверить условия","Верно! Воспроизводимость — основа науки.",1],["Бросить гипотезу","Рано делать выводы.",0]]},
{n:"Архитектор",d:"Проектирует здания и пространства, где людям удобно жить и работать.",s:["art","math","phys"],a:["idea","hands"],x:["paper","resp"],g:["creative"],h:["рис","констр"],w:"Эскизы и 3D-модели, согласования, чертежи, работа с инженерами.",e:"Математика, русский + рисунок и композиция",q:"Заказчик хочет огромные окна, но это сильно увеличивает цену и тепло-потери.",o:[["Согласиться без вопросов","Обиды позже будут больше.",0],["Показать варианты с расчётом цены и комфорта","Верно! Проектирование — это компромиссы.",1],["Игнорировать пожелание","Так вы потеряете заказчика.",0]]},
{n:"Специалист по кибербезопасности",d:"Защищает системы от взломов — и сам ищет в них слабые места, пока их не нашли злоумышленники.",s:["it","math"],a:["code","research"],x:["talk"],g:["money","remote","fast"],h:["игр","робот"],w:"Мониторинг тревог, анализ логов, тесты защиты, обновление политик.",e:"Математика, информатика, русский",q:"Ночью система зафиксировала подозрительные входы с чужого IP.",o:[["Игнорировать до утра","Атака может уже идти.",0],["Заблокировать доступ и изучить логи","Верно! Сначала остановить, затем разбираться.",1],["Отключить весь сервер","Слишком радикально.",0]]},
{n:"Event-менеджер",d:"Организует концерты, форумы и фестивали так, чтобы всё случилось точно в срок.",s:["soc","lit","lang"],a:["people","manage","idea"],x:["resp","talk"],g:["creative"],h:["организ","мероприят","блог"],w:"Переговоры с подрядчиками, составление смет, логистика, работа на площадке.",e:"Обществознание, русский, иностранный",q:"За час до мероприятия не приехал звукорежиссёр.",o:[["Отменить мероприятие","Крайняя мера.",0],["Позвонить запасному специалисту и скорректировать программу","Верно! План Б и спокойствие.",1],["Ждать","Время уходит.",0]]},
{n:"Лингвист-локализатор",d:"Адаптирует игры, приложения и сайты под другие языки и культуры.",s:["lang","lit","it"],a:["research","people"],x:["theory"],g:["remote","fast"],h:["чтен","игр","язык"],w:"Перевод интерфейсов, проверка контекста, работа с глоссариями, тесты на локализацию.",e:"Иностранный язык, русский, литература",q:"Шутка из игры дословно не переводится.",o:[["Перевести дословно","Шутка потеряет смысл.",0],["Найти аналог в целевой культуре","Верно! Это и есть локализация.",1],["Убрать шутку","Иногда нужно, но сначала поищите аналог.",0]]}
];

ACT.teach="Объяснять и обучать других";ALIAS.teach="people";EX.teach=["Клинический психолог","Лингвист-локализатор","Продакт-менеджер"];
const ENV=L("remote:Удалёнка из дома|office:Современный офис|lab:Лаборатория|prod:Производство / цех|trip:Командировки и поездки|studio:Творческая студия|free:Фриланс|startup:Стартап|corp:Крупная компания|clinic:Клиника / кабинет|field:На выезде, «в поле»|school:Университет / школа|coworking:Коворкинг|state:Госорганизация|abroad:Работа в другой стране|events:Площадки и мероприятия");
const HOB=Object.fromEntries(TAGS.map(t=>[t,t]));
const SA={econ:["soc","math"],geo:["bio","phys"],tech:["phys","art"],music:["art"],psy:["soc","bio"]};
K["Видеопродюсер / монтажёр"].push("фото","музык","звук");K["Event-менеджер"].push("волонтёр","путешеств");K["Клинический психолог"].push("волонтёр","настольн");K["Лингвист-локализатор"].push("путешеств","кулинар");K["Архитектор"].push("конструктор","фото");K["Геймдизайнер"].push("настольн");K["Инженер-робототехник"].push("конструктор","печать");
const m=(e,h,t,g,r,a,b)=>({e:e.split(","),h,t:t?t.split(","):[],g:g.split(","),r,a,b:b.split(",")});
const M={
"UX/UI-дизайнер":m("remote,office,studio,free,startup,coworking",2,"sit","remote,freedom,creative,growth,startup","Вход конкурентный: джуниору нужно портфолио из 3–5 кейсов.","Начни с графического дизайна или вёрстки — порог ниже, UX добавишь позже.","Графический дизайнер,Продуктовый аналитик,Frontend-разработчик"),
"Биоинформатик":m("remote,lab,office,school,corp",3,"sit,theory","remote,science,stable,learn","Нужна сильная база и в биологии, и в коде — часто магистратура.","Старт через аналитика данных или лаборанта-исследователя с Python.","Аналитик данных,Data scientist,Биотехнолог"),
"Продакт-менеджер":m("office,remote,startup,corp,coworking",3,"stress,resp","money,growth,startup,team","Обычно приходят из смежных ролей, а не сразу после школы; ответственность высокая.","Начни с проектного координатора или аналитика, потом вырастешь в продакта.","Проджект-менеджер,Продуктовый аналитик,UX-исследователь"),
"Инженер-робототехник":m("lab,prod,office,startup,school,corp",3,"theory,sit","science,stable,growth,money,learn","Нужна крепкая физмат-база, технический вуз занимает 4–6 лет.","Попробуй техникум, кружки робототехники и работу инженера-наладчика.","Инженер-электронщик,Embedded-программист,Техник-наладчик"),
"Геймдизайнер":m("studio,remote,startup,office,free",3,"sit,stress","creative,freedom,remote,team","Индустрия конкурентная: много «джунов» на вакансию, бывают авралы перед релизом.","Начни с тестировщика игр или левел-дизайна — самый мягкий вход.","Тестировщик игр,Сценарист,Продуктовый дизайнер"),
"Клинический психолог":m("clinic,school,state,free,remote,office",3,"resp,talk,theory,stress","social,stable,balance,learn","Эмоционально нелёгкая работа; нужны диплом, практика и своя супервизия.","Попробуй волонтёрство на горячих линиях или роль помощника школьного психолога.","HR-специалист,Коуч,Социальный работник"),
"Аналитик данных":m("remote,office,corp,startup,free,coworking",2,"sit,paper,mono","remote,money,fast,growth,balance","Рынок джунов стал плотнее: нужны SQL, Python и 2–3 проекта в портфолио.","Начни с Excel/BI-аналитики — войти проще, глубже уйдёшь потом.","BI-аналитик,Data scientist,Продуктовый аналитик"),
"Frontend-разработчик":m("remote,office,startup,corp,free,coworking",1,"sit","remote,money,fast,freedom,learn","Джунов много, нужен реальный проект; работа сидячая.","Вёрстка на фрилансе или QA-тестировщик — быстрый старт.","Тестировщик,UX/UI-дизайнер,Backend-разработчик"),
"Видеопродюсер / монтажёр":m("studio,free,remote,events,startup",1,"stress","creative,freedom,fast,remote","Доход в начале нестабилен, дедлайны плотные.","Начни с монтажа коротких видео для блогеров и малого бизнеса.","SMM-менеджер,Режиссёр монтажа,Моушн-дизайнер"),
"Биотехнолог":m("lab,school,prod,corp,state",3,"theory,blood","science,social,stable,learn","Долгая учёба и лабораторная рутина; результата приходится ждать.","Попробуй лаборантом или в научных кружках вуза.","Биоинформатик,Специалист по контролю качества,Научный журналист"),
"Архитектор":m("studio,office,field,free,corp",3,"paper,resp,stress","creative,prestige,growth","Долгая учёба и жёсткие согласования; на старте мало самостоятельных проектов.","Попробуй 3D-визуализацию или дизайн интерьеров.","Дизайнер интерьеров,3D-визуализатор,Градостроитель"),
"Специалист по кибербезопасности":m("remote,office,corp,state,startup,lab",2,"sit,stress,mono","money,remote,fast,growth,stable,learn","Нужно много практики и самообучения; ночные инциденты бывают.","Начни с поддержки / сисадмина и соревнований CTF.","Сисадмин,Backend-разработчик,Аналитик безопасности"),
"Event-менеджер":m("events,office,field,trip,free,corp",2,"stress,resp,talk,early","creative,team,travel,social","Высокая нагрузка перед событиями и ответственность за срывы.","Начни волонтёром на мероприятиях или ассистентом организатора.","PR-менеджер,Продюсер,Проджект-менеджер"),
"Лингвист-локализатор":m("remote,free,office,studio,abroad,school",1,"sit","remote,freedom,travel,balance,learn","Часть работы берут на себя нейросети: ценятся узкие области и знание контекста.","Добавь специализацию — игры, медицина, право.","Контент-менеджер,Редактор,Менеджер международных проектов")};
const hobT=a=>a.h.join(" ")+" "+(a.tx.h||""),genT=a=>[a.tx.s,a.tx.a,a.tx.e,a.tx.g].join(" ");
function calc(p,a){
 const mm=M[p.n],ca=[...new Set(a.a.map(k=>ALIAS[k]||k))],sx=[...new Set(a.s.flatMap(k=>SA[k]||[k]))];
 return {mm,sc:p.s.filter(v=>sx.includes(v)).length,ac:p.a.filter(v=>ca.includes(v)).length+a.a.filter(k=>(EX[k]||[]).includes(p.n)).length*.75,en:mm.e.filter(v=>a.e.includes(v)).length,g:p.g.concat(mm.g).filter(v=>a.g.includes(v)).length,hb:Math.min(4,kw(p,hobT(a)).length),tx:Math.min(3,kw(p,genT(a)).length),cf:[...new Set(p.x.concat(mm.t))].filter(v=>a.x.includes(v)),ax:Math.min(2,kw(p,a.tx.x).length)};
}
function real(p,a,c){
 const mm=c.mm,pc=(x,n)=>n?Math.min(100,Math.round(100*x/n)):null;
 const F=[[pc(c.en,a.e.length),.3],[pc(c.g,a.g.length),.25],[pc(c.ac,a.a.length),.2]].filter(f=>f[0]!==null);
 const w=F.reduce((s,f)=>s+f[1],0),b=w?F.reduce((s,f)=>s+f[0]*f[1],0)/w:70;
 const val=Math.max(25,Math.min(97,Math.round(b*.7+[0,100,72,45][mm.h]*.3-c.cf.length*6)));
 const me=a.e.filter(v=>!mm.e.includes(v)).map(v=>"«"+ENV[v]+"»"),mg=a.g.filter(v=>!p.g.concat(mm.g).includes(v)).map(v=>"«"+GOAL[v].toLowerCase()+"»"),rk=[];
 if(mm.h>=2)rk.push(mm.r);
 if(me.length)rk.push("Среда: "+me.slice(0,3).join(", ")+" — здесь встречается редко.");
 if(c.cf.length)rk.push("Из твоих «не хочу» тут бывает: "+c.cf.map(v=>ANTI[v].toLowerCase()).join(", ")+".");
 if(mg.length)rk.push("Из приоритетов это здесь не главное: "+mg.slice(0,2).join(", ")+".");
 return {val,rk:rk.slice(0,4),sub:[["Среда",pc(c.en,a.e.length)],["Цели",pc(c.g,a.g.length)],["Занятия",pc(c.ac,a.a.length)]].filter(x=>x[1]!==null)};
}
function rank(a){
 const R=J.filter(p=>!a.no.includes(p.n)).map(p=>{const c=calc(p,a);return {p,c,r:c.sc*3+c.ac*4+c.en*3+c.g*2+c.hb*3+c.tx*2-c.cf.length*5-c.ax*3+(a.yes.includes(p.n)?6:0)}});
 const mx=Math.max(8,3*Math.min(3,a.s.length)+4*Math.min(3,a.a.length)+3*Math.min(3,a.e.length)+2*Math.min(3,a.g.length)+(hobT(a).trim()?6:0)+(genT(a).trim()?4:0))*.7;
 R.sort((x,y)=>y.r-x.r);
 return R.slice(0,3).map(o=>({...o,pct:Math.max(38,Math.min(98,Math.round(50+o.r/mx*46))),...real(o.p,a,o.c),more:R.slice(3,5).map(z=>z.p.n)}));
}
const why=(p,a,c)=>{
 const o=[],q=(s,n)=>s.trim().slice(0,n);
 const s=a.s.filter(v=>(SA[v]||[v]).some(z=>p.s.includes(z))).map(v=>SUBJ[v].toLowerCase());
 const ac=a.a.filter(v=>p.a.includes(ALIAS[v]||v)||(EX[v]||[]).includes(p.n)).map(v=>ACT[v].toLowerCase());
 const en=a.e.filter(v=>c.mm.e.includes(v)).map(v=>ENV[v].toLowerCase()),gl=a.g.filter(v=>p.g.concat(c.mm.g).includes(v)).map(v=>GOAL[v].toLowerCase());
 if(s.length)o.push("тебе нравится "+s.join(", "));
 if(ac.length)o.push("тебе близко: "+ac.slice(0,3).join("; "));
 if(en.length)o.push("здесь реально встретить нужную среду: "+en.slice(0,3).join(", "));
 if(kw(p,hobT(a)).length)o.push("твои хобби ("+a.h.concat(a.tx.h?[q(a.tx.h,40)]:[]).slice(0,4).join(", ")+") пересекаются с этой сферой");
 if(a.tx.a&&kw(p,a.tx.a).length)o.push("в твоих словах «"+q(a.tx.a,60)+"» есть близкие мотивы");
 else if(genT(a).trim()&&kw(p,genT(a)).length)o.push("в твоих текстовых ответах («"+q(genT(a),50)+"») есть близкие мотивы");
 if(gl.length)o.push("совпадают приоритеты: "+gl.slice(0,3).join(", "));
 const nx=a.x.filter(v=>!p.x.concat(c.mm.t).includes(v)).length;
 if(nx)o.push("профессия обходит "+nx+" из твоих стоп-факторов");
 return o.length?"Потому что "+o.join("; ")+".":"Это направление пересекается с общим профилем твоих ответов — присмотрись к нему.";
};
const Chip=({on,onClick,children,dis})=>html`<button onClick=${onClick} disabled=${dis&&!on} className=${"text-left px-3.5 py-2.5 rounded-2xl border text-sm font-medium transition-all duration-200 "+(on?"bg-gradient-to-br from-indigo-600 to-violet-600 text-white border-transparent shadow-lg shadow-indigo-200 scale-[1.03]":"bg-white/80 text-slate-700 border-slate-200 hover:border-indigo-300 hover:-translate-y-0.5 hover:shadow-md "+(dis?"opacity-40 cursor-not-allowed":""))}>${children}</button>`;
const Bar=({l,v,c})=>html`<div><div className="flex justify-between text-xs font-medium text-slate-600 mb-1"><span>${l}</span><span>${v}%</span></div><div className="h-2 rounded-full bg-slate-100 overflow-hidden"><div className=${"h-full rounded-full transition-all duration-700 "+c} style=${{width:v+"%"}}></div></div></div>`;
const Badge=({children,c})=>html`<span className=${"inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold "+c}>${children}</span>`;

const STEPS=[
 {k:"s",e:"📚",t:"Какие предметы тебе заходят?",sub:"Выбери до 5. Оценки не важны — важен интерес",o:SUBJ,m:5,ph:"Например: люблю разбираться, как всё устроено..."},
 {k:"a",e:"⚡",t:"Что тебе нравится делать?",sub:"Выбери до 5 вариантов и при желании дополни своими словами",o:ACT,m:5,ph:"Напиши своими словами, от каких занятий у тебя загораются глаза..."},
 {k:"e",e:"🏡",t:"Где и в какой среде ты хочешь этим заниматься?",sub:"Выбери до 5 мест, где тебе было бы комфортно",o:ENV,m:5,ph:"Например: хочу в команде, но чтобы иногда можно было из дома..."},
 {k:"h",e:"🎮",t:"Чем занимаешься в свободное время?",sub:"Хобби говорят о тебе много — мы даём им повышенный вес",o:HOB,m:8,ph:"Например: снимаю ролики про игры, собираю модели..."},
 {k:"x",e:"🚫",t:"Чего точно не хочется?",sub:"«Не хочу» — тоже честная информация",o:ANTI,m:6,ph:"Например: не хочу делать одно и то же каждый день..."},
 {k:"g",e:"🎯",t:"Что для тебя важно в работе?",sub:"Выбери до 5 приоритетов",o:GOAL,m:5,ph:"Например: хочу видеть, что моя работа кому-то помогает..."}
];
const SUP=["Нет «правильных» ответов — отвечай как чувствуешь","Не нужно знать точно: достаточно того, что откликается","Среда сильно влияет на то, понравится ли работа","Даже «ничего особенного» — отличная подсказка","Это не слабость, это знание о себе","Ничего не фиксируется навсегда: потом можно пересобрать подборку"];
const ST=["Анализируем пересечение твоих интересов...","Отсекаем профессии с твоими стоп-факторами...","Формируем персональные рекомендации..."];

const SIM=p=>[
 {t:"Утро: старт",q:"Ты — «"+p.n+"». Первые полчаса рабочего дня. С чего начнёшь?",o:[["Составлю план и выберу главное","Спокойный старт снижает хаос.",-5,5],["Возьмусь за самое интересное","Заряд драйва, но срочное может подождать.",5,12],["Отвечу на все сообщения","Реактивный режим: чуть тревожнее.",8,-5]]},
 {t:"Основная работа",q:"Большую часть дня занимает: "+p.w+" Как тебе такая рутина?",o:[["Это моё — втянусь","Отличный знак: рутина — это 80% любой работы.",-2,14],["Терпимо","Нормально, к рутине можно привыкнуть.",4,3],["Скучновато","Честный ответ — это ценная информация.",10,-10]]},
 {t:"Неожиданность",q:p.q,o:p.o.map(o=>[o[0],o[1],o[2]?-4:14,o[2]?8:-6])},
 {t:"Итог дня",q:"День закончился. Что чувствуешь?",o:[["Хочу такого ещё","Хороший знак.",-5,10],["Устал(а), но доволен(на)","Для работы это нормально.",3,4],["Выжат(а) — вряд ли моё","Тоже ответ. Это данные, а не провал.",10,-10]]}
];

function Sim({p,close,adj}){
 const S=SIM(p),[i,setI]=useState(0),[c,setC]=useState(null),[v,setV]=useState([30,50]),[done,setD]=useState(false),cl=x=>Math.max(0,Math.min(100,x));
 const pick=k=>{if(c!==null)return;const o=S[i].o[k];setC(k);setV(x=>[cl(x[0]+o[2]),cl(x[1]+o[3])])};
 const next=()=>{if(i<3){setI(i+1);setC(null)}else setD(true)};
 const good=v[1]>=65&&v[0]<=55,bad=v[0]>65||v[1]<45;
 return html`<div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-3" onClick=${close}>
  <div className="fi bg-white rounded-3xl p-5 sm:p-6 w-full max-w-lg max-h-[92vh] overflow-auto" onClick=${e=>e.stopPropagation()}>
   <div className="flex justify-between items-start mb-3"><div><${Badge} c="bg-indigo-100 text-indigo-700">Один день в профессии<//><div className="text-lg font-bold text-slate-900 mt-1">${p.n}</div></div><button onClick=${close} className="p-2 rounded-full hover:bg-slate-100"><${Ic} n="x"/></button></div>
   <div className="grid grid-cols-2 gap-3 mb-4"><${Bar} l="Стресс" v=${v[0]} c="bg-rose-400"/><${Bar} l="Вовлечённость" v=${v[1]} c="bg-emerald-500"/></div>
   ${!done?html`<div key=${i} className="fi">
    <div className="text-xs font-semibold text-indigo-600 mb-1">Этап ${i+1} из 4 · ${S[i].t}</div>
    <p className="bg-indigo-50 text-slate-800 rounded-2xl p-4 text-sm mb-3">${S[i].q}</p>
    <div className="space-y-2">${S[i].o.map((o,k)=>html`<button key=${k} disabled=${c!==null} onClick=${()=>pick(k)} className=${"w-full text-left p-3 rounded-2xl border text-sm transition "+(c===k?"border-indigo-500 bg-indigo-50":"border-slate-200 hover:border-indigo-300")}>${o[0]}</button>`)}</div>
    ${c!==null&&html`<div className="fi mt-3 p-3 rounded-2xl bg-slate-50 text-sm text-slate-700">${S[i].o[c][1]}<button onClick=${next} className="mt-3 w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-semibold">${i<3?"Дальше":"Показать итог"}</button></div>`}
   </div>`:html`<div className="fi">
    <div className=${"p-4 rounded-2xl text-sm "+(good?"bg-emerald-50 text-emerald-900":bad?"bg-amber-50 text-amber-900":"bg-slate-50 text-slate-800")}><b>Итог дня.</b> ${good?"Похоже, этот ритм тебе заходит: интерес высокий, стресс в норме.":bad?"Судя по ответам, такой ритм тебе не очень подходит. Это ценная находка, а не провал: лучше узнать сейчас.":"Ощущения смешанные — это нормально. Пройди симулятор ещё одной профессии или поговори с человеком из сферы."}</div>
    <div className="mt-3 space-y-2">
     <button onClick=${()=>adj(p.n,"yes")} className=${"w-full py-3 rounded-2xl font-semibold "+(good?"bg-gradient-to-r from-indigo-600 to-violet-600 text-white":"border border-slate-300 text-slate-700")}>Это моё — усилить в подборке</button>
     <button onClick=${()=>adj(p.n,"no")} className=${"w-full py-3 rounded-2xl font-semibold "+(bad?"bg-gradient-to-r from-rose-500 to-orange-400 text-white":"border border-slate-300 text-slate-700")}>Это не моё — скорректировать подборку</button>
     <button onClick=${close} className="w-full py-2 text-sm text-slate-500">Закрыть без изменений</button>
    </div></div>`}
  </div></div>`;
}

function Card({r,a,i,adj}){
 const [sim,setSim]=useState(false),{p,pct,val,rk,sub,c,more}=r,mm=c.mm,col=val>=75?"bg-emerald-500":val>=55?"bg-amber-400":"bg-rose-400";
 return html`<div className="fi bg-white/90 rounded-3xl border border-slate-200 shadow-sm hover:shadow-lg transition p-5 sm:p-6" style=${{animationDelay:i*120+"ms"}}>
  <div className="flex items-center justify-between mb-2"><${Badge} c="bg-indigo-50 text-indigo-700">#${i+1} в твоём топе<//><span className="px-3 py-1 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-bold shadow">${pct}% совпадение</span></div>
  <h3 className="text-xl font-bold text-slate-900">${p.n}</h3>
  <p className="text-slate-600 text-sm mt-1">${p.d}</p>
  <div className="mt-4 space-y-3 text-sm">
   <div className="p-3 rounded-2xl bg-indigo-50"><b className="text-indigo-700">Почему это подходит тебе</b><p className="text-slate-700 mt-1">${why(p,a,c)}</p></div>
   <div className="p-3 rounded-2xl bg-slate-50"><b className="text-slate-800">Из чего состоит 80% рабочего дня</b><p className="text-slate-600 mt-1">${p.w}</p></div>
   <div className="p-3 rounded-2xl bg-slate-50"><b className="text-slate-800">Что сдавать для поступления</b><p className="text-slate-600 mt-1">${p.e}</p></div>
   <div className="p-4 rounded-2xl border border-slate-200 bg-white">
    <div className="flex justify-between items-center mb-2"><b className="text-slate-800">Реалистичность</b><${Badge} c=${val>=75?"bg-emerald-100 text-emerald-700":val>=55?"bg-amber-100 text-amber-700":"bg-rose-100 text-rose-700"}>${val>=75?"хорошие шансы":val>=55?"реально, но есть нюансы":"будет непросто"}<//></div>
    <${Bar} l="Насколько твой запрос совпадает с реальностью профессии" v=${val} c=${col}/>
    <div className="grid grid-cols-3 gap-2 mt-3">${sub.map(([l,v])=>html`<div key=${l} className="text-center rounded-xl bg-slate-50 py-2"><div className="text-lg font-bold text-slate-800">${v}%</div><div className="text-[11px] text-slate-500">${l}</div></div>`)}</div>
    ${rk.length?html`<ul className="mt-3 space-y-1 text-amber-900 bg-amber-50 rounded-xl p-3">${rk.map(t=>html`<li key=${t}>• ${t}</li>`)}</ul>`:html`<p className="mt-3 text-emerald-700">Серьёзных несостыковок с твоим запросом не видно.</p>`}
   </div>
   ${rk.length>0&&html`<div className="p-3 rounded-2xl bg-violet-50 text-violet-900"><b>Варианты получше</b><p className="mt-1">${mm.a}</p>${more.length?html`<p className="mt-1">Рядом по профилю: ${more.join(", ")}.</p>`:null}</div>`}
  </div>
  <button onClick=${()=>setSim(true)} className="mt-4 w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-slate-900 text-white font-semibold hover:bg-indigo-700 transition"><${Ic} n="pl" c="w-4 h-4"/> Прожить день в этой профессии</button>
  ${sim&&html`<${Sim} p=${p} close=${()=>setSim(false)} adj=${(n,k)=>{setSim(false);adj(n,k)}}/>`}
 </div>`;
}

const A0=()=>({s:[],a:[],e:[],h:[],x:[],g:[],tx:{},no:[],yes:[]});
function App(){
 const [st,setSt]=useState(-1),[a,setA]=useState(A0()),[ls,setLs]=useState(0);
 const tg=(k,v,m)=>setA(o=>({...o,[k]:o[k].includes(v)?o[k].filter(z=>z!==v):o[k].length<m?[...o[k],v]:o[k]}));
 const adj=(n,k)=>setA(o=>({...o,no:k==="no"?[...o.no,n]:o.no,yes:k==="yes"?[...o.yes,n]:o.yes}));
 useEffect(()=>{
  if(st!==6)return;
  setLs(0);
  const i=setInterval(()=>setLs(x=>Math.min(x+1,2)),850),t=setTimeout(()=>setSt(7),2500);
  return()=>{clearInterval(i);clearTimeout(t)};
 },[st]);
 const reset=()=>{setA(A0());setSt(-1)};
 const wrap=c=>html`<div className="min-h-screen"><div className="max-w-3xl mx-auto px-4 py-8 sm:py-14">${c}</div></div>`;

 if(st===-1)return wrap(html`<div className="fi text-center">
  <${Badge} c="bg-white border border-indigo-100 text-indigo-700 shadow-sm"><${Ic} n="sp" c="w-3.5 h-3.5 mr-1"/> Профориентация без стресса<//>
  <h1 className="mt-5 text-3xl sm:text-5xl font-extrabold leading-tight bg-gradient-to-r from-slate-900 via-indigo-700 to-violet-600 bg-clip-text text-transparent">Найди свою профессию без скучных тестов на 100 вопросов</h1>
  <p className="mt-4 text-slate-600 text-base sm:text-lg max-w-xl mx-auto">Алгоритм проанализирует реальные интересы, предметы, хобби и желаемую среду, чтобы предложить 3 точных направления. Здесь нет неправильных ответов, а выбор можно пересмотреть в любой момент.</p>
  <button onClick=${()=>setSt(0)} className="mt-7 inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-lg font-bold shadow-xl shadow-indigo-200 hover:-translate-y-0.5 transition">Начать подбор <${Ic} n="arr"/></button>
  <div className="mt-10 grid sm:grid-cols-3 gap-3 text-left">${[["clk","3 минуты вместо часа","Шесть коротких шагов вместо длинной анкеты."],["ban","Учёт твоих антипатий","Отсекаем то, что тебе точно не подойдёт."],["tg","Реальные задачи, а не теория","Честная рутина, шансы и симулятор рабочего дня."]].map(([ic,t,d])=>html`<div key=${t} className="bg-white/80 backdrop-blur border border-slate-200 rounded-2xl p-4 hover:shadow-md transition"><div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-100 to-violet-100 text-indigo-600 flex items-center justify-center mb-3"><${Ic} n=${ic}/></div><b className="text-slate-900">${t}</b><p className="text-sm text-slate-500 mt-1">${d}</p></div>`)}</div>
 </div>`);

 if(st===6)return wrap(html`<div className="text-center py-20 fi">
  <div className="w-16 h-16 mx-auto rounded-full border-4 border-indigo-100 border-t-indigo-600 animate-spin"></div>
  <p key=${ls} className="fi mt-8 text-lg font-semibold text-slate-800">${ST[ls]}</p>
  <div className="mt-6 h-2 max-w-xs mx-auto bg-indigo-100 rounded-full overflow-hidden"><div className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full" style=${{animation:"ld 2.5s linear forwards"}}></div></div>
 </div>`);

 if(st===7){
  const res=rank(a);
  // TODO: Подключить OpenAI / Gemini API здесь, передав собранный JSON-профиль пользователя
  const profile=JSON.stringify({subjects:a.s.map(k=>SUBJ[k]),activities:a.a.map(k=>ACT[k]),environment:a.e.map(k=>ENV[k]),hobbies:a.h,antiFactors:a.x.map(k=>ANTI[k]),goals:a.g.map(k=>GOAL[k]),freeText:a.tx},null,2);
  return wrap(html`<div>
   <div className="text-center mb-6 fi"><h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Твои 3 направления</h2><p className="text-slate-500 mt-1">Это идеи для размышления, а не приговор. Выбор можно менять.</p></div>
   ${a.no.length>0&&html`<div className="mb-4 p-3 rounded-2xl bg-violet-50 text-violet-900 text-sm flex justify-between gap-3"><span>Подборка обновлена: убрали «${a.no.join("», «")}».</span><button onClick=${()=>setA(o=>({...o,no:[]}))} className="font-semibold underline shrink-0">Вернуть</button></div>`}
   <div className="space-y-5">${res.map((r,i)=>html`<${Card} key=${r.p.n} r=${r} a=${a} i=${i} adj=${adj}/>`)}</div>
   <div className="mt-6 rounded-3xl p-5 bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200 fi">
    <h3 className="font-bold text-emerald-900">План Б: выбор — не приговор</h3>
    <p className="text-sm text-emerald-900/80 mt-1">Многие люди со временем меняют направление, а накопленные навыки переносятся. Вот смежные роли, куда можно будет перейти позже:</p>
    <div className="mt-3 space-y-2">${res.map(r=>html`<div key=${r.p.n} className="text-sm bg-white/70 rounded-xl p-3"><b className="text-slate-800">${r.p.n}</b> → ${M[r.p.n].b.join(" · ")}</div>`)}</div>
   </div>
   <div className="mt-6 p-4 rounded-2xl border border-dashed border-indigo-300 bg-indigo-50/50 text-sm text-slate-600">
    <b className="text-indigo-700">Скоро: персональный разбор от ИИ.</b> Здесь будет вызов LLM API с твоим профилем.
    <details className="mt-2"><summary className="cursor-pointer text-indigo-600">Показать JSON-профиль</summary><pre className="mt-2 p-3 bg-white rounded-xl overflow-x-auto text-xs">${profile}</pre></details>
   </div>
   <button onClick=${reset} className="mt-6 w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl border border-slate-300 bg-white font-semibold text-slate-700 hover:bg-slate-50"><${Ic} n="re" c="w-4 h-4"/> Пройти заново</button>
  </div>`);
 }

 const S=STEPS[st],val=a[S.k],tv=a.tx[S.k]||"";
 return wrap(html`<div>
  <div className="flex items-center justify-between text-xs font-semibold text-slate-500 mb-2"><span>Шаг ${st+1} из 6</span><span>${Math.round((st+1)/6*100)}%</span></div>
  <div className="h-2 bg-indigo-100 rounded-full overflow-hidden mb-6"><div className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full transition-all duration-500" style=${{width:(st+1)/6*100+"%"}}></div></div>
  <div key=${st} className="fi">
   <div className="text-3xl mb-1">${S.e}</div>
   <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">${S.t}</h2>
   <p className="text-slate-500 mt-1">${S.sub}</p>
   <p className="text-xs text-indigo-500 mt-1 mb-5">💜 ${SUP[st]}</p>
   <div className="grid gap-2.5 grid-cols-2 sm:grid-cols-3">${Object.entries(S.o).map(([k,l])=>html`<${Chip} key=${k} on=${val.includes(k)} dis=${val.length>=S.m} onClick=${()=>tg(S.k,k,S.m)}>${l}<//>`)}</div>
   <div className="mt-5"><label className="block text-sm font-semibold text-slate-700 mb-2">Свой вариант или подробнее</label><textarea value=${tv} onChange=${e=>setA({...a,tx:{...a.tx,[S.k]:e.target.value}})} rows="3" placeholder=${S.ph} className="w-full p-4 rounded-2xl border border-slate-200 bg-white/80 focus:outline-none focus:ring-2 focus:ring-indigo-400 text-sm"></textarea></div>
  </div>
  <div className="flex gap-3 mt-8">
   <button onClick=${()=>setSt(st-1)} className="flex items-center gap-2 px-5 py-3 rounded-2xl border border-slate-300 bg-white font-semibold text-slate-700 hover:bg-slate-50"><${Ic} n="back" c="w-4 h-4"/> Назад</button>
   <button disabled=${!val.length&&!tv.trim()} onClick=${()=>setSt(st+1)} className="flex-1 flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-bold shadow-lg shadow-indigo-200 disabled:opacity-40 disabled:cursor-not-allowed transition">${st===5?"Получить результат":"Далее"} <${Ic} n=${st===5?"sp":"arr"} c="w-4 h-4"/></button>
  </div>
 </div>`);
}
ReactDOM.createRoot(document.getElementById("root")).render(html`<${App}/>`);
</script>
</body>
</html>
