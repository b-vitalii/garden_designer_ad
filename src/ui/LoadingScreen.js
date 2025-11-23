import * as PIXI from 'pixi.js';

export class LoadingScreen {
    constructor(app, textures) {
        this.app = app;
        this.textures = textures;

        this.container = new PIXI.Container();
        this.app.stage.addChild(this.container);

        this.particles = [];
        this.particleTargets = [];

        this.createOverlay();
        this.createLoadingContainer();
        this.centerLoadingContainer();

        this.createParticles();
        this.animateParticlesToText('SETT.AI', 50, window.innerWidth / 2 + 50, window.innerHeight / 2);
    }

    createOverlay() {
        this.overlay = new PIXI.Graphics();
        this.overlay.beginFill(0x000000, 1);
        this.overlay.drawRect(0, 0, window.innerWidth, window.innerHeight);
        this.overlay.endFill();
        this.container.addChild(this.overlay);
    }

    createLoadingContainer() {
        const { barBack, progressFull } = this.textures;
        this.loadingContainer = new PIXI.Container();
        this.container.addChild(this.loadingContainer);
        this.addGameTitle();
        this.addLoadingText();
        this.addProgressBar(barBack, progressFull);
    }

    addGameTitle() {
        this.gameNameText = new PIXI.Text('Garden Makeover', new PIXI.TextStyle({
            fontFamily: 'Arial',
            fontSize: 60,
            fill: 0xff0000,
            stroke: '#ffffff',
            strokeThickness: 4,
        }));
        this.gameNameText.position.set(30, -120);
        this.loadingContainer.addChild(this.gameNameText);
    }

    addLoadingText() {
        this.loadText = new PIXI.Text('Loading', new PIXI.TextStyle({
            fontFamily: 'Arial',
            fontSize: 22,
            fill: 0x5CE65C,
            stroke: '#000000',
            strokeThickness: 4,
        }));
        this.loadText.position.set(220, -20);
        this.loadingContainer.addChild(this.loadText);
    }

    addProgressBar(barBack, progressFull) {
        this.progressBg = new PIXI.Sprite(barBack);
        this.progressBg.position.set(50, 20);
        this.loadingContainer.addChild(this.progressBg);

        this.progressBar = new PIXI.Sprite(progressFull);
        this.progressBar.scale.set(0, 0.84);
        this.progressBar.position.set(63, 27);
        this.loadingContainer.addChild(this.progressBar);
    }

    centerLoadingContainer() {
        const centerX = window.innerWidth / 2 - this.progressBg.width / 2;
        const centerY = window.innerHeight / 2 - this.progressBg.height / 2;
        this.loadingContainer.position.set(centerX, centerY);
    }

    createParticles(count = 500) {
        const colors = [0xff0000, 0x00ff00, 0x0000ff, 0xffff00, 0xff00ff, 0x00ffff, 0xffffff];
        // const colors = [0xffa500];
        for (let i = 0; i < count; i++) {
            const p = new PIXI.Graphics();
            p.beginFill(colors[Math.floor(Math.random() * colors.length)]); // різнокольорові
            p.drawCircle(0, 0, 3);
            p.endFill();

            p.x = Math.random() * window.innerWidth;
            p.y = Math.random() * window.innerHeight;

            this.container.addChild(p);
            this.particles.push(p);
        }
    }

    animateParticlesToText(text, fontSize = 50, centerX = 400, centerY = 200) {
        const offsetY = 50;
        const tempText = new PIXI.Text(text, new PIXI.TextStyle({ fontSize, fontFamily: 'Arial', fill: 0xffffff }));
        tempText.x = centerX - tempText.width / 2;
        tempText.y = centerY - tempText.height / 2 + offsetY;

        const canvas = document.createElement('canvas');
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        const ctx = canvas.getContext('2d');
        ctx.font = `${fontSize}px Arial`;
        ctx.fillText(text, 0, fontSize);

        const positions = [];
        const step = 4;
        for (let y = 0; y < fontSize; y += step) {
            for (let x = 0; x < tempText.width; x += step) {
                const pixel = ctx.getImageData(x, y, 1, 1).data;
                if (pixel[3] > 0) positions.push({ x: x + tempText.x, y: y + tempText.y });
            }
        }

        this.particleTargets = positions;

        this.particles.forEach((p, i) => {
            const target = this.particleTargets[i % this.particleTargets.length];

            p.x = Math.random() * window.innerWidth;
            p.y = Math.random() * window.innerHeight;

            const mid1 = { x: Math.random() * window.innerWidth, y: Math.random() * window.innerHeight };
            const mid2 = { x: Math.random() * window.innerWidth, y: Math.random() * window.innerHeight };
            const mid3 = { x: target.x + (Math.random() - 0.5) * 50, y: target.y + (Math.random() - 0.5) * 50 };

            gsap.to(p, {
                duration: 0.05 + Math.random(), x: mid1.x, y: mid1.y, ease: "power1.inOut",
                onComplete: () => {
                    gsap.to(p, { duration: 0.05 + Math.random(), x: mid2.x, y: mid2.y, ease: "power1.inOut",
                        onComplete: () => {
                            gsap.to(p, { duration: 0.05 + Math.random(), x: mid3.x, y: mid3.y, ease: "power1.inOut",
                                onComplete: () => {
                                    // Фінально точно на текст
                                    gsap.to(p, { duration: 0.1, x: target.x, y: target.y, ease: "power1.inOut" });
                                }
                            });
                        }
                    });
                }
            });
        });
    }

    playAnimation(onComplete) {
        const baseScale = 0.93;
        const duration = 3;
        const durationForRemove = 3.5;

        gsap.to(this.progressBar.scale, {
            duration: duration,
            x: baseScale,
            ease: 'linear',
        });

        // this.particles.forEach((p, i) => {
        //     const target = this.particleTargets[i % this.particleTargets.length];
        //     gsap.to(p, {
        //         duration: duration,
        //         x: target.x,
        //         y: target.y,
        //         ease: 'power2.inOut',
        //     });
        // });

        gsap.delayedCall(durationForRemove, () => {
            gsap.to([this.container, this.overlay], {
                duration: 0.5,
                alpha: 0,
                onComplete: () => {
                    this.app.stage.removeChild(this.container);
                    if (onComplete) onComplete();
                },
            });
        });
    }

    resize(width, height) {
        this.overlay.clear();
        this.overlay.beginFill(0x000000, 1);
        this.overlay.drawRect(0, 0, width, height);
        this.overlay.endFill();

        const centerX = width / 2 - this.progressBg.width / 2;
        const centerY = height / 2 - this.progressBg.height / 2;
        this.loadingContainer.position.set(centerX, centerY);
    }
}
