'use client'

import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

// ============ 数据 ============

const questions = [
  {
    q: '峰哥被十个人追杀，你会？',
    options: [
      { text: '拔刀相助，兄弟我来了', trait: 'loyal' },
      { text: '先拍个视频发B站', trait: 'smart' },
      { text: '假装不认识，低头玩手机', trait: 'sneaky' },
      { text: '加入追杀，反正法不责众', trait: 'chaotic' },
    ],
  },
  {
    q: '峰哥说"这是好事啊"，你怎么接？',
    options: [
      { text: '对对对，格局打开', trait: 'loyal' },
      { text: '峰哥你认真的吗？', trait: 'smart' },
      { text: '笑而不语，默默录屏', trait: 'sneaky' },
      { text: '好个屁，你清醒一点', trait: 'chaotic' },
    ],
  },
  {
    q: '你的独门绝技是？',
    options: [
      { text: '嘴遁 — 能说到对方怀疑人生', trait: 'chaotic' },
      { text: '跑路 — 三十六计走为上', trait: 'smart' },
      { text: '装死 — 躺下就没人管了', trait: 'sneaky' },
      { text: '莽冲 — 先打了再说', trait: 'loyal' },
    ],
  },
  {
    q: '峰哥直播间被封了，你第一反应？',
    options: [
      { text: '兄弟们，转战微博', trait: 'loyal' },
      { text: '早就截好图了，素材+1', trait: 'smart' },
      { text: '偷偷开个峰哥语录号', trait: 'sneaky' },
      { text: '举报的人是不是你？', trait: 'chaotic' },
    ],
  },
  {
    q: '如果你能对峰哥说一句话？',
    options: [
      { text: '峰哥，我永远是你的兄弟', trait: 'loyal' },
      { text: '峰哥，你的视频我全下载了', trait: 'smart' },
      { text: '峰哥，我知道你的行踪', trait: 'sneaky' },
      { text: '峰哥，下次带上我一起亡命', trait: 'chaotic' },
    ],
  },
]

const traitProfiles: Record<string, {
  titles: string[]
  specialties: string[]
  comments: string[]
}> = {
  loyal: {
    titles: ['忠犬护法', '铁血先锋', '死忠战士', '贴身侍卫', '扛刀兄弟'],
    specialties: ['跟随术', '挡刀功', '兄弟情义诀', '死不背叛心经', '冲锋陷阵大法'],
    comments: [
      '峰子曰：此人忠肝义胆，可托生死。',
      '峰子曰：吾有此徒，虽千万人吾往矣。',
      '峰子曰：忠心可嘉，脑子...再练练。',
    ],
  },
  smart: {
    titles: ['军师参谋', '幕后智囊', '算计大师', '情报头子', '谋略长老'],
    specialties: ['算计术', '情报收集大法', '见风使舵诀', '明哲保身心经', '借刀杀人功'],
    comments: [
      '峰子曰：此人心思缜密，可为军师。',
      '峰子曰：聪明人，但别太聪明。',
      '峰子曰：脑子好使，就是不太靠得住。',
    ],
  },
  sneaky: {
    titles: ['暗影刺客', '潜伏者', '阴间使者', '背刺专家', '摸鱼宗师'],
    specialties: ['潜行术', '背刺功', '装死诀', '阴人大法', '摸鱼心经'],
    comments: [
      '峰子曰：此人深藏不露，不可小觑。',
      '峰子曰：阴险...不，是低调。',
      '峰子曰：留着吧，关键时刻有用。',
    ],
  },
  chaotic: {
    titles: ['混世魔王', '搅局专家', '暴走狂人', '整活大师', '节奏制造者'],
    specialties: ['搅局术', '暴走功', '整活大法', '节奏心经', '反骨诀'],
    comments: [
      '峰子曰：此人不按套路出牌，敌友皆惧。',
      '峰子曰：疯子...但我喜欢。',
      '峰子曰：有此人在，峰门永不无聊。',
    ],
  },
}

