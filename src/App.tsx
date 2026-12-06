import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, Keyboard, Sparkles } from 'lucide-react'
import { Achievements } from './components/Achievements'
import { AchievementToast } from './components/AchievementToast'
import { DilemmaModal } from './components/DilemmaModal'
import { Energodex } from './components/Energodex'
import { GameCanvas } from './components/GameCanvas'
import { GameOver } from './components/GameOver'
import { HUD } from './components/HUD'
import { LoadoutPanels } from './components/LoadoutPanels'
import { MainMenu } from './components/MainMenu'
import { PauseOverlay } from './components/PauseOverlay'
import { SandboxPanel } from './components/SandboxPanel'
import { Shop } from './components/Shop'
import { StoryIntro } from './components/StoryIntro'
import { TouchJoystick } from './components/TouchJoystick'
import { UpgradeModal } from './components/UpgradeModal'
import { CONFIG } from './game/config'
import { DIFFICULTY_BY_ID, difficultyName } from './game/difficulty'
import { activeSynergies } from './data/synergies'
import type { Game } from './game/engine'
import { LOCATION_BY_ID, locationName } from './game/locations'
import { sound } from './game/sound'
import { useI18n } from './i18n'
import type {
  BossHud,
  Buffs,
  Dilemma,
  DilemmaResult,
  RunStats,
  UpgradeOffer,
} from './game/types'
import {
  ACHIEVEMENTS,
  satisfiedAchievements,
} from './data/achievements'
import type { AchievementDef, AchievementContext } from './data/achievements'
import { SKIN_BY_ID } from './data/skins'
import {
  addSparks,
  loadActiveSkin,
  loadLifetime,
  loadMuted,
  loadOpenedFacts,
  loadOwnedSkins,
  loadRecords,
  loadSetup,
  loadSparks,
  loadStorySeen,
  loadUnlockedAchievements,
  openFact,
  saveActiveSkin,
  saveMuted,
  saveRun,
  saveSetup,
  saveStorySeen,
  sparksForRun,
  spendSparks,
  unlockAchievement,
  unlockSkin,
} from './lib/progress'
import type { MatchSetup } from './lib/progress'

type Screen = 'menu' | 'story' | 'playing' | 'energodex' | 'gameover' | 'shop' | 'achievements'

interface HudState {
  hp: number
  maxHp: number
  xp: number
  xpToNext: number
  timeLeftSec: number
  level: number
}

const INITIAL_BUFFS: Buffs = { nightSec: 0, shield: false, dashCooldown: 0 }

function initialHud(): HudState {
  return {
    hp: CONFIG.player.maxHp,
    maxHp: CONFIG.player.maxHp,
    xp: 0,
    xpToNext: CONFIG.xp.baseToNext,
    timeLeftSec: CONFIG.game.durationSec,
    level: 1,
  }
}

