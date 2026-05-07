const quizzes = [
  {
    stage: 1,
    question: '妹妹接受 MRI 顯影劑注射後，患肢出現腫脹、緊繃、冰冷與灌流變差，最需要先警覺什麼？',
    options: [
      '正常注射後短暫反應，先觀察到隔天',
      '顯影劑外滲傷害，且可能進展為急性筋膜室症候群',
      'Sturge-Weber syndrome 的典型急性發作',
      '單純皮下瘀青，只需加壓包紮'
    ],
    answer: 1,
    explanation: '外滲合併 tense swelling、cold extremity 與灌流惡化，是筋膜室症候群的高風險組合。'
  },
  {
    stage: 2,
    question: '急性筋膜室症候群最核心的病理生理是什麼？',
    options: [
      '皮膚感染造成局部發紅',
      '筋膜室壓力上升，超過微血管灌流壓，造成缺血',
      '顯影劑讓全身血壓升高',
      '血小板低直接造成肌肉癱瘓'
    ],
    answer: 1,
    explanation: '壓力上升會阻斷微循環，缺血又造成水腫，形成惡性循環。'
  },
  {
    stage: 3,
    question: '評估疑似筋膜室症候群時，哪個做法最正確？',
    options: [
      '只看皮膚有沒有破皮',
      '等 MRI 確認後再通知外科',
      '連續神經血管評估並與對側比較，必要時量測室內壓',
      '只追蹤血小板，不需要檢查患肢'
    ],
    answer: 2,
    explanation: '早期診斷主要靠臨床連續評估；影像不應延誤處置。'
  },
  {
    stage: 4,
    question: '若已出現 cold extremity、tense swelling 與灌流惡化，最適合的下一步是？',
    options: [
      '加壓包紮讓腫脹消退',
      '只冰敷並等 24 小時後再評估',
      '停止注射、紀錄與密集評估，並立即外科會診評估減壓',
      '繼續完成顯影劑注射，以免 MRI 失敗'
    ],
    answer: 2,
    explanation: '疑似 CS 時處置目標是恢復灌流，不能被保守治療延誤。'
  },
  {
    stage: 5,
    question: '預防類似事件，最重要的系統性作法是什麼？',
    options: [
      '只提醒單一照護者下次更小心',
      '建立高風險辨識、注射監測、通報升級與標準化處置流程',
      '所有病人都避免做 MRI',
      '事件後補寫紀錄即可'
    ],
    answer: 1,
    explanation: '預防外滲傷害需要靠流程與團隊訓練，而不是只靠個人記憶。'
  },
  {
    stage: 6,
    question: '本案最能決定預後的關鍵是什麼？',
    options: [
      '是否完整描述 MRI 報告',
      '是否及時辨認灌流危機並升級為外科急症',
      '是否等所有抽血結果回來再處理',
      '是否先確認皮膚有沒有壞死'
    ],
    answer: 1,
    explanation: '筋膜室症候群是時間敏感急症；及時辨認與減壓比等待完整檢查更重要。'
  }
]

const stageNames = ['個案危機', '病理機轉', '評估策略', '治療決策', '預防流程', '決策模擬']
const cycleTexts = [
  '顯影劑離開血管，進入皮下軟組織與筋膜室周邊。',
  '高滲透壓與局部刺激造成組織水腫，外滲體積也增加機械壓迫。',
  '筋膜室內壓上升，靜脈回流受阻，水腫繼續加劇。',
  '微血管灌流下降，患肢變冷、蒼白、CRT 延長，Doppler 可能變差。',
  '缺血持續會導致神經與肌肉壞死，延誤越久越難逆轉。'
]

const progressKey = 'case10-question5-progress-v2'
let progress = Number(localStorage.getItem(progressKey) || 0)
let selectedSort = []

function saveProgress(value) {
  progress = Math.max(progress, value)
  localStorage.setItem(progressKey, String(progress))
  updateLocks()
}

function renderMap() {
  const map = document.querySelector('#stageMap')
  map.innerHTML = stageNames.map((name, index) => {
    const stage = index + 1
    return `
      <a class="map-card" data-map-stage="${stage}" href="#stage-${stage}">
        <span>第 ${stage} 幕</span>
        <strong>${name}</strong>
      </a>
    `
  }).join('')
}

function renderQuizzes() {
  quizzes.forEach((quiz) => {
    const root = document.querySelector(`[data-quiz="${quiz.stage}"]`)
    const nextTarget = quiz.stage === quizzes.length ? '#summary' : `#stage-${quiz.stage + 1}`
    const nextText = quiz.stage === quizzes.length ? '查看最終總結 →' : '繼續閱讀 →'
    root.innerHTML = `
      <div class="quiz-head">
        <span>關卡 ${quiz.stage} / ${quizzes.length}</span>
        <strong>答對後解鎖下一幕</strong>
      </div>
      <h3>${quiz.question}</h3>
      <div class="options">
        ${quiz.options.map((option, index) => `
          <button class="option-button" type="button" data-stage="${quiz.stage}" data-option="${index}">
            <b>${String.fromCharCode(65 + index)}</b>
            <span>${option}</span>
          </button>
        `).join('')}
      </div>
      <div class="feedback" id="feedback-${quiz.stage}" aria-live="polite">請選擇一個答案。</div>
      <a class="next-link" id="next-${quiz.stage}" href="${nextTarget}">${nextText}</a>
    `
  })
}

