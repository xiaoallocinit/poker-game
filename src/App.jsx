import React, { useState, useEffect } from 'react';
import Player from './components/Player';
import {
  createDeck,
  shuffleDeck,
  evaluateHand,
  compareHands,
  getHandDescription
} from './gameLogic';

const INITIAL_CHIPS = 1000;
const ANTE = 10; // 底注

function App() {
  const [players, setPlayers] = useState([]);
  const [pot, setPot] = useState(0);
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [gamePhase, setGamePhase] = useState('waiting'); // waiting, betting, showdown, finished
  const [deck, setDeck] = useState([]);
  const [message, setMessage] = useState('点击"开始游戏"开始新一局');
  const [minBet, setMinBet] = useState(ANTE);
  const [showAllCards, setShowAllCards] = useState(false);

  // 初始化玩家
  const initializePlayers = () => {
    return [
      { id: 1, name: '你', chips: INITIAL_CHIPS, hand: [], currentBet: 0, status: 'active', isHuman: true },
      { id: 2, name: '电脑1', chips: INITIAL_CHIPS, hand: [], currentBet: 0, status: 'active', isHuman: false },
      { id: 3, name: '电脑2', chips: INITIAL_CHIPS, hand: [], currentBet: 0, status: 'active', isHuman: false },
    ];
  };

  // 开始新游戏
  const startNewGame = () => {
    const newPlayers = initializePlayers();
    const newDeck = shuffleDeck(createDeck());

    // 发牌（每人3张）
    let cardIndex = 0;
    newPlayers.forEach(player => {
      player.hand = [
        newDeck[cardIndex++],
        newDeck[cardIndex++],
        newDeck[cardIndex++]
      ];
      player.chips -= ANTE;
      player.currentBet = ANTE;
      player.status = 'active';
    });

    setPlayers(newPlayers);
    setDeck(newDeck.slice(cardIndex));
    setPot(ANTE * newPlayers.length);
    setMinBet(ANTE);
    setCurrentPlayerIndex(0);
    setGamePhase('betting');
    setShowAllCards(false);
    setMessage('游戏开始！你的回合，请选择操作');
  };

  // 玩家跟注
  const handleCall = () => {
    if (gamePhase !== 'betting') return;

    const player = players[currentPlayerIndex];
    const callAmount = minBet - player.currentBet;

    if (player.chips < callAmount) {
      setMessage('筹码不足！');
      return;
    }

    const newPlayers = [...players];
    newPlayers[currentPlayerIndex].chips -= callAmount;
    newPlayers[currentPlayerIndex].currentBet += callAmount;

    setPlayers(newPlayers);
    setPot(pot + callAmount);
    setMessage(`${player.name} 跟注 ${callAmount}`);

    nextTurn(newPlayers);
  };

  // 玩家加注
  const handleRaise = () => {
    if (gamePhase !== 'betting') return;

    const player = players[currentPlayerIndex];
    const raiseAmount = minBet * 2;

    if (player.chips < raiseAmount) {
      setMessage('筹码不足！');
      return;
    }

    const newPlayers = [...players];
    const totalBet = raiseAmount - player.currentBet;
    newPlayers[currentPlayerIndex].chips -= totalBet;
    newPlayers[currentPlayerIndex].currentBet = raiseAmount;

    setPlayers(newPlayers);
    setPot(pot + totalBet);
    setMinBet(raiseAmount);
    setMessage(`${player.name} 加注到 ${raiseAmount}`);

    nextTurn(newPlayers);
  };

  // 玩家弃牌
  const handleFold = () => {
    if (gamePhase !== 'betting') return;

    const newPlayers = [...players];
    newPlayers[currentPlayerIndex].status = 'folded';

    setPlayers(newPlayers);
    setMessage(`${players[currentPlayerIndex].name} 弃牌`);

    const activePlayers = newPlayers.filter(p => p.status === 'active');
    if (activePlayers.length === 1) {
      endGame(newPlayers, activePlayers[0]);
    } else {
      nextTurn(newPlayers);
    }
  };

  // 看牌（比牌）
  const handleShowdown = () => {
    setGamePhase('showdown');
    setShowAllCards(true);

    const activePlayers = players.filter(p => p.status === 'active');

    // 评估每个玩家的手牌
    activePlayers.forEach(player => {
      player.handEvaluation = getHandDescription(player.hand);
    });

    // 找出赢家
    let winner = activePlayers[0];
    for (let i = 1; i < activePlayers.length; i++) {
      if (compareHands(activePlayers[i].hand, winner.hand) > 0) {
        winner = activePlayers[i];
      }
    }

    setTimeout(() => {
      endGame(players, winner);
    }, 2000);
  };

  // 下一回合
  const nextTurn = (currentPlayers) => {
    let nextIndex = (currentPlayerIndex + 1) % currentPlayers.length;

    // 跳过已弃牌的玩家
    while (currentPlayers[nextIndex].status === 'folded') {
      nextIndex = (nextIndex + 1) % currentPlayers.length;
    }

    setCurrentPlayerIndex(nextIndex);

    // 检查是否所有玩家都下注相同
    const activePlayers = currentPlayers.filter(p => p.status === 'active');
    const allBetsEqual = activePlayers.every(p => p.currentBet === minBet);

    if (allBetsEqual && activePlayers.length > 1) {
      // 进入比牌阶段
      setTimeout(() => {
        setMessage('所有玩家已下注，准备比牌...');
        setTimeout(() => handleShowdown(), 1500);
      }, 500);
    } else if (!currentPlayers[nextIndex].isHuman) {
      // AI玩家回合
      setTimeout(() => aiTurn(currentPlayers, nextIndex), 1000);
    } else {
      setMessage('你的回合，请选择操作');
    }
  };

  // AI玩家决策
  const aiTurn = (currentPlayers, aiIndex) => {
    const aiPlayer = currentPlayers[aiIndex];
    const evaluation = evaluateHand(aiPlayer.hand);

    // 简单的AI策略
    const random = Math.random();

    if (evaluation.rank >= 4) {
      // 好牌，加注
      if (random > 0.3) {
        handleRaise();
      } else {
        handleCall();
      }
    } else if (evaluation.rank >= 2) {
      // 中等牌，跟注或弃牌
      if (random > 0.4) {
        handleCall();
      } else {
        handleFold();
      }
    } else {
      // 差牌，弃牌或跟注
      if (random > 0.7) {
        handleCall();
      } else {
        handleFold();
      }
    }
  };

  // 游戏结束
  const endGame = (currentPlayers, winner) => {
    const newPlayers = [...currentPlayers];
    const winnerIndex = newPlayers.findIndex(p => p.id === winner.id);

    newPlayers[winnerIndex].chips += pot;
    newPlayers[winnerIndex].status = 'winner';

    setPlayers(newPlayers);
    setGamePhase('finished');
    setShowAllCards(true);
    setMessage(`🎉 ${winner.name} 赢得了 ${pot} 筹码！`);
  };

  // 自动执行AI回合
  useEffect(() => {
    if (gamePhase === 'betting' && !players[currentPlayerIndex]?.isHuman) {
      setTimeout(() => aiTurn(players, currentPlayerIndex), 1000);
    }
  }, [currentPlayerIndex, gamePhase]);

  const currentPlayer = players[currentPlayerIndex];
  const canCall = gamePhase === 'betting' && currentPlayer?.isHuman;
  const canRaise = gamePhase === 'betting' && currentPlayer?.isHuman && currentPlayer?.chips >= minBet * 2;

  return (
    <div className="min-h-screen bg-gradient-to-br from-table-green via-green-800 to-green-900 p-4">
      <div className="max-w-6xl mx-auto">
        {/* 标题 */}
        <h1 className="text-5xl font-bold text-center text-yellow-300 mb-2 drop-shadow-lg">
          🃏 炸金花游戏
        </h1>
        <p className="text-center text-white mb-6 text-lg">
          三张牌比大小，牌型：豹子 &gt; 顺金 &gt; 金花 &gt; 顺子 &gt; 对子 &gt; 单牌
        </p>

        {/* 游戏状态 */}
        <div className="bg-white bg-opacity-20 rounded-xl p-6 mb-6 backdrop-blur-sm">
          <div className="flex justify-between items-center">
            <div className="text-white">
              <div className="text-sm mb-1">奖池</div>
              <div className="text-3xl font-bold text-yellow-300">💰 {pot}</div>
            </div>
            <div className="text-center flex-1">
              <div className="text-yellow-300 text-xl font-bold mb-2">{message}</div>
              {gamePhase === 'betting' && (
                <div className="text-white text-sm">当前最小下注: {minBet}</div>
              )}
            </div>
            <button
              onClick={startNewGame}
              className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-3 px-6 rounded-lg transition-colors shadow-lg"
            >
              {gamePhase === 'waiting' ? '开始游戏' : '新游戏'}
            </button>
          </div>
        </div>

        {/* 玩家区域 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          {players.map((player, index) => (
            <Player
              key={player.id}
              player={player}
              isCurrentPlayer={index === currentPlayerIndex && gamePhase === 'betting'}
              showCards={player.isHuman || showAllCards}
            />
          ))}
        </div>

        {/* 操作按钮 */}
        {gamePhase === 'betting' && currentPlayer?.isHuman && (
          <div className="flex justify-center gap-4">
            <button
              onClick={handleFold}
              disabled={!canCall}
              className="bg-red-600 hover:bg-red-700 disabled:bg-gray-500 disabled:cursor-not-allowed text-white font-bold py-4 px-8 rounded-lg transition-colors shadow-lg text-lg"
            >
              弃牌
            </button>
            <button
              onClick={handleCall}
              disabled={!canCall}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-500 disabled:cursor-not-allowed text-white font-bold py-4 px-8 rounded-lg transition-colors shadow-lg text-lg"
            >
              跟注 ({minBet - currentPlayer.currentBet})
            </button>
            <button
              onClick={handleRaise}
              disabled={!canRaise}
              className="bg-green-600 hover:bg-green-700 disabled:bg-gray-500 disabled:cursor-not-allowed text-white font-bold py-4 px-8 rounded-lg transition-colors shadow-lg text-lg"
            >
              加注 ({minBet * 2})
            </button>
          </div>
        )}

        {/* 游戏规则说明 */}
        <div className="mt-8 bg-white bg-opacity-10 rounded-xl p-4 backdrop-blur-sm">
          <h3 className="text-white font-bold mb-2">游戏规则：</h3>
          <ul className="text-white text-sm space-y-1">
            <li>• <strong>豹子</strong>：三张相同点数（如：AAA、KKK）</li>
            <li>• <strong>顺金</strong>：同花顺（如：♠A♠K♠Q）</li>
            <li>• <strong>金花</strong>：三张同花色（如：♥A♥9♥5）</li>
            <li>• <strong>顺子</strong>：三张连续点数（如：A23、234、QKA）</li>
            <li>• <strong>对子</strong>：两张相同点数（如：AAK、997）</li>
            <li>• <strong>单牌</strong>：不构成以上任何牌型</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default App;
