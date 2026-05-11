const state = {
  day: 1,
  salary: 3000,
  sideIncome: 0,
  aiSkill: 0,
  performance: 80,
  energy: 80,
  happiness: 60,
  gameOver: false,
waitingChoice: false,
unlockedEndings: []
};

const elements = {
  day: document.getElementById("day"),
  salary: document.getElementById("salary"),
  sideIncome: document.getElementById("sideIncome"),
  aiSkill: document.getElementById("aiSkill"),
  performance: document.getElementById("performance"),
  energy: document.getElementById("energy"),
  happiness: document.getElementById("happiness"),
  log: document.getElementById("log"),
  ending: document.getElementById("ending"),
  endingTitle: document.getElementById("endingTitle"),
  endingText: document.getElementById("endingText"),
  workBtn: document.getElementById("workBtn"),
  learnBtn: document.getElementById("learnBtn"),
  restBtn: document.getElementById("restBtn"),
  restartBtn: document.getElementById("restartBtn"),
  shareBtn: document.getElementById("shareBtn"),
choicePanel: document.getElementById("choicePanel"),
choiceText: document.getElementById("choiceText"),
choiceA: document.getElementById("choiceA"),
choiceB: document.getElementById("choiceB"),
clearSaveBtn: document.getElementById("clearSaveBtn"),
endingCollection: document.getElementById("endingCollection")
};

const endings = [
  {
    id: "freedom",
    title: "初步自由",
    description: "副业收入超过工资，你第一次拥有了选择权。"
  },
  {
    id: "performanceCrash",
    title: "绩效崩盘",
    description: "摸鱼过猛，被现实按住教育。"
  },
  {
    id: "burnout",
    title: "精力耗尽",
    description: "你想同时做好一切，但身体先投降了。"
  },
  {
    id: "longStruggle",
    title: "长期拉扯",
    description: "60 天过去，你还在上班和副业之间反复横跳。"
  },
  {
    id: "moyuMaster",
    title: "摸鱼大师",
    description: "你把摸鱼变成了一门稳定恢复快乐的技术。"
  },
  {
    id: "aiBuilder",
    title: "AI 创业者",
    description: "你靠 AI 技能跑出了可观的副业收入。"
  },
  {
    id: "balancedLife",
    title: "平衡生活家",
    description: "你没有爆发，但绩效、精力和快乐都保持得不错。"
  }
];

function clamp(value) {
  return Math.max(0, Math.min(100, value));
}

function updateView() {
  elements.day.textContent = state.day;
  elements.salary.textContent = state.salary;
  elements.sideIncome.textContent = state.sideIncome;
  elements.aiSkill.textContent = state.aiSkill;
  elements.performance.textContent = state.performance;
  elements.energy.textContent = state.energy;
  elements.happiness.textContent = state.happiness;
  renderEndingCollection();
}

function renderEndingCollection() {
  elements.endingCollection.innerHTML = endings
    .map(function (ending) {
      const unlocked = state.unlockedEndings.includes(ending.id);

      return `
        <div class="ending-card ${unlocked ? "unlocked" : ""}">
          <strong>${unlocked ? ending.title : "???"}</strong>
          <span>${unlocked ? ending.description : "尚未解锁"}</span>
        </div>
      `;
    })
    .join("");
}

function addLog(text) {
  elements.log.textContent = text + "\n\n" + elements.log.textContent;
}

function nextDay(actionText) {
  if (state.gameOver || state.waitingChoice) {
    return;
  }

  state.day += 1;

  let growth = 0;

  if (state.aiSkill >= 20) {
    growth = Math.floor(state.aiSkill * 1.2);
    actionText += "\n你开始用 AI 做一些小工具，副业收入出现苗头。";
  }

  if (state.aiSkill >= 40) {
    growth = Math.floor(state.aiSkill * 2);
    actionText += "\n你解锁了 AI 辅助开发，副业效率明显提升。";
  }

  if (state.aiSkill >= 70) {
    growth = Math.floor(state.aiSkill * 3.5);
    actionText += "\n你解锁了独立产品能力，副业收入开始加速增长。";
  }

  if (growth > 0) {
    state.sideIncome += growth;
    actionText += `\n副业收入增加 ${growth}。`;
  }

  addLog(`第 ${state.day} 天：${actionText}`);

  if (Math.random() < 0.7) {
    showChoiceEvent();
  } else {
    addLog("今天没有突发事件，你继续稳定推进。");
    checkEnding();
  }

  saveGame();
  updateView();
}

