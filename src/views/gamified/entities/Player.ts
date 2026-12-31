import * as Phaser from 'phaser';
import { BaseEntity } from './BaseEntity';
import charactersData from '@/src/data/characters.json';

export class Player extends BaseEntity {
    private isAttacking: boolean = false;
    private canDodgeCancel: boolean = false;
    private isDodging: boolean = false;
    private lastAttackTime: number = 0;
    private lastDodgeTime: number = 0;
    private boundMobileJump = () => {
        if (this.active && this.body?.touching.down) {
            this.setVelocityY(-500);
        }
    };
    private boundMobileMove = (e: Event) => {
        const { direction, active } = (e as CustomEvent).detail;
        this.mobileMoveDir = active ? (direction as 'left' | 'right') : 'none';
    };
    private boundMobileAttack = (e: Event) => {
        if (!this.active || !this.scene) return;
        const { type } = (e as CustomEvent).detail;
        const time = this.scene.time.now;
        if (type === 1 && time > this.lastAttackTime + 450) {
            this.performAttack(1, time);
        } else if (type === 2 && time > this.lastAttackTime + 700) {
            this.performAttack(2, time);
        }
    };
    private boundMobileDodge = () => {
        if (!this.active || !this.scene) return;
        const time = this.scene.time.now;
        if (time > this.lastDodgeTime + 800 && (!this.isAttacking || this.canDodgeCancel)) {
            this.performDodge(time);
        }
    };

    // Stats
    public health: number = 100;
    private walkSpeed: number = 250;
    private currentAnim: string = 'idle'; // Track current animation state
    private character: { id: string; facing?: 'left' | 'right'; assets?: { idle: string; walk: string; attack1: string; attack2: string; dodge: string }; animationScales?: { [key: string]: number | { start: number; end: number } }; timings?: { walkSpeed: number; attack1Duration: number; attack2Duration: number; attack1HitDelay: number; attack2HitDelay: number; dodgeDuration: number }; sounds?: { attack: string; death: string } } | undefined;

    private mobileMoveDir: 'left' | 'right' | 'none' = 'none';
    private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
    private keys?: { [key: string]: Phaser.Input.Keyboard.Key };

    constructor(scene: Phaser.Scene, x: number, y: number, characterId: string) {
        // Player Fixed Size: 60x120
        super(scene, x, y, 'player-idle', 60, 120);

        this.setDepth(100);
        this.loadCharacterData(characterId);
        this.setupMobileControls();
    }

    private setupMobileControls() {
        window.addEventListener('mobile-jump', this.boundMobileJump);
        window.addEventListener('mobile-move', this.boundMobileMove);
        window.addEventListener('mobile-attack', this.boundMobileAttack);
        window.addEventListener('mobile-dodge', this.boundMobileDodge);
    }

    public destroy(fromScene?: boolean) {
        window.removeEventListener('mobile-jump', this.boundMobileJump);
        window.removeEventListener('mobile-move', this.boundMobileMove);
        window.removeEventListener('mobile-attack', this.boundMobileAttack);
        window.removeEventListener('mobile-dodge', this.boundMobileDodge);
        super.destroy(fromScene);
    }

    private loadCharacterData(id: string) {
        this.character = charactersData.find(c => c.id === id) as typeof this.character;
        if (this.character) {
            // Initialize DOM with Idle asset
            if (this.character.assets?.idle) {
                this.createDOMElement(this.character.assets.idle, 0.8);
            }

            // Set stats
            if (this.character.timings?.walkSpeed) {
                this.walkSpeed = this.character.timings.walkSpeed;
            }
        }
    }

    public setupControls(cursors: Phaser.Types.Input.Keyboard.CursorKeys, keys: { [key: string]: Phaser.Input.Keyboard.Key }) {
        this.cursors = cursors;
        this.keys = keys;
    }

    public handleInput(time: number) {
        if (!this.cursors || !this.keys) return;

        // Allow dodge-cancel after attack hit window
        if (this.keys.dodge && Phaser.Input.Keyboard.JustDown(this.keys.dodge) && time > this.lastDodgeTime + 800) {
            if (!this.isAttacking || this.canDodgeCancel) {
                this.performDodge(time);
                return;
            }
        }

        if (this.isAttacking) return;

        // --- Movement ---
        const left = this.cursors.left?.isDown || this.keys.left?.isDown || this.mobileMoveDir === 'left';
        const right = this.cursors.right?.isDown || this.keys.right?.isDown || this.mobileMoveDir === 'right';
        const up = this.cursors.up?.isDown || this.keys.up?.isDown;

        if (left) {
            this.setVelocityX(-this.walkSpeed);
            this.setFlipX(this.character?.facing !== 'left');
            if (!this.isDodging) this.setAnimation('walk');
        } else if (right) {
            this.setVelocityX(this.walkSpeed);
            this.setFlipX(this.character?.facing === 'left');
            if (!this.isDodging) this.setAnimation('walk');
        } else {
            this.setVelocityX(0);
            if (!this.isDodging) this.setAnimation('idle');
        }

        // Jump (only if on floor)
        if (up && this.body?.touching.down) {
            this.setVelocityY(-500);
        }

        // --- Combat actions ---
        // Attack 1 (Space)
        if (this.cursors.space && Phaser.Input.Keyboard.JustDown(this.cursors.space) && time > this.lastAttackTime + 500) {
            this.performAttack(1, time);
        }

        // Attack 2 (K)
        if (this.keys.attack2 && Phaser.Input.Keyboard.JustDown(this.keys.attack2) && time > this.lastAttackTime + 800) {
            this.performAttack(2, time);
        }

        // Dodge (L)
        if (this.keys.dodge && Phaser.Input.Keyboard.JustDown(this.keys.dodge) && time > this.lastDodgeTime + 1000) {
            this.performDodge(time);
        }
    }

