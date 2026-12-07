import type { LocationId } from '../game/locations'
import { LOCATIONS } from '../game/locations'

export type CampaignChapterId = LocationId

export interface CampaignChapter {
  id: CampaignChapterId
  stage: number
  /** Босс, которого нужно повалить, чтобы закрыть главу. */
  bossId: string
}

export interface CampaignChapterDef extends CampaignChapter {
  location: (typeof LOCATIONS)[number]
}

/**
 * Порядок глав маршрута. Победа в главе открывает следующую локацию,
 * кроме финальной — после неё маршрут пройден.
 */
export const CAMPAIGN: CampaignChapter[] = [
  { id: 'apartment', stage: 1, bossId: 'overload_boss' },
  { id: 'basement', stage: 2, bossId: 'overload_boss' },
  { id: 'roof', stage: 3, bossId: 'overload_boss' },
  { id: 'circuit', stage: 4, bossId: 'boss_blackout' },
]

export const CAMPAIGN_CHAPTERS: CampaignChapterDef[] = CAMPAIGN.map((chapter) => ({
  ...chapter,
  location: LOCATIONS.find((item) => item.id === chapter.id) ?? LOCATIONS[0],
}))

export const CAMPAIGN_LENGTH = CAMPAIGN_CHAPTERS.length

export const CAMPAIGN_BY_ID: Record<CampaignChapterId, CampaignChapterDef> = Object.fromEntries(
  CAMPAIGN_CHAPTERS.map((chapter) => [chapter.id, chapter]),
) as Record<CampaignChapterId, CampaignChapterDef>

export function isCampaignLocation(id: LocationId): id is CampaignChapterId {
  return id in CAMPAIGN_BY_ID
}

function chapterOrFirst(id: LocationId): CampaignChapterDef {
  return CAMPAIGN_BY_ID[id as CampaignChapterId] ?? CAMPAIGN_CHAPTERS[0]
}

export function chapterStage(id: LocationId): number {
  return chapterOrFirst(id).stage
}

export function campaignLocationAt(stage: number): CampaignChapterDef {
  return (
    CAMPAIGN_CHAPTERS.find((chapter) => chapter.stage === stage) ?? CAMPAIGN_CHAPTERS[0]
  )
}

/** Сколько этапов (глав) игрок уже прошёл при текущем рубеже маршрута. */
export function campaignProgress(stage: number): number {
  return Math.min(Math.max(1, stage) - 1, CAMPAIGN_LENGTH)
}

/** Финальная глава пройдена — маршрут закрыт целиком. */
export function isCampaignComplete(
  victories: Partial<Record<LocationId, number>>,
): boolean {
  const finalChapter = CAMPAIGN_CHAPTERS[CAMPAIGN_LENGTH - 1]
  return (victories[finalChapter.id] ?? 0) > 0
}

export interface StoryLine {
  speaker: string
  accent: string
  text: string
  textBe: string
}

export interface StoryScene {
  title: string
  titleBe: string
  caption: string
  captionBe: string
  location: LocationId
  lines: StoryLine[]
}

const RAZRYAD = '#5eead4'
const VOICE = '#f2b84b'
const METER = '#fb7185'
export const CAMPAIGN_ACCENT = '#a5b4fc'

