// Heli Crossing — p5.js version of VehicleProject (originally written in Processing).
// The code follows the original line by line wherever it can.

// global variables
let isGameOver = false;
let hasGameStarted = false;
let didWin = false;

// gameplay state
let score = 0;
let lives = 3;
let winScore = 30;          // reach this score to win (change for difficulty)
let hitCooldown = 0;        // frames of invincibility after a hit
let cheatInvincible = false; // press 'I' to toggle

let helicopter_img;
let game_over_screen;
let game_win_screen;
let game_start_screen;
let game_play_screen;
let porsche_img;
let ambulance_img;
let corvette_img;
let game_font;
let winning_sound;
let losing_sound;
let corvette_corvette;

let lmq;
let heli;
let amb;
let crv;

// Small stand-in for Processing's SoundFile so the game code below reads the same.
class SoundFile {
  constructor(path) {
    this.audio = new Audio(path);
    this.audio.preload = "auto";
    this.volume = 1;
  }
  play() {
    const copy = this.audio.cloneNode();
    copy.volume = this.volume;
    copy.play().catch(() => {});
  }
  amp(v) {
    this.volume = v;
  }
}

function preload() {
  game_start_screen = loadImage("data/startScreen.png");
  game_over_screen = loadImage("data/gameOver.png");
  game_win_screen = loadImage("data/gameWin.png");
  game_play_screen = loadImage("data/gamePlayScreen.png");
  helicopter_img = loadImage("data/helicopter.png");
  porsche_img = loadImage("data/porsche_car.png");
  ambulance_img = loadImage("data/fast_ambulance.png");
  corvette_img = loadImage("data/corvette_img.png");
  game_font = loadFont("data/ARCADECLASSIC.TTF");
}

function setup() {
  pixelDensity(1);
  createCanvas(800, 800).parent("game");

  corvette_corvette = new SoundFile("data/corvette_corvette.mp3");
  winning_sound = new SoundFile("data/winSound.mp3");
  losing_sound = new SoundFile("data/loseSound.mp3");

  // Create the vehicles
  lmq = new Car(50, 330);
  heli = new Helicopter(400, 300);
  amb = new Ambulance(100, 500);
  crv = new Corvette(600, 400);
}

function draw() {
  if (!hasGameStarted) {
    gameStartScreen();
  } else if (isGameOver) {
    if (didWin) {
      drawGameWinScreen();
    } else {
      drawGameOverScreen();
    }
  } else {
    gamePlayScreen();
    drawHUD();
    updateScore();
    if (hitCooldown > 0) hitCooldown--;
  }
}

function gameStartScreen() {
  background(game_start_screen);
  textFont(game_font);

  textAlign(CENTER);

  textSize(100);
  fill(0);
  text("Heli", 403, 246);
  fill(255, 0, 0);
  text("Heli", 400, 240);

  fill(0);
  text("Crossing", 403, 326);
  fill(0, 0, 255);
  text("Crossing", 400, 320);

  image(helicopter_img, 160, 270, 400, 400);

  textSize(64);
  fill(0);
  text("click  to  start", 403, 703);
  fill(255);
  text("click  to  start", 400, 700);

  textAlign(LEFT);
}

function gamePlayScreen() {
  background(game_play_screen);

  lmq.drawIt(255, 0, 0);
  lmq.move();
  lmq.bounds();

  // Each vehicle: check whether it hit the player's car
  heli.drawIt(255, 0, 0);
  heli.move(9);
  heli.bounds();
  checkHit(heli.collision(lmq));

  amb.drawIt(255, 0, 0);
  amb.move(5);
  amb.bounds();
  checkHit(amb.collision(lmq));

  crv.drawIt(255, 0, 0);
  crv.move(7);
  crv.bounds();
  checkHit(crv.collision(lmq));
}

// handle a single collision result
function checkHit(collided) {
  // ignore hits while invincible (either from cheat or i-frames after a previous hit)
  if (collided && hitCooldown <= 0 && !cheatInvincible) {
    lives--;
    hitCooldown = 60; // ~1 second of invincibility after getting hit
    if (lives <= 0) {
      gameOver(false);
    }
  }
}

// increase score over time, win when target reached
function updateScore() {
  if (frameCount % 30 === 0) { // +1 every 30 frames (~2 per second)
    score++;
    if (score >= winScore) {
      gameOver(true);
    }
  }
}

// heads-up display for score, lives, and cheat status
function drawHUD() {
  textFont(game_font);
  textSize(36);

  // Score (top-left) with shadow
  textAlign(LEFT);
  fill(0);
  text("Score " + score, 18, 42);
  fill(255);
  text("Score " + score, 15, 40);

  // Lives (top-right) with shadow
  textAlign(RIGHT);
  fill(0);
  text("Lives " + lives, 788, 42);
  fill(255);
  text("Lives " + lives, 785, 40);

  // Show INVINCIBLE banner when cheat is on
  if (cheatInvincible) {
    textAlign(CENTER);
    fill(0);
    text("INVINCIBLE", 403, 42);
    fill(255, 255, 0);
    text("INVINCIBLE", 400, 40);
  }

  textAlign(LEFT);
}

function drawGameOverScreen() {
  background(game_over_screen);
  textFont(game_font);

  textAlign(CENTER);

  textSize(140);
  fill(0);
  text("YOU", 373, 326);
  text("LOST!", 373, 466);
  fill(255, 0, 0);
  text("YOU", 370, 320);
  text("LOST!", 370, 460);

  // Show final score
  textSize(40);
  fill(0);
  text("Score " + score, 403, 553);
  fill(255);
  text("Score " + score, 400, 550);

  textSize(48);
  fill(0);
  text("click  to  restart", 403, 703);
  fill(255);
  text("click  to  restart", 400, 700);

  textAlign(LEFT);
}

