import * as Phaser from 'phaser';

export class Player extends Phaser.GameObjects.Container {
    public bodySprite: Phaser.GameObjects.Sprite;
    public armorSprite: Phaser.GameObjects.Sprite;
    public playerId: string;
    public gender: string;

    constructor(scene: Phaser.Scene, x: number, y: number, playerId: string, isLocal: boolean, gender: string = 'male') {
        super(scene, x, y);
        this.playerId = playerId;
        this.gender = gender;

        // Tấm ảnh clean_body_v2 là 1024x1024, có 4 cột 2 hàng -> mỗi frame 256x512
        const frameW = 256;
        const frameH = 512;
        const scale = 0.3;

        // LAYER 1: BODY
        // Load sprite dựa theo giới tính
        this.bodySprite = scene.add.sprite(0, 0, `body_${gender}`);
        this.bodySprite.setScale(scale);

        // LAYER 2: ARMOR (Dùng chung texture nhưng nhuộm màu để giả lập giáp)
        // Khi bạn có file armor.png sạch, chỉ cần đổi 'player_body' thành 'player_armor'
        this.armorSprite = scene.add.sprite(0, 0, `body_${gender}`); // Tạm thời dùng body làm nền
        this.armorSprite.setScale(scale);
        this.armorSprite.setTint(0x555555); // Màu xám thép
        this.armorSprite.setAlpha(0.7); // Hơi trong suốt để thấy body bên dưới

        this.add([this.bodySprite, this.armorSprite]);

        // ĐỒNG BỘ FRAME TUYỆT ĐỐI
        this.bodySprite.on(Phaser.Animations.Events.ANIMATION_UPDATE, (_anim: any, frame: any) => {
            this.armorSprite.setFrame(frame.index);
        });

        // Nhãn tên
        const nameTag = scene.add.text(0, -80, isLocal ? 'You' : `Player ${playerId.substring(0, 4)}`, {
            fontSize: '16px',
            color: isLocal ? '#00ff00' : '#ffffff',
            stroke: '#000000',
            strokeThickness: 4
        }).setOrigin(0.5);
        this.add(nameTag);

        scene.physics.add.existing(this);
        const bodyPhysic = this.body as Phaser.Physics.Arcade.Body;
        bodyPhysic.setCollideWorldBounds(true);
        bodyPhysic.setSize(60, 100);
        bodyPhysic.setOffset(-30, -50);

        scene.add.existing(this);

        this.startBreathingEffect();
    }

    startBreathingEffect() {
        // Hiệu ứng "nhúng nhúng" (Breathing/Bobbing)
        // Co dãn nhẹ trục Y: từ 0.3 lên 0.31 rồi về lại
        this.scene.tweens.add({
            targets: [this.bodySprite, this.armorSprite],
            scaleY: 0.29, // Co lại một chút (Scale gốc là 0.3)
            scaleX: 0.305, // Phình ra một chút
            y: 2, // Dịch xuống một chút để chân không bị lơ lửng khi co lại
            duration: 1000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
    }

    play(key: string) {
        // Tự động thêm hậu tố giới tính nếu chưa có
        const finalKey = key.includes('_') ? key : `${key}_${this.gender}`;

        if (!this.scene.anims.exists(finalKey)) {
            console.warn(`Animation ${finalKey} missing for player ${this.playerId}`);
            return;
        }

        this.bodySprite.play(finalKey, true);
    }

    setFlipX(value: boolean) {
        this.bodySprite.setFlipX(value);
        this.armorSprite.setFlipX(value);
    }
}
