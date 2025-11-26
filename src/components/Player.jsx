import React from 'react';
import Card from './Card';

/**
 * 玩家区域组件
 */
const Player = ({
  player,
  isCurrentPlayer = false,
  showCards = false,
  onCardClick
}) => {
  if (!player) return null;

  return (
    <div className={`
      flex flex-col items-center p-4 rounded-xl
      ${isCurrentPlayer ? 'bg-yellow-100 ring-4 ring-yellow-400' : 'bg-white bg-opacity-10'}
    `}>
      {/* 玩家信息 */}
      <div className="mb-4 text-center">
        <div className={`text-lg font-bold mb-1 ${isCurrentPlayer ? 'text-yellow-600' : 'text-white'}`}>
          {player.name}
          {isCurrentPlayer && <span className="ml-2 text-sm">(你)</span>}
        </div>
        <div className="flex gap-4 text-sm">
          <span className={`${isCurrentPlayer ? 'text-gray-700' : 'text-gray-300'}`}>
            筹码: <span className="font-bold text-green-400">{player.chips}</span>
          </span>
          {player.currentBet > 0 && (
            <span className={`${isCurrentPlayer ? 'text-gray-700' : 'text-gray-300'}`}>
              当前下注: <span className="font-bold text-yellow-400">{player.currentBet}</span>
            </span>
          )}
        </div>
        {player.status && (
          <div className={`mt-1 text-xs px-2 py-1 rounded ${
            player.status === 'folded' ? 'bg-red-500' :
            player.status === 'winner' ? 'bg-green-500' :
            'bg-blue-500'
          } text-white inline-block`}>
            {player.status === 'folded' ? '已弃牌' :
             player.status === 'winner' ? '🎉 胜利' :
             player.status}
          </div>
        )}
      </div>

      {/* 手牌 */}
      <div className="flex gap-2">
        {player.hand.map((card, index) => (
          <Card
            key={index}
            card={card}
            isHidden={!showCards && player.status !== 'folded'}
            onClick={onCardClick ? () => onCardClick(index) : null}
          />
        ))}
      </div>

      {/* 牌型说明 */}
      {showCards && player.handEvaluation && (
        <div className="mt-2 text-sm font-bold text-yellow-300 bg-black bg-opacity-50 px-3 py-1 rounded">
          {player.handEvaluation}
        </div>
      )}
    </div>
  );
};

export default Player;