function updateLocks() {
  document.querySelectorAll('.stage').forEach((stage) => {
    const n = Number(stage.dataset.stage)
    const unlocked = n <= progress + 1
    stage.classList.toggle('locked', !unlocked)
    stage.setAttribute('aria-disabled', String(!unlocked))
  })

  const summary = document.querySelector('#summary')
  const summaryUnlocked = progress >= quizzes.length
  summary.classList.toggle('locked', !summaryUnlocked)
  summary.setAttribute('aria-disabled', String(!summaryUnlocked))

  document.querySelector('#progressText').textContent = `${Math.min(progress, quizzes.length)} / ${quizzes.length}`
  document.querySelector('#progressBar').style.width = `${Math.min(progress / quizzes.length, 1) * 100}%`

  document.querySelectorAll('.map-card').forEach((card) => {
    const n = Number(card.dataset.mapStage)
    card.classList.toggle('unlocked', n <= progress + 1)
    card.classList.toggle('complete', n <= progress)
  })

  quizzes.forEach((quiz) => {
    const link = document.querySelector(`#next-${quiz.stage}`)
    if (link) link.classList.toggle('show', progress >= quiz.stage)
  })
}

function handleAnswer(event) {
  const button = event.target.closest('.option-button')
  if (!button) return

  const stage = Number(button.dataset.stage)
  const selected = Number(button.dataset.option)
  const quiz = quizzes.find((item) => item.stage === stage)
  const feedback = document.querySelector(`#feedback-${stage}`)
  const options = document.querySelectorAll(`.option-button[data-stage="${stage}"]`)

  options.forEach((option) => option.classList.remove('correct', 'wrong'))

  if (selected === quiz.answer) {
    button.classList.add('correct')
    feedback.textContent = `答對了。${quiz.explanation}`
    saveProgress(stage)
  } else {
    button.classList.add('wrong')
    feedback.textContent = '這個答案不夠精準。回到本幕紅旗與處置原則，再試一次。'
  }
}

function setupTabs() {
  document.querySelectorAll('.tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      const panelId = tab.dataset.tab
      tab.parentElement.querySelectorAll('.tab').forEach((item) => item.classList.remove('active'))
      document.querySelectorAll('.tab-panel').forEach((panel) => panel.classList.remove('active'))
      tab.classList.add('active')
      document.querySelector(`#${panelId}`).classList.add('active')
    })
  })
}

function setupCycle() {
  document.querySelectorAll('[data-cycle]').forEach((button) => {
    button.addEventListener('click', () => {
      document.querySelectorAll('[data-cycle]').forEach((item) => item.classList.remove('active'))
      button.classList.add('active')
      document.querySelector('#cycleOutput').textContent = cycleTexts[Number(button.dataset.cycle)]
    })
  })
}

function setupRiskTool() {
  const checks = document.querySelectorAll('.risk-check')
  const result = document.querySelector('#riskResult')
  const needle = document.querySelector('#riskNeedle')
  checks.forEach((check) => {
    check.addEventListener('change', () => {
      const score = [...checks].reduce((sum, item) => sum + (item.checked ? Number(item.value) : 0), 0)
      const percent = Math.min(score / 8, 1) * 100
      needle.style.left = `calc(${percent}% - 4px)`
      if (score >= 5) {
        result.textContent = '高度危險：立即通知上級與外科，評估筋膜室壓力與減壓。'
        result.style.background = '#fff0f0'
      } else if (score >= 3) {
        result.textContent = '中高風險：加密神經血管評估，準備升級會診。'
        result.style.background = '#fff6d9'
      } else if (score > 0) {
        result.textContent = '需密切追蹤：標記範圍、雙側比較，持續觀察變化。'
        result.style.background = '#edf3ff'
      } else {
        result.textContent = '尚未選擇徵象。'
        result.style.background = '#edf3ff'
      }
    })
  })
}

function setupSorter() {
  const buttons = document.querySelectorAll('#sorter button')
  const feedback = document.querySelector('#sortFeedback')
  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      if (button.classList.contains('selected')) return
      selectedSort.push(Number(button.dataset.order))
      button.classList.add('selected')
      button.dataset.picked = selectedSort.length
    })
  })

  document.querySelector('#checkSort').addEventListener('click', () => {
    if (selectedSort.length < buttons.length) {
      feedback.textContent = '還沒排完，請把所有步驟都點選一次。'
      feedback.style.background = '#fff6d9'
      return
    }
    const correct = selectedSort.every((value, index) => value === index + 1)
    if (correct) {
      feedback.textContent = '排序正確：先停止注射與回抽，再記錄與連續評估，出現缺血時立即外科會診。'
      feedback.style.background = '#eaf8f0'
    } else {
      feedback.textContent = '排序需要調整：急症處置先止損，再做紀錄與評估，最後依紅旗升級。'
      feedback.style.background = '#fff0f0'
    }
  })

  document.querySelector('#clearSort').addEventListener('click', () => {
    selectedSort = []
    buttons.forEach((button) => {
      button.classList.remove('selected')
      delete button.dataset.picked
    })
    feedback.textContent = '依序點選步驟後檢查。'
    feedback.style.background = '#edf3ff'
  })
}

function setupReadingProgress() {
  const bar = document.querySelector('#readProgress')
  window.addEventListener('scroll', () => {
    const max = document.documentElement.scrollHeight - window.innerHeight
    const value = max > 0 ? window.scrollY / max : 0
    bar.style.width = `${Math.min(Math.max(value, 0), 1) * 100}%`
  }, { passive: true })
}

function setupReset() {
  document.querySelector('#resetProgress').addEventListener('click', () => {
    localStorage.removeItem(progressKey)
    progress = 0
    updateLocks()
    document.querySelector('#top').scrollIntoView()
  })
}

renderMap()
renderQuizzes()
setupTabs()
setupCycle()
setupRiskTool()
setupSorter()
setupReadingProgress()
setupReset()
updateLocks()
document.addEventListener('click', handleAnswer)