const fortuneQuotes = [
  { level: '上上签', text: '峰子庇佑，百毒不侵，出门遇贵人' },
  { level: '上签', text: '天下之大，何处不可去，今日宜远行' },
  { level: '上签', text: '格局打开，好事将至，静候佳音' },
  { level: '中签', text: '社会很单纯，复杂的是人，今日宜低调' },
  { level: '中签', text: '兄弟就是拿来出卖的，今日宜独行' },
  { level: '中签', text: '能动手就别吵吵，今日宜闭嘴' },
  { level: '中签', text: '人生就是一场修行，今日宜摸鱼' },
  { level: '下签', text: '有人在背后阴你，今日不宜出门' },
  { level: '下签', text: '小心身后之人，今日宜装死' },
  { level: '下下签', text: '跑，往死里跑，今日大凶' },
]

// ============ 工具函数 ============

function hashStr(s: string) {
  let h = 0
  for (let i = 0; i < s.length; i++) {
    h = ((h << 5) - h) + s.charCodeAt(i)
    h |= 0
  }
  return Math.abs(h)
}

function pick<T>(arr: T[], seed: number): T {
  return arr[seed % arr.length]
}

// ============ 阶段组件 ============

type Stage = 'gate' | 'quiz' | 'fortune' | 'result'

function Gate({ onEnter }: { onEnter: () => void }) {
  return (
    <motion.div
      className="flex flex-col items-center justify-center min-h-dvh px-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="text-center"
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.8 }}
      >
        <div className="text-6xl font-bold tracking-[0.3em] text-[var(--ink)] mb-4">
          峰门
        </div>
        <div className="w-24 h-0.5 bg-[var(--seal)] mx-auto my-6" />
        <div className="text-lg tracking-widest text-[var(--ink)]/70 mb-2">
          亡命天涯第一门派
        </div>
        <div className="text-sm text-[var(--ink)]/40 tracking-wider">
          峰子曰：天下之大，何处不可去
        </div>
      </motion.div>

      <motion.button
        className="mt-16 px-10 py-4 border-2 border-[var(--ink)] text-[var(--ink)] tracking-[0.5em] text-sm hover:bg-[var(--ink)] hover:text-[var(--paper)] transition-colors cursor-pointer"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={onEnter}
      >
        叩门拜师
      </motion.button>

      <motion.p
        className="mt-6 text-xs text-[var(--ink)]/30 tracking-wider"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
      >
        回答五道考验，领取你的江湖花名
      </motion.p>
    </motion.div>
  )
}

