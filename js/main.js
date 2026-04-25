const config = {
    type: Phaser.AUTO,
    width: 700,   // match your background
    height: 394,  // match your background
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 800 }, // stronger gravity for better feel
            debug: false
        }
    },
    scene: {
        preload: preload,
        create: create,
        update: update
    }
};

const game = new Phaser.Game(config);

let player;
let cat;
let platforms;
let cursors;
let winText;
let hasWon = false;

function preload() {
    this.load.image('background', 'assets/background.png');
    this.load.image('ground', 'assets/ground.png');
    this.load.image('cat', 'assets/cat.png');
    this.load.image('clouds', 'assets/clouds.png');
    this.load.spritesheet('player', 'assets/catcher_spritesheet.png', {
    frameWidth: 75,
    frameHeight: 75
});
}

function create() {
    // Background (perfect fit)
    this.add.image(350, 197, 'background');

    // Clouds (start slightly off-screen left)
    const clouds = this.add.image(-100, 100, 'clouds');

    // Move across screen and loop
    this.tweens.add({
        targets: clouds,
        x: 800,               // move across screen (beyond 700 width)
        duration: 50000,      // speed (higher = slower)
        ease: 'Linear',
        repeat: -1,           // infinite loop
        onRepeat: () => {
            clouds.x = 0;  // reset to start
        }
    });

    // Platforms
    platforms = this.physics.add.staticGroup();

    const ground = platforms.create(350, 380, 'ground');

    ground.displayWidth = 1000;   // exact width
    ground.displayHeight = 170;   // exact height

    ground.refreshBody();
    // Optional platform


    const platform1 = platforms.create(560, 250, 'ground');

    platform1.displayWidth = 80;   // exact width
    platform1.displayHeight = 90;   // exact height

    platform1.refreshBody();

    const platform2 = platforms.create(650, 210, 'ground');

    platform2.displayWidth = 105;   // exact width
    platform2.displayHeight = 175;   // exact height

    platform2.refreshBody();

    const platform3 = platforms.create(65, 275, 'ground');

    platform3.displayWidth = 40;   // exact width
    platform3.displayHeight = 40;   // exact height

    platform3.refreshBody();

    ground.setVisible(false);
    platform1.setVisible(false);
    platform2.setVisible(false);
    platform3.setVisible(false);

    this.anims.create({
    key: 'idle',
    frames: [{ key: 'player', frame: 0 }],
    frameRate: 1,
    repeat: -1
    });

    this.anims.create({
        key: 'run',
        frames: this.anims.generateFrameNumbers('player', { start: 25, end: 32 }),
        frameRate: 6,
        repeat: -1
    });

        this.anims.create({
        key: 'jump',
        frames: this.anims.generateFrameNumbers('player', { start: 41, end: 44 }),
        frameRate: 6,
        repeat: 0
    });

            this.anims.create({
        key: 'fall',
        frames: this.anims.generateFrameNumbers('player', { start: 45, end: 46 }),
        frameRate: 6,
        repeat: 0
    });

    // Player
    player = this.physics.add.sprite(100, 600, 'player');
    player.setCollideWorldBounds(true);
    player.setBounce(0.1);

    // Cat (NO gravity, purely animated)
    cat = this.physics.add.sprite(650, 75, 'cat');
    cat.body.allowGravity = false; // IMPORTANT

    // Floating animation (up-down loop)
    this.tweens.add({
        targets: cat,
        y: cat.y - 30,
        duration: 800,
        ease: 'Sine.easeInOut',
        yoyo: true,
        repeat: -1
    });

    // Input
    cursors = this.input.keyboard.addKeys({
    up: Phaser.Input.Keyboard.KeyCodes.W,
    left: Phaser.Input.Keyboard.KeyCodes.A,
    down: Phaser.Input.Keyboard.KeyCodes.S,
    right: Phaser.Input.Keyboard.KeyCodes.D,
    jump: Phaser.Input.Keyboard.KeyCodes.SPACE
});

    // Collisions
    this.physics.add.collider(player, platforms);

    // Catch detection
    this.physics.add.overlap(player, cat, catchCat, null, this);

    // Win text
    winText = this.add.text(180, 160, 'YOU CAUGHT THE CAT!', {
        fontSize: '24px',
        fill: '#ffffff'
    });
    winText.setVisible(false);
}

function update() {
    if (hasWon) return;

    player.setVelocityX(0);

    // LEFT
    if (cursors.left.isDown) {
        player.setVelocityX(-150);
        player.flipX = true;
        player.anims.play('run', true);
    }

    // RIGHT
    else if (cursors.right.isDown) {
        player.setVelocityX(150);
        player.flipX = false;
        player.anims.play('run', true);
    }

    // IDLE
    else {
        player.anims.play('idle', true);
    }

    // JUMP trigger
    if (
        (Phaser.Input.Keyboard.JustDown(cursors.up) || Phaser.Input.Keyboard.JustDown(cursors.jump)) &&
        player.body.blocked.down
    ) {
        player.setVelocityY(-450);
    }

    if (player.body.velocity.y > 0) {
        player.anims.play('fall', true);
    } 
    else if (player.body.velocity.y <0 && !player.body.blocked.down) {
        player.anims.play('jump', true);
    } 
}

// Catch logic
function catchCat(player, cat) {
    hasWon = true;

    cat.disableBody(true, true);

    console.log("You caught the cat!");

    winText.setVisible(true);
}