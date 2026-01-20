'use client';
import { useState } from 'react';
import Game from '../components/Game';

export default function Home() {
  const [gameStarted, setGameStarted] = useState(false);
  const [selectedGender, setSelectedGender] = useState<'male' | 'female'>('male');

  if (!gameStarted) {
    return (
      <main className="flex flex-col items-center justify-center min-h-screen bg-slate-900 text-white">
        <h1 className="text-4xl font-bold mb-8">Choose Your Character</h1>

        <div className="flex gap-8 mb-8">
          <div
            className={`cursor-pointer p-4 border-4 rounded-lg transition-all ${selectedGender === 'male' ? 'border-blue-500 bg-blue-900/30' : 'border-slate-700 hover:border-slate-500'}`}
            onClick={() => setSelectedGender('male')}
          >
            <h2 className="text-2xl text-center mb-2">Male</h2>
            {/* Nếu có ảnh preview thì tốt, tạm thời để placeholder */}
            <div className="w-32 h-32 bg-slate-800 flex items-center justify-center text-blue-400">
              ♂️
            </div>
          </div>

          <div
            className={`cursor-pointer p-4 border-4 rounded-lg transition-all ${selectedGender === 'female' ? 'border-pink-500 bg-pink-900/30' : 'border-slate-700 hover:border-slate-500'}`}
            onClick={() => setSelectedGender('female')}
          >
            <h2 className="text-2xl text-center mb-2">Female</h2>
            <div className="w-32 h-32 bg-slate-800 flex items-center justify-center text-pink-400">
              ♀️
            </div>
          </div>
        </div>

        <button
          onClick={() => setGameStarted(true)}
          className="px-8 py-3 bg-green-600 hover:bg-green-500 text-white font-bold rounded-lg text-xl transition-colors"
        >
          Start Game
        </button>
      </main>
    );
  }

  return (
    <main>
      <Game gender={selectedGender} />
    </main>
  );
}
