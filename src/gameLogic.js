/**
 * 炸金花游戏核心逻辑
 */

// 花色定义
export const SUITS = {
  SPADE: '♠',   // 黑桃
  HEART: '♥',   // 红桃
  DIAMOND: '♦', // 方块
  CLUB: '♣'     // 梅花
};

// 点数定义（A=14, K=13, Q=12, J=11）
export const RANKS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];

// 牌型等级（数字越大越大）
export const HAND_RANKS = {
  HIGH_CARD: 1,      // 单牌
  PAIR: 2,           // 对子
  STRAIGHT: 3,       // 顺子
  FLUSH: 4,          // 金花
  STRAIGHT_FLUSH: 5, // 顺金
  THREE_OF_KIND: 6   // 豹子
};

/**
 * 创建一副牌
 */
export function createDeck() {
  const deck = [];
  const suits = Object.values(SUITS);

  for (let suit of suits) {
    for (let i = 0; i < RANKS.length; i++) {
      deck.push({
        suit,
        rank: RANKS[i],
        value: i + 2 // 2-14
      });
    }
  }

  return deck;
}

/**
 * 洗牌
 */
export function shuffleDeck(deck) {
  const newDeck = [...deck];
  for (let i = newDeck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newDeck[i], newDeck[j]] = [newDeck[j], newDeck[i]];
  }
  return newDeck;
}

/**
 * 获取牌的值（A=14）
 */
function getCardValue(card) {
  return card.value;
}

/**
 * 判断是否是同花
 */
function isFlush(cards) {
  return cards.every(card => card.suit === cards[0].suit);
}

/**
 * 判断是否是顺子
 */
function isStraight(cards) {
  const values = cards.map(c => c.value).sort((a, b) => a - b);

  // 普通顺子
  if (values[2] - values[1] === 1 && values[1] - values[0] === 1) {
    return true;
  }

  // A-2-3 特殊顺子
  if (values[0] === 2 && values[1] === 3 && values[2] === 14) {
    return true;
  }

  return false;
}

/**
 * 判断是否是豹子（三张相同）
 */
function isThreeOfKind(cards) {
  return cards[0].value === cards[1].value && cards[1].value === cards[2].value;
}

/**
 * 判断是否是对子
 */
function isPair(cards) {
  const values = cards.map(c => c.value).sort((a, b) => a - b);
  return values[0] === values[1] || values[1] === values[2];
}

/**
 * 获取对子信息
 */
function getPairInfo(cards) {
  const values = cards.map(c => c.value).sort((a, b) => a - b);

  if (values[0] === values[1]) {
    return { pairValue: values[0], kicker: values[2] };
  } else {
    return { pairValue: values[1], kicker: values[0] };
  }
}

/**
 * 评估手牌
 */
export function evaluateHand(cards) {
  if (cards.length !== 3) {
    throw new Error('必须是3张牌');
  }

  const sortedCards = [...cards].sort((a, b) => b.value - a.value);
  const values = sortedCards.map(c => c.value);

  // 豹子
  if (isThreeOfKind(sortedCards)) {
    return {
      rank: HAND_RANKS.THREE_OF_KIND,
      name: '豹子',
      value: values[0] * 1000000
    };
  }

  // 顺金
  if (isFlush(sortedCards) && isStraight(sortedCards)) {
    // A-2-3 特殊处理
    let straightValue;
    if (values[0] === 14 && values[1] === 3 && values[2] === 2) {
      straightValue = 3; // A-2-3 作为最小的顺子
    } else {
      straightValue = values[0];
    }

    return {
      rank: HAND_RANKS.STRAIGHT_FLUSH,
      name: '顺金',
      value: straightValue * 10000
    };
  }

  // 金花
  if (isFlush(sortedCards)) {
    return {
      rank: HAND_RANKS.FLUSH,
      name: '金花',
      value: values[0] * 10000 + values[1] * 100 + values[2]
    };
  }

  // 顺子
  if (isStraight(sortedCards)) {
    let straightValue;
    if (values[0] === 14 && values[1] === 3 && values[2] === 2) {
      straightValue = 3;
    } else {
      straightValue = values[0];
    }

    return {
      rank: HAND_RANKS.STRAIGHT,
      name: '顺子',
      value: straightValue * 10000
    };
  }

  // 对子
  if (isPair(sortedCards)) {
    const pairInfo = getPairInfo(sortedCards);
    return {
      rank: HAND_RANKS.PAIR,
      name: '对子',
      value: pairInfo.pairValue * 10000 + pairInfo.kicker
    };
  }

  // 单牌
  return {
    rank: HAND_RANKS.HIGH_CARD,
    name: '单牌',
    value: values[0] * 10000 + values[1] * 100 + values[2]
  };
}

/**
 * 比较两手牌
 * @returns 1: hand1赢, -1: hand2赢, 0: 平局
 */
export function compareHands(hand1, hand2) {
  const eval1 = evaluateHand(hand1);
  const eval2 = evaluateHand(hand2);

  // 先比较牌型等级
  if (eval1.rank !== eval2.rank) {
    return eval1.rank > eval2.rank ? 1 : -1;
  }

  // 牌型相同，比较值
  if (eval1.value > eval2.value) {
    return 1;
  } else if (eval1.value < eval2.value) {
    return -1;
  } else {
    return 0;
  }
}

/**
 * 获取牌型描述
 */
export function getHandDescription(cards) {
  const evaluation = evaluateHand(cards);
  const values = cards.map(c => c.rank).join('-');

  return `${evaluation.name} (${values})`;
}