function drawGameWinScreen() {
  background(game_win_screen);
  textFont(game_font);

  textAlign(CENTER);

  textSize(140);
  fill(0);
  text("YOU", 373, 326);
  text("WON!", 403, 466);
  fill(255, 255, 0);
  text("YOU", 370, 320);
  fill(244, 89, 157);
  text("WON!", 400, 460);

  // Show final score
  textSize(40);
  fill(0);
  text("Score " + score, 403, 553);
  fill(255);
  text("Score " + score, 400, 550);

  textSize(48);
  fill(0);
  text("click  to  restart", 403, 703);
  fill(255);
  text("click  to  restart", 400, 700);

  textAlign(LEFT);
}

function mouseClicked() {
  if (isGameOver || didWin) {
    restartGame();
  } else {
    hasGameStarted = true;
  }
}

// secret cheat key
function keyPressed() {
  if (key === "i" || key === "I") {
    cheatInvincible = !cheatInvincible; // toggle
  }
  // Stop the arrow keys from scrolling the web page
  if ([UP_ARROW, DOWN_ARROW, LEFT_ARROW, RIGHT_ARROW].includes(keyCode)) {
    return false;
  }
}

function gameOver(winStatus) {
  isGameOver = true;
  if (winStatus === true) {
    didWin = true;
    winning_sound.play();
  } else {
    didWin = false;
    losing_sound.amp(0.5);
    losing_sound.play();
  }
}

function restartGame() {
  if (didWin || isGameOver) {
    hasGameStarted = false;
    isGameOver = false;
    didWin = false;

    // Reset gameplay state
    score = 0;
    lives = 3;
    hitCooldown = 0;
    cheatInvincible = false;

    lmq = new Car(50, 330);
    heli = new Helicopter(400, 300);
    amb = new Ambulance(100, 500);
    crv = new Corvette(600, 400);
  }
}

// ---------------- Vehicles ----------------

class BoundingBox {
  constructor(x, y, boxWidth, boxHeight) {
    this.x = x;
    this.y = y;
    this.boxWidth = boxWidth;
    this.boxHeight = boxHeight;
  }

  getX() { return this.x; }
  getY() { return this.y; }
  getWidth() { return this.boxWidth; }
  getHeight() { return this.boxHeight; }

  collision(other) {
    if (
      ((this.x >= other.x && this.x <= other.x + other.boxWidth) ||
        (this.x + this.boxWidth >= other.x && this.x + this.boxWidth <= other.x + other.boxWidth)) &&
      ((this.y >= other.y && this.y <= other.y + other.boxHeight) ||
        (this.y + this.boxHeight >= other.y && this.y + this.boxHeight <= other.y + other.boxHeight))
    ) {
      console.log("crash");
      return true;
    }
    return false;
  }
}

class Vehicle {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.speedX = 0;
  }

  getX() { return this.x; }
  getY() { return this.y; }

  collision(other) {
    const box = other.makeBoundingBox();
    return box.collision(this.makeBoundingBox());
  }

  move() {
    this.x = this.x + this.speedX;
  }

  bounds() {
    if (this.x > width) {
      this.x = 0;
    } else if (this.x < 0) {
      this.x = width;
    }

    if (this.y > height) {
      this.y = 0;
    } else if (this.y < 0) {
      this.y = height;
    }
  }
}

// The player's car (a Porsche), driven with the arrow keys
class Car extends Vehicle {
  drawIt(r, g, b) {
    image(porsche_img, this.x, this.y, 130, 100);
  }

  move(speedX) {
    if (speedX !== undefined) {
      this.x = this.x + speedX;
      return;
    }
    if (keyIsPressed) {
      if (keyCode === RIGHT_ARROW) {
        this.x += 5;
      } else if (keyCode === LEFT_ARROW) {
        this.x -= 5;
      } else if (keyCode === DOWN_ARROW) {
        this.y += 5;
      } else if (keyCode === UP_ARROW) {
        this.y -= 5;
      }
    }
  }

  makeBoundingBox() {
    return new BoundingBox(this.x + 10, this.y + 25, 106, 40);
  }
}

class Corvette extends Vehicle {
  drawIt(r, g, b) {
    image(corvette_img, this.x, this.y, 140, 120);
  }

  makeBoundingBox() {
    return new BoundingBox(this.x + 11, this.y + 50, 116, 35);
  }

  move(speedX) {
    this.x = this.x - speedX;
    if (this.x < 0) {
      this.y = Math.floor(random(width));
      corvette_corvette.play();
    }
  }
}

class Ambulance extends Vehicle {
  drawIt(r, g, b) {
    image(ambulance_img, this.x, this.y, 130, 100);
  }

  makeBoundingBox() {
    return new BoundingBox(this.x + 10, this.y + 25, 106, 40);
  }

  move(speedX) {
    this.x = this.x + speedX;
    if (this.x > width) {
      this.y = Math.floor(random(height));
    }
  }
}

class Helicopter extends Vehicle {
  drawIt(r, g, b) {
    image(helicopter_img, this.x, this.y, 250, 250);
  }

  makeBoundingBox() {
    return new BoundingBox(this.x + 60, this.y + 80, 140, 92);
  }

  move(speedY) {
    this.y = this.y + speedY;
    if (this.y > height) {
      this.x = Math.floor(random(width));
    }
  }
}