const ENDING_SCENES: Record<CampaignChapterId, StoryScene[]> = {
  apartment: [
    {
      title: 'Рассвет за окном',
      titleBe: 'Світанак за акном',
      caption: 'Эпизод 1 · Ночная квартира',
      captionBe: 'Эпізод 1 · Начная кватэра',
      location: 'apartment',
      lines: [
        {
          speaker: 'Разряд',
          accent: RAZRYAD,
          text: 'Перегрузка сети разлетелась искрами — и телевизор впервые за всю ночь замолчал. Свет в квартире дрогнул и выровнялся.',
          textBe: 'Перагрузка сеткі разляцелася іскрамі — і тэлевізар упершыню за ўсю ноч змоўк. Святло ў кватэры дрыгнула і выраўнялася.',
        },
        {
          speaker: 'Голос в темноте',
          accent: VOICE,
          text: 'Хорошо. Квартира дышит. Но перегрузка пришла снаружи — по кабелю, из подъезда. Щиток в подвале, Разряд. Туда.',
          textBe: 'Добра. Кватэра дыхае. Але перагрузка прыйшла звонку — па кабелі, з пад’езда. Шчыток у падвале, Разрад. Туды.',
        },
        {
          speaker: 'Разряд',
          accent: RAZRYAD,
          text: 'Подвал. Конечно, везде, где темно, сыро и пахнет озоном. Иду. Не теряй меня из виду.',
          textBe: 'Склеп. Вядома, усюды, дзе цёмна, вільготна і пахне азонам. Іду. Не губляй мяне з поля зроку.',
        },
        {
          speaker: 'Счётчик',
          accent: METER,
          text: 'НИЖE… НИЖЭ… НИЖЭ…',
          textBe: 'НІЖЭЙ… НІЖЭЙ… НІЖЭЙ…',
        },
      ],
    },
    {
      title: 'Щиток в подвале',
      titleBe: 'Шчыток у склепе',
      caption: 'Подвал · падение напряжения',
      captionBe: 'Склеп · падзенне напружання',
      location: 'basement',
      lines: [
        {
          speaker: 'Голос в темноте',
          accent: VOICE,
          text: 'Щиток уже греется. Тот, кто это начал, хочет, чтобы дом погас целиком — от квартиры до крыши.',
          textBe: 'Шчыток ужо граецца. Той, хто гэта пачаў, хоча, каб дом пагас цалкам — ад кватэры да даху.',
        },
        {
          speaker: 'Разряд',
          accent: RAZRYAD,
          text: 'Тогда начнём снизу. Варто знать, с чего всё началось, прежде чем лезть наверх.',
          textBe: 'Тады пачнём знізу. Варта ведаць, з чаго ўсё пачалося, перш чым лезці наверх.',
        },
      ],
    },
    {
      title: 'Сосед ещё спит',
      titleBe: 'Сусед яшчэ спіць',
      caption: 'Второй эпилог квартиры',
      captionBe: 'Другі эпілог кватэры',
      location: 'apartment',
      lines: [
        {
          speaker: 'Разряд',
          accent: RAZRYAD,
          text: 'За стеной сосед снова забыл зарядку в розетке. Я чувствую её утечку даже сквозь стену.',
          textBe: 'За сцяной сусед зноў забыў зарадку ў разетцы. Я адчуваю яе ўцечку нават праз сцяну.',
        },
        {
          speaker: 'Голос в темноте',
          accent: VOICE,
          text: 'Хороший знак: пока такие забытые мелочи скребутся в сети, ты ещё нужен. Вниз, Разряд.',
          textBe: 'Добры знак: пакуль такія забытыя дробязі скрэбуцца ў сетцы, ты яшчэ патрэбны. Уніз, Разрад.',
        },
      ],
    },
  ],
  basement: [
    {
      title: 'Трубы стихли',
      titleBe: 'Трубы сціхлі',
      caption: 'Эпизод 2 · Подвал',
      captionBe: 'Эпізод 2 · Склеп',
      location: 'basement',
      lines: [
        {
          speaker: 'Разряд',
          accent: RAZRYAD,
          text: 'Бойлер остыл, кабели замолчали. В подвале стало тише, чем было в квартире.',
          textBe: 'Бойлер астыў, кабелі змоўклі. У склепе стала цішэй, чым было ў кватэры.',
        },
        {
          speaker: 'Голос в темноте',
          accent: VOICE,
          text: 'Смотри на счётчик: он крутится вверх даже без нагрузки. Значит, утечка выше. На крыше — подстанция соседнего дома.',
          textBe: 'Глядзі на лічыльнік: ён круціцца ўверх нават без нагрузкі. Значыць, уцечка вышэй. На даху — падстанцыя суседняга дома.',
        },
        {
          speaker: 'Разряд',
          accent: RAZRYAD,
          text: 'Соседний дом. Значит, мы уже не спасаем одну квартиру.',
          textBe: 'Суседні дом. Значыць, мы ўжо не ратуем адну кватэру.',
        },
        {
          speaker: 'Голос в темноте',
          accent: VOICE,
          text: 'Никогда и не спасали. Просто тебе так спокойнее. Поднимайся.',
          textBe: 'Ніколі і не ратавалі. Проста табе так спакайней. Падымайся.',
        },
      ],
    },
    {
      title: 'Лестница вверх',
      titleBe: 'Лесвіца ўверх',
      caption: 'Крыша · ветер и антенны',
      captionBe: 'Дах · вецер і антэны',
      location: 'roof',
      lines: [
        {
          speaker: 'Разряд',
          accent: RAZRYAD,
          text: 'Ветер, антенны и гудение. Здесь каждая железяка под напряжением, и все они смотрят на меня.',
          textBe: 'Вецер, антэны і гудзенне. Тут кожная жалязяка пад напругай, і ўсе яны глядзяць на мяне.',
        },
        {
          speaker: 'Голос в темноте',
          accent: VOICE,
          text: 'Держись подальше от трансформаторов. И не доверяй тишине: она умеет притворяться безопасной.',
          textBe: 'Трымайся далей ад трансфарматараў. І не давярай цішыні: яна ўмее ўдаваць бяспечнай.',
        },
      ],
    },
    {
      title: 'Старый счётчик в углу',
      titleBe: 'Стары лічыльнік у куце',
      caption: 'Второй эпилог подвала',
      captionBe: 'Другі эпілог склепа',
      location: 'basement',
      lines: [
        {
          speaker: 'Счётчик',
          accent: METER,
          text: 'Я считаю… я всё ещё считаю…',
          textBe: 'Я лічу… я ўсё яшчэ лічу…',
        },
        {
          speaker: 'Разряд',
          accent: RAZRYAD,
          text: 'Считай. Я разберусь, кому ты эти цифры отдаёшь. Наверх.',
          textBe: 'Лічы. Я разабраюся, каму ты гэтыя лічбы аддаеш. Наверх.',
        },
      ],
    },
  ],
  roof: [
    {
      title: 'Подстанция остыла',
      titleBe: 'Падстанцыя астыла',
      caption: 'Эпизод 3 · Крыша',
      captionBe: 'Эпізод 3 · Дах',
      location: 'roof',
      lines: [
        {
          speaker: 'Голос в темноте',
          accent: VOICE,
          text: 'Весь квартал внизу только что выдохнул. Ты слышишь? Свет загорелся в соседних окнах.',
          textBe: 'Увесь квартал унізе толькі што выдыхнуў. Ты чуеш? Святло загарыцца ў суседніх вокнах.',
        },
        {
          speaker: 'Разряд',
          accent: RAZRYAD,
          text: 'Слышу. Но внизу, в окнах, всё ещё мерцает. Где-то дальше ток всё равно утекает.',
          textBe: 'Чую. Але ўнізе, у вокнах, усё яшчэ мігціць. Дзесьці далей ток увогуле ўцякае.',
        },
        {
          speaker: 'Голос в темноте',
          accent: VOICE,
          text: 'Найди место, где ток бывает током, а не просто проводами. Я покажу — но тебе не понравится.',
          textBe: 'Знайдзі месца, дзе ток бывае токам, а не проста правадамі. Я пакажу — але табе не спадабаецца.',
        },
        {
          speaker: 'Разряд',
          accent: RAZRYAD,
          text: 'Мне уже не нравится.',
          textBe: 'Мне ўжо не падабаецца.',
        },
      ],
    },
    {
      title: 'Схема под ногами',
      titleBe: 'Схема пад нагамі',
      caption: 'Плата · последний рубеж',
      captionBe: 'Плата · апошні рубеж',
      location: 'circuit',
      lines: [
        {
          speaker: 'Разряд',
          accent: RAZRYAD,
          text: 'Медные дорожки, чипы размером с дом. Я стою внутри схемы, которую весь квартал и питает.',
          textBe: 'Медныя дарожкі, чыпы памерам з дом. Я стаю ўнутры схемы, якую ўвесь квартал і сілкуе.',
        },
        {
          speaker: 'Голос в темноте',
          accent: VOICE,
          text: 'Здесь живёт «веерное отключение». Повали его — и вернёшь свет уже всей улице.',
          textBe: 'Тут жыве «веернае адключэнне». Пасчэрні яго — і вернеш святло ўжо ўсёй вуліцы.',
        },
      ],
    },
    {
      title: 'Город просыпается',
      titleBe: 'Горад прачынаецца',
      caption: 'Второй эпилог крыши',
      captionBe: 'Другі эпілог даху',
      location: 'roof',
      lines: [
        {
          speaker: 'Разряд',
          accent: RAZRYAD,
          text: 'Кто-то внизу уже поставил чайник. Пусть греет — только не забудет выключить.',
          textBe: 'Хтосьці ўнізе ўжо паставіў чайнік. Хай грэе — толькі не забудзе выключыць.',
        },
        {
          speaker: 'Голос в темноте',
          accent: VOICE,
          text: 'Теперь спускайся не по лестнице. По схеме. Вниз, к самому сердцу платы.',
          textBe: 'Цяпер спускайся не па лесвіцы. Па схеме. Уніз, да самага сэрца платы.',
        },
      ],
    },
  ],
  circuit: [
    {
      title: 'Плата погасла',
      titleBe: 'Плата пагасла',
      caption: 'Финал · Плата',
      captionBe: 'Фінал · Плата',
      location: 'circuit',
      lines: [
        {
          speaker: 'Разряд',
          accent: RAZRYAD,
          text: 'Веерное отключение сгорело, как неудачный чип. Дорожки под ногами остывают до тихого зелёного.',
          textBe: 'Верагоднае адключэнне згарэла, як няўдалы чып. Дарожкі пад нагамі астываюць да ціхага зялёнага.',
        },
        {
          speaker: 'Голос в темноте',
          accent: VOICE,
          text: 'Смотри. Порядок. Улица светится. Больше ни один кабель не грызёт сеть без спроса.',
          textBe: 'Глядзі. Парадак. Вуліца свеціцца. Больш ні адзін кабель не грызе сетку без папросы.',
        },
        {
          speaker: 'Разряд',
          accent: RAZRYAD,
          text: 'А ты кто, голос? Теперь можно и без загадок.',
          textBe: 'А хто ты, голас? Цяпер можна і без загадак.',
        },
        {
          speaker: 'Голос в темноте',
          accent: VOICE,
          text: 'Я — то, что останется, когда всё выключишь. Пока ты здесь, я буду подсказывать. Иди домой, Разряд. Свет теперь твой.',
          textBe: 'Я — тое, што застанецца, калі ўсё выключыш. Пакуль ты тут, я буду падказваць. Ідзі дадому, Разрад. Святло цяпер тваё.',
        },
      ],
    },
    {
      title: 'Спасибо, проводка',
      titleBe: 'Дзякуй, праводка',
      caption: 'Второй эпилог финала',
      captionBe: 'Другі эпілог фіналу',
      location: 'apartment',
      lines: [
        {
          speaker: 'Разряд',
          accent: RAZRYAD,
          text: 'Я дома. Весь квартал искрится в окнах, и никто даже не знает, что я был снаружи.',
          textBe: 'Я дома. Увесь квартал іскрыцца ў вокнах, і ніхто нават не ведае, што я быў звонку.',
        },
        {
          speaker: 'Счётчик',
          accent: METER,
          text: 'СЧИТАЮ… ТИХО…',
          textBe: 'ЛІЧУ… ЦІХА…',
        },
        {
          speaker: 'Разряд',
          accent: RAZRYAD,
          text: 'Отдохни, счётчик. Сегодня всё под контролем.',
          textBe: 'Адпачні, лічыльнік. Сёння ўсё пад кантролем.',
        },
      ],
    },
    {
      title: 'Ночь была длинной',
      titleBe: 'Ноч была доўгай',
      caption: 'Второй эпилог платы',
      captionBe: 'Другі эпілог платы',
      location: 'circuit',
      lines: [
        {
          speaker: 'Голос в темноте',
          accent: VOICE,
          text: 'Маршрут пройден. Можешь пытаться пройти его снова — или уйти в бесконечную ночь.',
          textBe: 'Маршрут пройдзены. Можаш спрабаваць прайсці яго зноў — або пайсці ў бясконцую ноч.',
        },
        {
          speaker: 'Разряд',
          accent: RAZRYAD,
          text: 'Начну с квартиры и пройду ещё раз. Только теперь — быстрее.',
          textBe: 'Пачну з кватэры і прайду яшчэ раз. Толькі цяпер — хутчэй.',
        },
      ],
    },
  ],
}