function randomEvent() {
  const events = [
    {
      text: "领导突然巡查，你刚好在看 AI 教程。",
      effect: function () {
        state.performance = clamp(state.performance - 18);
        state.happiness = clamp(state.happiness - 6);
        return "绩效下降 18，快乐下降 6。";
      }
    },
    {
      text: "临时会议开了两个小时，主题是如何提高会议效率。",
      effect: function () {
        state.energy = clamp(state.energy - 16);
        state.happiness = clamp(state.happiness - 10);
        return "精力下降 16，快乐下降 10。";
      }
    },
    {
      text: "你在午休时刷到一个 AI 游戏开发案例，突然灵感爆发。",
      effect: function () {
        state.aiSkill = clamp(state.aiSkill + 8);
        state.happiness = clamp(state.happiness + 6);
        return "AI 技能增加 8，快乐增加 6。";
      }
    },
    {
      text: "同事把一个麻烦材料甩给了你，说这事只有你能搞定。",
      effect: function () {
        state.performance = clamp(state.performance - 8);
        state.energy = clamp(state.energy - 12);
        return "绩效下降 8，精力下降 12。";
      }
    },
    {
      text: "你下班后坚持健身，整个人状态明显变好。",
      effect: function () {
        state.energy = clamp(state.energy + 14);
        state.happiness = clamp(state.happiness + 8);
        return "精力增加 14，快乐增加 8。";
      }
    },
    {
      text: "你发了一条开发记录视频，虽然播放不高，但有人评论想试玩。",
      effect: function () {
        state.happiness = clamp(state.happiness + 10);
        state.sideIncome += 30;
        return "快乐增加 10，副业收入增加 30。";
      }
    },
    {
      text: "你陷入完美主义，花很久调整一个没人注意的按钮颜色。",
      effect: function () {
        state.energy = clamp(state.energy - 10);
        state.aiSkill = clamp(state.aiSkill + 2);
        return "精力下降 10，AI 技能增加 2。";
      }
    },
    {
      text: "你突然想开一个新项目，但及时忍住了。",
      effect: function () {
        state.performance = clamp(state.performance + 4);
        state.aiSkill = clamp(state.aiSkill + 5);
        return "绩效增加 4，AI 技能增加 5。";
      }
    }
  ];

  const event = events[Math.floor(Math.random() * events.length)];
  const result = event.effect();

  return `事件：${event.text}\n结果：${result}`;
}

function showChoiceEvent() {
  const events = [
    {
      text: "领导突然走近你的工位，你屏幕上正开着 AI 游戏开发教程。",
      optionA: "立刻切回工作材料",
      optionB: "假装在研究数字化转型",
      resultA: function () {
        state.performance = clamp(state.performance - 4);
        state.energy = clamp(state.energy - 6);
        return "你勉强蒙混过关，绩效下降 4，精力下降 6。";
      },
      resultB: function () {
        state.performance = clamp(state.performance + 4);
        state.aiSkill = clamp(state.aiSkill + 4);
        state.happiness = clamp(state.happiness + 4);
        return "领导似懂非懂地点了点头，绩效增加 4，AI 技能增加 4，快乐增加 4。";
      }
    },
    {
      text: "晚上你准备学习 AI，但朋友喊你打游戏。",
      optionA: "只打一局",
      optionB: "关掉消息继续学习",
      resultA: function () {
        state.happiness = clamp(state.happiness + 12);
        state.energy = clamp(state.energy - 10);
        return "快乐增加 12，但精力下降 10。";
      },
      resultB: function () {
        state.aiSkill = clamp(state.aiSkill + 8);
        state.happiness = clamp(state.happiness - 4);
        return "AI 技能增加 8，但快乐下降 4。";
      }
    },
    {
      text: "你发现游戏里一个按钮颜色不够舒服，完美主义开始发作。",
      optionA: "继续打磨细节",
      optionB: "先发布，后优化",
      resultA: function () {
        state.energy = clamp(state.energy - 14);
        state.aiSkill = clamp(state.aiSkill + 3);
        return "细节变好了一点，AI 技能增加 3，但精力下降 14。";
      },
      resultB: function () {
        state.sideIncome += 40;
        state.happiness = clamp(state.happiness + 8);
        return "你把版本发了出去，有人试玩，副业收入增加 40，快乐增加 8。";
      }
    },
    {
      text: "你看到一个新 AI 工具，据说能十倍提升效率。",
      optionA: "立刻研究新工具",
      optionB: "先把今天功能做完",
      resultA: function () {
        state.energy = clamp(state.energy - 8);
        state.aiSkill = clamp(state.aiSkill + 4);
        return "你学到一点东西，但今天节奏被打乱，精力下降 8，AI 技能增加 4。";
      },
      resultB: function () {
        state.aiSkill = clamp(state.aiSkill + 6);
        state.sideIncome += 20;
        return "你保持节奏完成了功能，AI 技能增加 6，副业收入增加 20。";
      }
    }
  ];

  const event = events[Math.floor(Math.random() * events.length)];

  state.waitingChoice = true;
  elements.choiceText.textContent = event.text;
  elements.choiceA.textContent = event.optionA;
  elements.choiceB.textContent = event.optionB;
  elements.choicePanel.classList.remove("hidden");

  elements.choiceA.onclick = function () {
    resolveChoice(event.resultA());
  };

  elements.choiceB.onclick = function () {
    resolveChoice(event.resultB());
  };
}

