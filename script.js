const WIDTH = 400;
const HEIGHT = 600;
const GROUND_HEIGHT = 80;

const FPS = 60;
const FRAME_TIME = 1000 / FPS;

const GRAVITY = 0.4;
const JUMP_VELOCITY = -8.5;

const PIPE_WIDTH = 70;
const PIPE_GAP = 170;
const PIPE_SPEED = 3;
const PIPE_SPAWN_MS = 1400;

const STATE_START = "start";
const STATE_PLAYING = "playing";
const STATE_GAME_OVER = "game_over";

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

class Bird {
  constructor(x, y, radius = 16) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.vy = 0;
  }

  jump() {
    this.vy = JUMP_VELOCITY;
  }

  update() {
    this.vy += GRAVITY;
    this.y += this.vy;
  }

  draw(context) {
    const cx = Math.round(this.x);
    const cy = Math.round(this.y);

    context.fillStyle = "#ffd700";
    context.beginPath();
    context.arc(cx, cy, this.radius, 0, Math.PI * 2);
    context.fill();

    const eyeX = cx + Math.floor(this.radius / 3);
    const eyeY = cy - Math.floor(this.radius / 3);

    context.fillStyle = "#ffffff";
    context.beginPath();
    context.arc(eyeX, eyeY, 4, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = "#000000";
    context.beginPath();
    context.arc(eyeX + 1, eyeY, 2, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = "#ff8c00";
    context.beginPath();
    context.moveTo(cx + this.radius, cy - 2);
    context.lineTo(cx + this.radius + 12, cy + 2);
    context.lineTo(cx + this.radius, cy + 6);
    context.closePath();
    context.fill();
  }

  rect() {
    return {
      x: this.x - this.radius,
      y: this.y - this.radius,
      w: this.radius * 2,
      h: this.radius * 2,
    };
  }
}

class Pipe {
  constructor(x) {
    this.x = x;
    this.width = PIPE_WIDTH;
    this.gap = PIPE_GAP;
    this.passed = false;

    const minCenter = 120;
    const maxCenter = HEIGHT - GROUND_HEIGHT - 120;
    this.gapCenter = Math.floor(Math.random() * (maxCenter - minCenter + 1)) + minCenter;
  }

  get topHeight() {
    return this.gapCenter - this.gap / 2;
  }

  get bottomY() {
    return this.gapCenter + this.gap / 2;
  }

  update() {
    this.x -= PIPE_SPEED;
  }

  draw(context) {
    context.fillStyle = "#228b22";
    context.fillRect(this.x, 0, this.width, this.topHeight);
    context.fillRect(this.x, this.bottomY, this.width, HEIGHT - GROUND_HEIGHT - this.bottomY);
  }

  isOffscreen() {
    return this.x + this.width < 0;
  }

  collidesWith(birdRect) {
    const topRect = { x: this.x, y: 0, w: this.width, h: this.topHeight };
    const bottomRect = {
      x: this.x,
      y: this.bottomY,
      w: this.width,
      h: HEIGHT - GROUND_HEIGHT - this.bottomY,
    };
    return rectsOverlap(birdRect, topRect) || rectsOverlap(birdRect, bottomRect);
  }
}

function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

class Game {
  constructor() {
    this.state = STATE_START;
    this.reset();
  }

  reset() {
    this.bird = new Bird(110, HEIGHT / 2);
    this.pipes = [];
    this.score = 0;
    this.spawnTimer = 0;
  }

  flap() {
    if (this.state === STATE_START) {
      this.state = STATE_PLAYING;
      this.bird.jump();
      return;
    }

    if (this.state === STATE_PLAYING) {
      this.bird.jump();
      return;
    }

    this.reset();
    this.state = STATE_PLAYING;
    this.bird.jump();
  }

  update(dtMs) {
    if (this.state !== STATE_PLAYING) {
      return;
    }

    this.bird.update();
    this.spawnTimer += dtMs;

    if (this.spawnTimer >= PIPE_SPAWN_MS) {
      this.spawnTimer = 0;
      this.pipes.push(new Pipe(WIDTH));
    }

    const birdRect = this.bird.rect();
    for (const pipe of this.pipes) {
      pipe.update();

      // Score exactly once when the bird completely passes a pipe.
      if (!pipe.passed && pipe.x + pipe.width < this.bird.x) {
        pipe.passed = true;
        this.score += 1;
      }

      if (pipe.collidesWith(birdRect)) {
        this.state = STATE_GAME_OVER;
      }
    }

    this.pipes = this.pipes.filter((pipe) => !pipe.isOffscreen());

    const groundTop = HEIGHT - GROUND_HEIGHT;
    if (this.bird.y + this.bird.radius >= groundTop || this.bird.y - this.bird.radius <= 0) {
      this.state = STATE_GAME_OVER;
    }
  }

  draw(context) {
    context.fillStyle = "#87ceeb";
    context.fillRect(0, 0, WIDTH, HEIGHT);

    for (const pipe of this.pipes) {
      pipe.draw(context);
    }

    this.bird.draw(context);

    context.fillStyle = "#deb887";
    context.fillRect(0, HEIGHT - GROUND_HEIGHT, WIDTH, GROUND_HEIGHT);

    context.fillStyle = "#1e1e1e";
    context.font = "28px Arial";
    context.fillText(`Score: ${this.score}`, 12, 32);

    if (this.state === STATE_START) {
      this.drawCentered("Flappy Bird", HEIGHT / 2 - 70, "48px Arial");
      this.drawCentered("Press SPACE to start", HEIGHT / 2 - 20, "28px Arial");
      this.drawCentered("or click/tap the screen", HEIGHT / 2 + 15, "24px Arial");
    } else if (this.state === STATE_GAME_OVER) {
      this.drawCentered("Game Over", HEIGHT / 2 - 80, "48px Arial");
      this.drawCentered(`Final Score: ${this.score}`, HEIGHT / 2 - 35, "28px Arial");
      this.drawCentered("Press SPACE to restart", HEIGHT / 2 + 10, "28px Arial");
    }
  }

  drawCentered(text, y, font) {
    ctx.font = font;
    const textWidth = ctx.measureText(text).width;
    ctx.fillText(text, (WIDTH - textWidth) / 2, y);
  }
}

const game = new Game();

function handleFlapInput(event) {
  event.preventDefault();
  game.flap();
}

window.addEventListener("keydown", (event) => {
  if (event.code === "Space") {
    handleFlapInput(event);
  }
});

canvas.addEventListener("pointerdown", handleFlapInput);

let accumulator = 0;
let lastFrameTime = performance.now();

function frame(now) {
  const delta = now - lastFrameTime;
  lastFrameTime = now;
  accumulator += delta;

  // Fixed-timestep updates keep physics stable regardless of render timing.
  while (accumulator >= FRAME_TIME) {
    game.update(FRAME_TIME);
    accumulator -= FRAME_TIME;
  }

  game.draw(ctx);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