const OPENING_SCENES: Record<CampaignChapterId, StoryScene> = {
  apartment: {
    title: 'Ночная квартира',
    titleBe: 'Начная кватэра',
    caption: 'Маршрут · глава 1',
    captionBe: 'Маршрут · глава 1',
    location: 'apartment',
    lines: [
      {
        speaker: 'Голос в темноте',
        accent: VOICE,
        text: 'Пять минут. Дом должен снова вспыхнуть до рассвета. Начинай с квартиры.',
        textBe: 'Пяць хвілін. Дом павінен зноў успыхнуць да світання. Пачынай з кватэры.',
      },
    ],
  },
  basement: {
    title: 'Подвал',
    titleBe: 'Склеп',
    caption: 'Маршрут · глава 2',
    captionBe: 'Маршрут · глава 2',
    location: 'basement',
    lines: [
      {
        speaker: 'Голос в темноте',
        accent: VOICE,
        text: 'Подъезд, щиток, сырые трубы. Перегрузка ушла сюда — и она не хочет, чтобы ты вернулся.',
        textBe: 'Пад’езд, шчыток, вільготныя трубы. Перагрузка сышла сюды — і яна не хоча, каб ты вярнуўся.',
      },
    ],
  },
  roof: {
    title: 'Крыша',
    titleBe: 'Дах',
    caption: 'Маршрут · глава 3',
    captionBe: 'Маршрут · глава 3',
    location: 'roof',
    lines: [
      {
        speaker: 'Голос в темноте',
        accent: VOICE,
        text: 'Выше лифтовой, ближе к подстанции. Тут ветер прячет то, что внизу не слышно.',
        textBe: 'Вышэй за ліфтавую, бліжэй да падстанцыі. Тут вецер хавае тое, што ўнізе не чуваць.',
      },
    ],
  },
  circuit: {
    title: 'Плата',
    titleBe: 'Плата',
    caption: 'Маршрут · глава 4',
    captionBe: 'Маршрут · глава 4',
    location: 'circuit',
    lines: [
      {
        speaker: 'Голос в темноте',
        accent: VOICE,
        text: 'Сердце схемы. Отсюда весь квартал берёт ток. Последний бой.',
        textBe: 'Сэрца схемы. Адгэль увесь квартал бярэ ток. Апошні бой.',
      },
    ],
  },
}