export default function App() {
  const { lang, t } = useI18n()
  const [screen, setScreen] = useState<Screen>('menu')
  const [game, setGame] = useState<Game | null>(null)
  const [result, setResult] = useState<'blackout' | 'victory'>('blackout')
  const [stats, setStats] = useState<RunStats | null>(null)
  const [newFactIds, setNewFactIds] = useState<string[]>([])
  const [hud, setHud] = useState<HudState>(initialHud)
  const [boss, setBoss] = useState<BossHud | null>(null)
  const [buffs, setBuffs] = useState<Buffs>(INITIAL_BUFFS)
  const [upgradeLevels, setUpgradeLevels] = useState<Record<string, number>>({})
  const [offer, setOffer] = useState<UpgradeOffer[] | null>(null)
  const [dilemma, setDilemma] = useState<Dilemma | null>(null)
  const [dilemmaResult, setDilemmaResult] = useState<DilemmaResult | null>(null)
  const [sandboxOpen, setSandboxOpen] = useState(false)
  const [paused, setPaused] = useState(false)
  const [storyTarget, setStoryTarget] = useState<'play' | 'menu'>('play')
  const [opened, setOpened] = useState<string[]>(loadOpenedFacts)
  const [records, setRecords] = useState(loadRecords)
  const [muted, setMuted] = useState(loadMuted)
  const [setup, setSetup] = useState<MatchSetup>(loadSetup)
  const [sparks, setSparks] = useState(loadSparks)
  const [ownedSkins, setOwnedSkins] = useState<string[]>(loadOwnedSkins)
  const [activeSkin, setActiveSkin] = useState<string>(loadActiveSkin)
  const [unlockedAch, setUnlockedAch] = useState<string[]>(loadUnlockedAchievements)
  const [newAchievementIds, setNewAchievementIds] = useState<string[]>([])
  const [sparksEarned, setSparksEarned] = useState(0)
  const [toast, setToast] = useState<AchievementDef | null>(null)
  const [toastQueue, setToastQueue] = useState<AchievementDef[]>([])
  const openedAtStart = useRef<string[]>([])
  const killsRef = useRef(0)
  const levelsRef = useRef<Record<string, number>>({})

  useEffect(() => {
    sound.setMuted(muted)
    saveMuted(muted)
  }, [muted])

  useEffect(() => {
    saveSetup(setup)
  }, [setup])

  useEffect(() => {
    if (toast || toastQueue.length === 0) return
    setToast(toastQueue[0])
    setToastQueue((queue) => queue.slice(1))
  }, [toast, toastQueue])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 3200)
    return () => window.clearTimeout(timer)
  }, [toast])

  const registerLive = (synergyIds: string[]) => {
    const stats: RunStats = {
      elapsedSec: 0,
      kills: killsRef.current,
      correctAnswers: 0,
      wrongAnswers: 0,
      level: 1,
      energySavedKwh: 0,
      chests: 0,
      newFactIds: [],
      synergyIds,
      bestCombo: 0,
      damageTaken: 0,
    }
    const context: AchievementContext = {
      stats,
      victory: false,
      mode: setup.mode,
      lifetime: loadLifetime(),
    }
    const unlocked = loadUnlockedAchievements()
    const hits = ACHIEVEMENTS.filter(
      (item) => item.live && !unlocked.includes(item.id) && item.check(context),
    )
    if (hits.length === 0) return
    const next = [...unlocked]
    for (const hit of hits) {
      if (unlockAchievement(hit.id)) next.push(hit.id)
    }
    setUnlockedAch(next)
    setToastQueue((queue) => [...queue, ...hits])
  }

  useEffect(() => {
    if (!game) return

    const finish = (victory: boolean, runStats: RunStats) => {
      const before = new Set(openedAtStart.current)
      setNewFactIds(runStats.newFactIds.filter((id) => !before.has(id)))

      if (setup.mode === 'sandbox') {
        setRecords(loadRecords())
      } else {
        setRecords(saveRun(runStats, victory, setup.mode))
      }

      const earned = setup.mode === 'sandbox' ? 0 : sparksForRun(runStats)
      if (earned > 0) {
        addSparks(earned)
        setSparks(loadSparks())
      }
      setSparksEarned(earned)

      const unlocked = loadUnlockedAchievements()
      const context: AchievementContext = {
        stats: runStats,
        victory,
        mode: setup.mode,
        lifetime: loadLifetime(),
      }
      const hits = satisfiedAchievements(context, unlocked)
      const next = [...unlocked]
      for (const hit of hits) {
        if (unlockAchievement(hit.id)) next.push(hit.id)
      }
      setUnlockedAch(next)
      setNewAchievementIds(hits.map((hit) => hit.id))

      setStats(runStats)
      setResult(victory ? 'victory' : 'blackout')
      setOffer(null)
      setDilemma(null)
      setDilemmaResult(null)
      setBoss(null)
      setSandboxOpen(false)
      setPaused(false)
      setScreen('gameover')
    }

    const offs = [
      game.on('hp', (payload) =>
        setHud((prev) => ({ ...prev, hp: payload.hp, maxHp: payload.maxHp })),
      ),
      game.on('xp', (payload) =>
        setHud((prev) => ({
          ...prev,
          xp: payload.xp,
          xpToNext: payload.xpToNext,
          level: payload.level,
        })),
      ),
      game.on('level', (payload) =>
        setHud((prev) => ({ ...prev, level: payload.level })),
      ),
      game.on('time', (payload) =>
        setHud((prev) => ({ ...prev, timeLeftSec: payload.remaining })),
      ),
      game.on('boss', (payload) => setBoss(payload.boss)),
      game.on('buff', (payload) => setBuffs(payload.buffs)),
      game.on('upgrades', (payload) => {
        levelsRef.current = payload.levels
        setUpgradeLevels(payload.levels)
        registerLive(activeSynergies(payload.levels).map((def) => def.id))
      }),
      game.on('upgradeOffer', (payload) => setOffer(payload.offer)),
      game.on('dilemmaOffer', (payload) => {
        setDilemma(payload.dilemma)
        setDilemmaResult(null)
      }),
      game.on('dilemmaResult', (payload) => setDilemmaResult(payload)),
      game.on('kill', () => {
        killsRef.current += 1
        registerLive(activeSynergies(levelsRef.current).map((def) => def.id))
      }),
      game.on('fact', (payload) => {
        setOpened((prev) => {
          if (prev.includes(payload.factId)) return prev
          return openFact(payload.factId)
        })
      }),
      game.on('gameOver', (payload) => finish(false, payload.stats)),
      game.on('victory', (payload) => finish(true, payload.stats)),
    ]

    return () => {
      for (const off of offs) off()
    }
  }, [game])

  const startGame = () => {
    const openedNow = loadOpenedFacts()
    openedAtStart.current = openedNow
    killsRef.current = 0
    levelsRef.current = {}
    setOpened(openedNow)
    setStats(null)
    setNewFactIds([])
    setNewAchievementIds([])
    setSparksEarned(0)
    setHud({
      ...initialHud(),
      timeLeftSec: setup.mode === 'endless' ? 0 : CONFIG.game.durationSec,
    })
    setBoss(null)
    setBuffs(INITIAL_BUFFS)
    setUpgradeLevels({})
    setOffer(null)
    setDilemma(null)
    setDilemmaResult(null)
    setResult('blackout')
    setSandboxOpen(false)
    setPaused(false)
    setToast(null)
    setToastQueue([])
    sound.unlock()
    sound.setMuted(muted)
    sound.click()
    setScreen('playing')
  }

  const beginPlay = () => {
    if (loadStorySeen()) {
      startGame()
      return
    }
    setStoryTarget('play')
    setScreen('story')
  }

  const openStory = () => {
    setStoryTarget('menu')
    setScreen('story')
  }

  const finishStory = () => {
    saveStorySeen()
    if (storyTarget === 'menu') {
      setScreen('menu')
    } else {
      startGame()
    }
  }

  const toggleMute = () => {
    setMuted((prev) => {
      const next = !prev
      sound.setMuted(next)
      if (!next) {
        sound.unlock()
        sound.click()
      }
      return next
    })
  }

  const chooseUpgrade = (id: string) => {
    if (!game) return
    game.chooseUpgrade(id)
    window.setTimeout(() => {
      if (game.getStatus() !== 'upgrade') setOffer(null)
    }, 0)
  }

  const closeDilemma = () => {
    setDilemma(null)
    setDilemmaResult(null)
    game?.resume()
  }

  const openSandbox = () => {
    game?.pause()
    setSandboxOpen(true)
  }

  const closeSandbox = () => {
    setSandboxOpen(false)
    if (game?.getStatus() === 'paused') game.resume()
  }

  const resumeGame = () => {
    setPaused(false)
    if (game?.getStatus() === 'paused') game.resume()
  }

  const exitToMenu = () => {
    setPaused(false)
    setSandboxOpen(false)
    setOffer(null)
    setDilemma(null)
    setDilemmaResult(null)
    setScreen('menu')
  }

  const buySkin = (skinId: string) => {
    const skin = SKIN_BY_ID[skinId]
    if (!skin || ownedSkins.includes(skinId)) return
    if (!spendSparks(skin.price)) return
    setOwnedSkins(unlockSkin(skinId))
    saveActiveSkin(skinId)
    setActiveSkin(skinId)
    setSparks(loadSparks())
  }

  const equipSkin = (skinId: string) => {
    if (!ownedSkins.includes(skinId)) return
    saveActiveSkin(skinId)
    setActiveSkin(skinId)
  }

  useEffect(() => {
    if (screen !== 'playing' || !game) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      const status = game.getStatus()
      if (status === 'running') {
        event.preventDefault()
        game.pause()
        setPaused(true)
        sound.click()
      } else if (status === 'paused' && !sandboxOpen) {
        event.preventDefault()
        setPaused(false)
        game.resume()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [screen, game, sandboxOpen])

  useEffect(() => {
    if (screen === 'shop' || screen === 'achievements' || screen === 'menu') {
      setSparks(loadSparks())
      setOwnedSkins(loadOwnedSkins())
      setActiveSkin(loadActiveSkin())
      setUnlockedAch(loadUnlockedAchievements())
    }
  }, [screen])

  const locationDef = LOCATION_BY_ID[setup.location] ?? LOCATION_BY_ID.apartment
  const difficultyDef = DIFFICULTY_BY_ID[setup.difficulty] ?? DIFFICULTY_BY_ID.normal
  const synergies = activeSynergies(upgradeLevels)

  return (
    <div className="relative h-full w-full overflow-hidden bg-ink text-slate-200">
      <AnimatePresence mode="wait">
        <motion.div
          key={screen}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="absolute inset-0"
        >
          {screen === 'menu' && (
            <MainMenu
              records={records}
              openedCount={opened.length}
              muted={muted}
              sparks={sparks}
              setup={setup}
              onSetupChange={setSetup}
              onPlay={beginPlay}
              onStory={openStory}
              onEnergodex={() => setScreen('energodex')}
              onShop={() => setScreen('shop')}
              onAchievements={() => setScreen('achievements')}
              onToggleMute={toggleMute}
            />
          )}

          {screen === 'shop' && (
            <Shop
              sparks={sparks}
              owned={ownedSkins}
              active={activeSkin}
              onBuy={buySkin}
              onEquip={equipSkin}
              onBack={() => setScreen('menu')}
            />
          )}

          {screen === 'achievements' && (
            <Achievements unlocked={unlockedAch} onBack={() => setScreen('menu')} />
          )}

          {screen === 'story' && <StoryIntro onFinish={finishStory} />}

          {screen === 'playing' && (
            <div className="relative h-full w-full select-none overflow-hidden bg-ink">
              <GameCanvas
                onReady={setGame}
                lang={lang}
                location={setup.location}
                difficulty={setup.difficulty}
                mode={setup.mode}
                skin={activeSkin}
              />
              <HUD
                hp={hud.hp}
                maxHp={hud.maxHp}
                xp={hud.xp}
                xpToNext={hud.xpToNext}
                timeLeftSec={hud.timeLeftSec}
                level={hud.level}
                boss={boss}
                buffs={buffs}
                synergies={synergies}
                location={locationName(locationDef, lang)}
                difficulty={difficultyName(difficultyDef, lang)}
                mode={setup.mode}
                muted={muted}
                onToggleMute={toggleMute}
              />

              <TouchJoystick
                dashCooldown={buffs.dashCooldown}
                onAxis={(x, y) => game?.setVirtualAxis(x, y)}
                onDash={() => game?.requestDash()}
              />

              <LoadoutPanels levels={upgradeLevels} />

              <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/45 to-transparent px-3 pb-3 pt-8 sm:px-5 sm:pb-4">
                <div className="flex items-end justify-between gap-3">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={exitToMenu}
                      className="pointer-events-auto inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#0b1119]/80 px-3 py-2 text-[11px] font-medium text-slate-400 backdrop-blur-md transition-colors hover:border-white/20 hover:text-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
                      {t('menu')}
                    </button>

                    {setup.mode === 'sandbox' && !offer && !dilemma && (
                      <button
                        type="button"
                        onClick={openSandbox}
                        className="pointer-events-auto inline-flex items-center gap-1.5 rounded-xl border border-violet-400/30 bg-violet-400/10 px-3 py-2 text-[11px] font-semibold text-violet-200 backdrop-blur-md transition-colors hover:border-violet-300/50 hover:bg-violet-400/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
                      >
                        <Sparkles className="h-3.5 w-3.5" aria-hidden />
                        {t('sandboxOpen')}
                      </button>
                    )}
                  </div>

                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: [0, 1, 1, 0] }}
                    transition={{ duration: 8, times: [0, 0.06, 0.72, 1] }}
                    className="hidden items-center gap-2 rounded-xl border border-white/[0.07] bg-[#0b1119]/70 px-3 py-2 text-[11px] text-slate-500 backdrop-blur-md sm:flex"
                  >
                    <Keyboard className="h-3.5 w-3.5 text-slate-400" aria-hidden />
                    {t('appMoveHint')}
                    <span className="text-slate-700">·</span>
                    {t('appDashHint')}
                  </motion.div>

                  <div className="w-[62px] shrink-0" aria-hidden />
                </div>
              </div>

              {setup.mode === 'sandbox' && game && (
                <SandboxPanel game={game} open={sandboxOpen} onClose={closeSandbox} />
              )}

              <UpgradeModal offer={offer} levels={upgradeLevels} onChoose={chooseUpgrade} />
              <DilemmaModal
                dilemma={dilemma}
                result={dilemmaResult}
                timeLimitSec={CONFIG.game.dilemmaTimeSec}
                onAnswer={(index) => game?.answerDilemma(index)}
                onClose={closeDilemma}
              />

              <AchievementToast achievement={toast} />
              <PauseOverlay
                open={paused}
                muted={muted}
                onResume={resumeGame}
                onToggleMute={toggleMute}
                onExit={exitToMenu}
              />
            </div>
          )}

          {screen === 'energodex' && (
            <Energodex opened={opened} onBack={() => setScreen('menu')} />
          )}

          {screen === 'gameover' && (
            <GameOver
              result={result}
              mode={setup.mode}
              stats={stats}
              records={records}
              newFactIds={newFactIds}
              newAchievementIds={newAchievementIds}
              sparksEarned={sparksEarned}
              onRestart={startGame}
              onMenu={() => setScreen('menu')}
            />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