    private setAnimation(key: 'idle' | 'walk' | 'atk1' | 'atk2' | 'dodge') {
        if (!this.character?.assets || this.currentAnim === key) return;

        this.currentAnim = key;

        let asset = this.character.assets.idle;
        if (key === 'walk') asset = this.character.assets.walk;
        if (key === 'atk1') asset = this.character.assets.attack1;
        if (key === 'atk2') asset = this.character.assets.attack2;
        if (key === 'dodge') asset = this.character.assets.dodge;

        this.updateGif(asset);

        // Apply animation-specific scaling
        const scaleKey = key === 'atk1' ? 'attack1' : (key === 'atk2' ? 'attack2' : key);
        const animationScaleInfo = this.character.animationScales?.[scaleKey];
        const baseScale = 0.8; // Default player base scale

        if (typeof animationScaleInfo === 'number') {
            this.setBaseScale(baseScale * animationScaleInfo);
        } else if (animationScaleInfo && typeof animationScaleInfo === 'object') {
            const info = animationScaleInfo as { start: number; end: number };
            const start = info.start || 1.0;
            const end = info.end || 1.0;

            let duration = 500;
            if (key === 'atk1') duration = this.character.timings?.attack1Duration || 1000;
            else if (key === 'atk2') duration = this.character.timings?.attack2Duration || 1000;
            else if (key === 'dodge') duration = this.character.timings?.dodgeDuration || 600;

            this.tweenBaseScale(baseScale * start, baseScale * end, duration);
        } else {
            this.setBaseScale(baseScale);
        }
    }

    private performAttack(type: 1 | 2, time: number) {
        if (this.isAttacking || this.isDodging) return;
        this.isAttacking = true;
        this.canDodgeCancel = false;
        this.lastAttackTime = time;
        this.setVelocityX(0);

        const timings = this.character?.timings || {
            attack1Duration: 950,
            attack2Duration: 1250,
            walkSpeed: 250,
            attack1HitDelay: 350,
            attack2HitDelay: 550,
            dodgeDuration: 550
        };
        const duration = type === 1 ? timings.attack1Duration : timings.attack2Duration;
        const hitDelay = type === 1 ? timings.attack1HitDelay : timings.attack2HitDelay;

        this.setAnimation(type === 1 ? 'atk1' : 'atk2');

        // Audio
        const atkKey = `player-attack-${this.character?.id}`;
        if (this.character?.sounds?.attack && this.scene.cache.audio.exists(atkKey)) {
            this.scene.sound.play(atkKey);
        }

        if (type === 2) {
            this.scene.cameras.main.shake(100, 0.01);
        }

        this.scene.time.delayedCall(hitDelay, () => {
            if (!this.active || !this.isAttacking) return;
            this.canDodgeCancel = true;
            this.emit('attack-hit', type);
        });

        this.scene.time.delayedCall(duration, () => {
            if (!this.active) return;
            this.isAttacking = false;
            this.canDodgeCancel = false;
            if (!this.isDodging) this.setAnimation('idle');
        });
    }

    private performDodge(time: number) {
        this.isAttacking = false;
        this.canDodgeCancel = false;
        this.isDodging = true;
        this.lastDodgeTime = time;
        const duration = this.character?.timings?.dodgeDuration || 550;

        this.setAnimation('dodge');
        this.setAlpha(0.5);

        const dodgeDir = this.getFacingSign(this.character?.facing || 'right');
        this.setVelocityX(dodgeDir * 550);

        this.scene.time.delayedCall(duration, () => {
            if (!this.active) return;
            this.isDodging = false;
            this.setAlpha(1);
            this.setAnimation('idle');
        });
    }

    public takeDamage(amount: number) {
        if (this.isDodging || this.health <= 0) return;
        this.health = Math.max(0, this.health - amount);
        this.setTint(0xff0000);
        this.scene.time.delayedCall(200, () => {
            if (this.active) this.clearTint();
        });

        if (this.health <= 0 && this.scene.cache.audio.exists('player-death')) {
            this.scene.sound.play('player-death');
        }
    }
}
