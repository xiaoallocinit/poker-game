import React from 'react';

/**
 * 扑克牌组件
 */
const Card = ({ card, isHidden = false, isSelected = false, onClick }) => {
  if (!card) return null;

  // 判断是否是红色花色
  const isRed = card.suit === '♥' || card.suit === '♦';

  if (isHidden) {
    return (
      <div className="w-20 h-28 bg-gradient-to-br from-blue-600 to-blue-800 rounded-lg card-shadow flex items-center justify-center">
        <div className="text-white text-4xl">🂠</div>
      </div>
    );
  }

  return (
    <div
      onClick={onClick}
      className={`
        w-20 h-28 bg-white rounded-lg card-shadow cursor-pointer
        flex flex-col items-center justify-between p-2
        transition-all duration-200
        ${isSelected ? 'ring-4 ring-yellow-400 transform -translate-y-2' : ''}
        ${onClick ? 'card-hover' : ''}
      `}
    >
      {/* 顶部花色和点数 */}
      <div className={`text-left w-full ${isRed ? 'text-poker-red' : 'text-poker-black'}`}>
        <div className="text-xl font-bold leading-none">{card.rank}</div>
        <div className="text-2xl leading-none">{card.suit}</div>
      </div>

      {/* 中间大号花色 */}
      <div className={`text-5xl ${isRed ? 'text-poker-red' : 'text-poker-black'}`}>
        {card.suit}
      </div>
    </div>
  );
};

export default Card;