function resolveChoice(resultText) {
  addLog(`选择结果：${resultText}`);
  state.waitingChoice = false;
  elements.choicePanel.classList.add("hidden");
  checkEnding();
  saveGame();
  updateView();
}
function doWork() {
  state.salary += 120;
  state.performance = clamp(state.performance + 10);
  state.energy = clamp(state.energy - 16);
  state.happiness = clamp(state.happiness - 10);

  nextDay("你选择认真工作。工资增加 120，绩效提升，但精力和快乐下降。");
}

function doLearn() {
  const gain = state.happiness < 30 ? 6 : 10;
  state.aiSkill = clamp(state.aiSkill + gain);
  state.performance = clamp(state.performance - 6);
  state.energy = clamp(state.energy - 14);
  state.happiness = clamp(state.happiness + 2);

  nextDay(`你偷偷学习 AI。AI 技能增加 ${gain}，但绩效小幅下降。`);
}

function doRest() {
  state.happiness = clamp(state.happiness + 18);
  state.energy = clamp(state.energy + 12);
  state.performance = clamp(state.performance - 8);

  nextDay("你选择摸鱼放松。快乐和精力恢复，但绩效下降。");
}

function checkEnding() {
  if (state.sideIncome >= state.salary) {
    endGame(
      "freedom",
      "你获得了初步自由",
      "副业收入终于超过工资。你还没有真正退休，但已经拥有了选择权。"
    );
    return;
  }

  if (state.performance <= 0) {
    endGame(
      "performanceCrash",
      "绩效崩盘",
      "你被领导重点关注。自由之路还没开始，先被现实教育了一顿。"
    );
    return;
  }

  if (state.energy <= 0) {
    endGame(
      "burnout",
      "精力耗尽",
      "你试图同时上班、学习、做副业，但身体先投降了。"
    );
    return;
  }

  if (state.day > 60) {
    if (state.aiSkill >= 70 && state.sideIncome >= 2000) {
      endGame(
        "aiBuilder",
        "AI 创业者",
        "虽然副业还没超过工资，但你已经拥有了可持续增长的产品能力。"
      );
      return;
    }

    if (state.performance >= 70 && state.energy >= 60 && state.happiness >= 60) {
      endGame(
        "balancedLife",
        "平衡生活家",
        "你没有立刻逆袭，但保住了工作、身体和心态，副业仍在成长。"
      );
      return;
    }

    if (state.happiness >= 85) {
      endGame(
        "moyuMaster",
        "摸鱼大师",
        "你没有赚到大钱，但你已经把工位生活过成了低压模式。"
      );
      return;
    }

    endGame(
      "longStruggle",
      "长期拉扯",
      "60 天过去了，你还没有完成突破。也许下一轮需要更激进的策略。"
    );
  }
}

function endGame(endingId, title, text) {
  state.gameOver = true;

  if (!state.unlockedEndings.includes(endingId)) {
    state.unlockedEndings.push(endingId);
  }

  elements.endingTitle.textContent = title;
  elements.endingText.textContent = text;
  elements.ending.classList.remove("hidden");
  elements.workBtn.disabled = true;
  elements.learnBtn.disabled = true;
  elements.restBtn.disabled = true;

  saveGame();
  renderEndingCollection();
}

function shareEnding() {
  const title = elements.endingTitle.textContent;
  const text = elements.endingText.textContent;

  const shareText = `我在《摸鱼进化论》里打出了「${title}」结局。\n${text}\n\n这是一个关于上班、摸鱼、偷偷学 AI、做副业的网页小游戏。`;

  navigator.clipboard.writeText(shareText).then(function () {
    addLog("结局文案已复制，可以发给朋友或发到评论区。");
  }).catch(function () {
    addLog("复制失败。你可以手动复制结局文字。");
  });
}

function restart() {
  state.day = 1;
  state.salary = 3000;
  state.sideIncome = 0;
  state.aiSkill = 0;
  state.performance = 80;
  state.energy = 80;
  state.happiness = 60;
  state.gameOver = false;
  state.waitingChoice = false;

  elements.log.textContent = "第 1 天开始。你坐在工位上，决定悄悄改变人生。";
  elements.ending.classList.add("hidden");
  elements.choicePanel.classList.add("hidden");
  elements.workBtn.disabled = false;
  elements.learnBtn.disabled = false;
  elements.restBtn.disabled = false;

  saveGame();
  updateView();
}

function saveGame() {
  localStorage.setItem("moyuEvolutionSave", JSON.stringify(state));
}

function loadGame() {
  const saved = localStorage.getItem("moyuEvolutionSave");

  if (!saved) {
    return;
  }

  const savedState = JSON.parse(saved);

  Object.assign(state, savedState);
  state.waitingChoice = false;
  state.gameOver = false;
}
elements.workBtn.addEventListener("click", doWork);
elements.learnBtn.addEventListener("click", doLearn);
elements.restBtn.addEventListener("click", doRest);
elements.restartBtn.addEventListener("click", restart);
elements.shareBtn.addEventListener("click", shareEnding);
elements.clearSaveBtn.addEventListener("click", function () {
  localStorage.removeItem("moyuEvolutionSave");
  restart();
});

loadGame();
updateView();