/**
 * Сцена, которую показываем после победы в главе.
 *
 * Победы в одной и той же главе чередуют эпизод перехода и «второй эпилог»,
 * чтобы повторные забеги не повторяли один и тот же текст.
 */
export function campaignScene(
  chapterId: LocationId,
  victoryCount: number,
  advanced: boolean,
): StoryScene | null {
  const chapter = CAMPAIGN_BY_ID[chapterId as CampaignChapterId]
  if (!chapter) return null
  const scenes = ENDING_SCENES[chapter.id]
  const nextChapter = CAMPAIGN_CHAPTERS.find((item) => item.stage === chapter.stage + 1)
  // Счётчик побед приходит уже с текущей, поэтому первую победу считаем нулевой.
  const index = Math.max(0, victoryCount - 1) % scenes.length
  const scene = scenes[index]
  if (!nextChapter) return scene
  const nextScene = { ...scene, lines: [...scene.lines] }
  if (index === 0 && advanced) {
    nextScene.lines.push({
      speaker: 'Разряд',
      accent: RAZRYAD,
      text: `Новая точка на схеме: ${nextChapter.location.name}. Пора спускаться дальше.`,
      textBe: `Новая кропка на схеме: ${nextChapter.location.nameBe}. Пара спускацца далей.`,
    })
  }
  return nextScene
}

export function campaignOpening(
  chapterId: LocationId,
  stage: number,
): StoryScene | null {
  const chapter = CAMPAIGN_BY_ID[chapterId as CampaignChapterId]
  if (!chapter) return null
  if (chapter.stage <= 1) return null
  const scene = OPENING_SCENES[chapter.id]
  if (!scene) return null
  // Вступление показываем только когда игрок вошёл в главу по сюжету.
  if (chapter.stage !== stage) return null
  return scene
}

/** Маршрут пройден: все главы открыты. */
export function campaignRolloutComplete(stage: number): boolean {
  return stage >= CAMPAIGN_LENGTH
}

/** Локация уже пройдена в маршруте: дальше открыта следующая глава. */
export function chapterComplete(stage: number, chapterId: LocationId): boolean {
  return stage > chapterOrFirst(chapterId).stage
}

/** Следующая по маршруту локация (если есть). */
export function nextChapterAfter(chapterId: LocationId): CampaignChapterDef | null {
  const chapter = chapterOrFirst(chapterId)
  return CAMPAIGN_CHAPTERS.find((item) => item.stage === chapter.stage + 1) ?? null
}
