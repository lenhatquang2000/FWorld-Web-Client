import * as Phaser from 'phaser';
import socket from '../lib/socket';
import { Player } from './Player';

export default class MainScene extends Phaser.Scene {
    private localPlayer?: Player;
    private otherPlayers: Map<string, Player> = new Map();

    constructor() {
        super('MainScene');
    }

    preload() {
        console.log('Preloading assets...');
        // Load ảnh tĩnh (không split)
        this.load.image('body_male', '/assets/male/image.png');
        this.load.image('body_female', '/assets/female/image.png');

        this.load.spritesheet('armor_base', '/assets/armor.png', {
            frameWidth: 256,
            frameHeight: 512
        });
    }

    create() {
        console.log('Creating MainScene...');
        // Kiểm tra xem texture đã load chưa
        if (!this.textures.exists('body_male')) console.error('Missing texture: body_male');
        if (!this.textures.exists('body_female')) console.error('Missing texture: body_female');

        // Xóa sạch listeners cũ
        socket.off('currentPlayers');
        socket.off('newPlayer');
        socket.off('playerMoved');
        socket.off('playerDisconnected');

        // Không tạo animation vì đang dùng ảnh tĩnh

        const myGender = this.registry.get('localGender') || 'male';

        // Gửi tín hiệu start kèm giới tính
        socket.emit('start', { gender: myGender });

        socket.on('currentPlayers', (players: any) => {
            Object.keys(players).forEach((id) => {
                if (this.otherPlayers.has(id)) return;

                const pInfo = players[id];
                if (id === socket.id) {
                    if (!this.localPlayer) {
                        this.localPlayer = new Player(this, pInfo.x, pInfo.y, id, true, pInfo.gender);
                    }
                } else {
                    const other = new Player(this, pInfo.x, pInfo.y, id, false, pInfo.gender);
                    this.otherPlayers.set(id, other);
                }
            });
        });

        socket.on('newPlayer', (playerInfo: any) => {
            if (this.otherPlayers.has(playerInfo.playerId) || playerInfo.playerId === socket.id) return;
            const other = new Player(this, playerInfo.x, playerInfo.y, playerInfo.playerId, false, playerInfo.gender);
            this.otherPlayers.set(playerInfo.playerId, other);
        });

        socket.on('playerMoved', (playerInfo: any) => {
            const other = this.otherPlayers.get(playerInfo.playerId);
            if (other) {
                other.setPosition(playerInfo.x, playerInfo.y);
                other.setFlipX(playerInfo.flipX);
                // if (playerInfo.anim) other.play(playerInfo.anim); // Tắt sync anim
            }
        });

        socket.on('playerDisconnected', (playerId: string) => {
            const other = this.otherPlayers.get(playerId);
            if (other) {
                other.destroy();
                this.otherPlayers.delete(playerId);
            }
        });
    }

    update() {
        if (!this.localPlayer) return;

        const cursors = this.input.keyboard?.createCursorKeys();
        const body = this.localPlayer.body as Phaser.Physics.Arcade.Body;
        const speed = 250;
        let moved = false;
        let currentAnim = 'idle';

        body.setVelocity(0);

        if (cursors) {
            if (cursors.left.isDown) {
                body.setVelocityX(-speed);
                this.localPlayer.setFlipX(true);
                moved = true;
                currentAnim = 'walk';
            } else if (cursors.right.isDown) {
                body.setVelocityX(speed);
                this.localPlayer.setFlipX(false);
                moved = true;
                currentAnim = 'walk';
            }

            if (cursors.up.isDown) {
                body.setVelocityY(-speed);
                moved = true;
                currentAnim = 'walk';
            } else if (cursors.down.isDown) {
                body.setVelocityY(speed);
                moved = true;
                currentAnim = 'walk';
            }
        }

        // Tạm tắt play animation
        // this.localPlayer.play(currentAnim);

        // Chỉ gửi dữ liệu khi thực sự có di chuyển hoặc thay đổi animation
        // const currentSpriteAnim = this.localPlayer.bodySprite.anims.currentAnim?.key;
        if (moved) { // || (currentSpriteAnim && currentSpriteAnim.includes('walk'))) {
            socket.emit('playerMovement', {
                x: this.localPlayer.x,
                y: this.localPlayer.y,
                flipX: this.localPlayer.bodySprite.flipX,
                anim: currentAnim
            });
        }
    }
}