function Quiz({
  onComplete,
}: {
  onComplete: (traits: string[]) => void
}) {
  const [current, setCurrent] = useState(0)
  const [traits, setTraits] = useState<string[]>([])
  const [selected, setSelected] = useState<number | null>(null)

  const handleSelect = (idx: number, trait: string) => {
    if (selected !== null) return
    setSelected(idx)

    setTimeout(() => {
      const newTraits = [...traits, trait]
      if (current < questions.length - 1) {
        setCurrent(current + 1)
        setTraits(newTraits)
        setSelected(null)
      } else {
        onComplete(newTraits)
      }
    }, 600)
  }

  const q = questions[current]

  return (
    <div className="flex flex-col items-center justify-center min-h-dvh px-6">
      {/* 进度 */}
      <div className="fixed top-8 left-1/2 -translate-x-1/2 flex gap-2">
        {questions.map((_, i) => (
          <div
            key={i}
            className={`w-8 h-1 rounded-full transition-colors duration-300 ${
              i < current ? 'bg-[var(--seal)]' : i === current ? 'bg-[var(--ink)]' : 'bg-[var(--ink)]/15'
            }`}
          />
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          className="w-full max-w-md"
          initial={{ opacity: 0, x: 60 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -60 }}
          transition={{ duration: 0.4 }}
        >
          {/* 题号 */}
          <div className="text-center mb-8">
            <span className="text-xs text-[var(--ink)]/40 tracking-wider">
              第{['一', '二', '三', '四', '五'][current]}问
            </span>
          </div>

          {/* 题目 */}
          <h2 className="text-xl font-bold text-center mb-10 leading-relaxed">
            {q.q}
          </h2>

          {/* 选项 */}
          <div className="space-y-3">
            {q.options.map((opt, i) => (
              <motion.button
                key={i}
                className={`w-full text-left px-6 py-4 border-2 rounded transition-all cursor-pointer ${
                  selected === i
                    ? 'border-[var(--seal)] bg-[var(--seal)]/10 text-[var(--seal)]'
                    : selected !== null
                      ? 'border-[var(--ink)]/10 text-[var(--ink)]/30'
                      : 'border-[var(--ink)]/20 hover:border-[var(--ink)]/50'
                }`}
                whileHover={selected === null ? { x: 4 } : {}}
                whileTap={selected === null ? { scale: 0.98 } : {}}
                onClick={() => handleSelect(i, opt.trait)}
              >
                <span className="text-sm">{opt.text}</span>
              </motion.button>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

function Fortune({
  onComplete,
}: {
  onComplete: (fortune: typeof fortuneQuotes[number]) => void
}) {
  const [shaking, setShaking] = useState(false)
  const [result, setResult] = useState<typeof fortuneQuotes[number] | null>(null)

  const shake = () => {
    if (shaking || result) return
    setShaking(true)
    setTimeout(() => {
      const f = fortuneQuotes[Math.floor(Math.random() * fortuneQuotes.length)]
      setResult(f)
      setShaking(false)
    }, 1500)
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-dvh px-6">
      <motion.div
        className="text-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="text-sm text-[var(--ink)]/40 tracking-wider mb-4">
          拜师考验已通过
        </div>
        <h2 className="text-2xl font-bold tracking-widest mb-2">
          峰哥摇签
        </h2>
        <div className="w-16 h-0.5 bg-[var(--ink)]/20 mx-auto mb-3" />
        <p className="text-sm text-[var(--ink)]/50 mb-12">
          心诚则灵，求一支签，问问前路
        </p>
      </motion.div>

      {/* 签筒 */}
      <motion.div
        className={`w-28 h-44 bg-gradient-to-b from-amber-800 to-amber-950 rounded-t-full rounded-b-lg flex items-start justify-center pt-4 cursor-pointer relative ${
          shaking ? 'animate-[shake_1.5s_ease-in-out]' : ''
        }`}
        whileHover={!shaking && !result ? { rotate: [-2, 2, -2, 0] } : {}}
        onClick={shake}
      >
        {/* 签 */}
        {!result && (
          <>
            <div className="w-1.5 h-20 bg-amber-200 rounded-t-full -rotate-6 mx-0.5" />
            <div className="w-1.5 h-24 bg-amber-100 rounded-t-full rotate-3 mx-0.5" />
            <div className="w-1.5 h-22 bg-amber-200 rounded-t-full -rotate-2 mx-0.5" />
            <div className="w-1.5 h-18 bg-amber-100 rounded-t-full rotate-6 mx-0.5" />
          </>
        )}
        {result && (
          <motion.div
            className="absolute -top-8 w-1.5 h-32 bg-[var(--seal)] rounded-t-full"
            initial={{ y: 0 }}
            animate={{ y: -60, rotate: 15 }}
            transition={{ type: 'spring', stiffness: 200 }}
          />
        )}
      </motion.div>

      {!result && !shaking && (
        <motion.p
          className="mt-8 text-sm text-[var(--ink)]/40 animate-[pulse_2s_ease-in-out_infinite]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          点击签筒摇签
        </motion.p>
      )}

      {shaking && (
        <p className="mt-8 text-sm text-[var(--ink)]/60">
          摇签中...
        </p>
      )}

      {/* 签文 */}
      <AnimatePresence>
        {result && (
          <motion.div
            className="mt-10 text-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <div className={`inline-block px-4 py-1 rounded text-sm font-bold mb-4 ${
              result.level.includes('上') ? 'bg-[var(--seal)]/10 text-[var(--seal)]' :
              result.level.includes('下') ? 'bg-[var(--ink)]/10 text-[var(--ink)]' :
              'bg-[var(--gold)]/20 text-amber-800'
            }`}>
              {result.level}
            </div>
            <p className="text-lg font-bold tracking-wider leading-relaxed">
              {result.text}
            </p>

            <motion.button
              className="mt-10 px-8 py-3 border-2 border-[var(--ink)] text-sm tracking-[0.3em] hover:bg-[var(--ink)] hover:text-[var(--paper)] transition-colors cursor-pointer"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onComplete(result)}
            >
              领取弟子令牌
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function Result({
  name,
  traits,
  fortune,
  onRestart,
}: {
  name: string
  traits: string[]
  fortune: typeof fortuneQuotes[number]
  onRestart: () => void
}) {
  // 计算主要特质
  const traitCount: Record<string, number> = {}
  traits.forEach(t => { traitCount[t] = (traitCount[t] || 0) + 1 })
  const mainTrait = Object.entries(traitCount).sort((a, b) => b[1] - a[1])[0][0]
  const profile = traitProfiles[mainTrait]

  const h = hashStr(name + mainTrait)
  const title = pick(profile.titles, h)
  const specialty = pick(profile.specialties, h >> 3)
  const comment = pick(profile.comments, h >> 6)
  const rank = (h % 9999) + 1

  return (
    <div className="flex flex-col items-center justify-center min-h-dvh px-6 py-12">
      {/* 令牌卡片 */}
      <motion.div
        className="w-full max-w-sm"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6 }}
      >
        <div className="border-4 border-[var(--ink)] p-8 relative bg-[var(--paper)]">
          {/* 四角装饰 */}
          <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-[var(--seal)]" />
          <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-[var(--seal)]" />
          <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-[var(--seal)]" />
          <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-[var(--seal)]" />

          <div className="text-center">
            {/* 头部 */}
            <div className="text-xs text-[var(--ink)]/40 tracking-[0.5em] mb-4">
              峰门弟子令
            </div>

            <div className="w-12 h-0.5 bg-[var(--ink)]/20 mx-auto mb-6" />

            {/* 名号 */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
            >
              <div className="text-3xl font-bold tracking-widest mb-1">
                {name}
              </div>
              <div className="text-[var(--seal)] font-bold tracking-[0.3em] text-sm">
                {title}
              </div>
            </motion.div>

            <div className="w-8 h-0.5 bg-[var(--ink)]/10 mx-auto my-6" />

            {/* 信息 */}
            <motion.div
              className="space-y-3 text-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
            >
              <div className="text-[var(--ink)]/60">
                峰门第 <span className="text-[var(--seal)] font-bold text-lg">{rank}</span> 位弟子
              </div>
              <div className="text-[var(--ink)]/60">
                修炼绝学：{specialty}
              </div>
              <div className="text-[var(--ink)]/60">
                今日签文：{fortune.level}
              </div>
            </motion.div>

            <div className="w-8 h-0.5 bg-[var(--ink)]/10 mx-auto my-6" />

            {/* 评语 */}
            <motion.p
              className="text-sm text-[var(--ink)]/70 italic leading-relaxed"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
            >
              {comment}
            </motion.p>

            {/* 印章 */}
            <motion.div
              className="mt-6 inline-block"
              initial={{ scale: 3, opacity: 0, rotate: -15 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              transition={{ delay: 1.3, type: 'spring', stiffness: 300, damping: 15 }}
            >
              <div className="w-16 h-16 border-3 border-[var(--seal)] rounded-sm flex items-center justify-center rotate-[-8deg]">
                <span className="text-[var(--seal)] font-bold text-xs leading-tight text-center">
                  峰门<br />认证
                </span>
              </div>
            </motion.div>

            {/* 日期 */}
            <motion.div
              className="mt-6 text-xs text-[var(--ink)]/30 tracking-wider"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.5 }}
            >
              峰历二〇二六年 · 春 · 颁
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* 操作按钮 */}
      <motion.div
        className="mt-8 flex gap-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.8 }}
      >
        <button
          className="px-6 py-3 border-2 border-[var(--ink)]/20 text-sm text-[var(--ink)]/50 tracking-wider hover:border-[var(--ink)]/50 hover:text-[var(--ink)] transition-colors cursor-pointer"
          onClick={onRestart}
        >
          重新拜师
        </button>
      </motion.div>

      <motion.p
        className="mt-4 text-xs text-[var(--ink)]/25"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2 }}
      >
        截图分享，邀请更多兄弟入门
      </motion.p>
    </div>
  )
}

// ============ 主页面 ============

export default function Home() {
  const [stage, setStage] = useState<Stage>('gate')
  const [name, setName] = useState('')
  const [showNameInput, setShowNameInput] = useState(false)
  const [traits, setTraits] = useState<string[]>([])
  const [fortune, setFortune] = useState<typeof fortuneQuotes[number] | null>(null)

  const handleEnter = () => {
    setShowNameInput(true)
  }

  const handleNameSubmit = () => {
    if (!name.trim()) return
    setStage('quiz')
  }

  const handleQuizComplete = useCallback((t: string[]) => {
    setTraits(t)
    setStage('fortune')
  }, [])

  const handleFortuneComplete = useCallback((f: typeof fortuneQuotes[number]) => {
    setFortune(f)
    setStage('result')
  }, [])

  const handleRestart = () => {
    setStage('gate')
    setName('')
    setShowNameInput(false)
    setTraits([])
    setFortune(null)
  }

  return (
    <AnimatePresence mode="wait">
      {stage === 'gate' && (
        <motion.div key="gate" exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
          {!showNameInput ? (
            <Gate onEnter={handleEnter} />
          ) : (
            <div className="flex flex-col items-center justify-center min-h-dvh px-6">
              <motion.div
                className="text-center w-full max-w-xs"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <h2 className="text-2xl font-bold tracking-widest mb-2">
                  报上名来
                </h2>
                <p className="text-sm text-[var(--ink)]/40 mb-10">
                  峰子要知道你是谁
                </p>

                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleNameSubmit()}
                  placeholder="你的名号..."
                  className="w-full text-center text-xl py-3 bg-transparent border-b-2 border-[var(--ink)]/20 focus:border-[var(--ink)] outline-none placeholder:text-[var(--ink)]/20 tracking-widest"
                  autoFocus
                />

                <motion.button
                  className="mt-10 px-10 py-3 border-2 border-[var(--ink)] text-sm tracking-[0.5em] hover:bg-[var(--ink)] hover:text-[var(--paper)] transition-colors cursor-pointer"
                  whileTap={{ scale: 0.98 }}
                  onClick={handleNameSubmit}
                >
                  入门
                </motion.button>
              </motion.div>
            </div>
          )}
        </motion.div>
      )}

      {stage === 'quiz' && (
        <motion.div
          key="quiz"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Quiz onComplete={handleQuizComplete} />
        </motion.div>
      )}

      {stage === 'fortune' && (
        <motion.div
          key="fortune"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Fortune onComplete={handleFortuneComplete} />
        </motion.div>
      )}

      {stage === 'result' && fortune && (
        <motion.div
          key="result"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Result
            name={name}
            traits={traits}
            fortune={fortune}
            onRestart={handleRestart}
          />
        </motion.div>
      )}
    </AnimatePresence>
  )
}
