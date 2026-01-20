'use client';

import React, { useEffect, useRef } from 'react';

interface GameProps {
    gender: 'male' | 'female';
}

const Game: React.FC<GameProps> = ({ gender }) => {
    const gameContainerRef = useRef<HTMLDivElement>(null);
    const gameRef = useRef<any>(null);

    useEffect(() => {
        const initPhaser = async () => {
            if (gameContainerRef.current && !gameRef.current) {
                // Import động Phaser và MainScene chỉ ở phía Client
                const Phaser = await import('phaser');
                const { default: MainScene } = await import('../game/MainScene');

                const config: Phaser.Types.Core.GameConfig = {
                    type: Phaser.AUTO,
                    width: 800,
                    height: 600,
                    parent: gameContainerRef.current,
                    physics: {
                        default: 'arcade',
                        arcade: {
                            gravity: { x: 0, y: 0 },
                            debug: false
                        }
                    },
                    scene: MainScene as any,
                    callbacks: {
                        postBoot: (game) => {
                            game.registry.set('localGender', gender);
                        }
                    }
                };

                gameRef.current = new Phaser.Game(config);
            }
        };

        initPhaser();

        return () => {
            if (gameRef.current) {
                gameRef.current.destroy(true);
                gameRef.current = null;
            }
        };
    }, []);

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-slate-900">
            <h1 className="text-3xl font-bold text-white mb-4">Multiplayer Game Core</h1>
            <div ref={gameContainerRef} className="border-4 border-slate-700 rounded-lg shadow-2xl overflow-hidden" />
            <p className="mt-4 text-slate-400">Use arrow keys to move</p>
        </div>
    );
};

export default Game;
