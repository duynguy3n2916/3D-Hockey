const defaultConfig = {
  game_title: "Trò chơi kết thúc!",
  player_label: "Bạn",
  computer_label: "Máy"
};

let scene, camera, renderer;
let rink, puck, playerPaddle, computerPaddle;
let playerScore = 0, computerScore = 0;
let puckVelocity = { x: 0.08, z: 0.08 };
let mouseX = 0;
let gameActive = false; // Bắt đầu với false, chờ nhấn Enter
let gameStarted = false; // Trạng thái game đã bắt đầu chưa
const WINNING_SCORE = 5;
let currentDifficulty = 'easy';
const difficulties = ['easy', 'medium', 'hard'];
const difficultyNames = { 'easy': 'Dễ', 'medium': 'Trung bình', 'hard': 'Khó' };
let currentDifficultyIndex = 0; // Index trong mảng difficulties
let aiErrorOffset = 0; 
let aiErrorTimer = 0;

function init() {
  const container = document.getElementById('canvas-container');
  
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x87ceeb);
  
  camera = new THREE.PerspectiveCamera(75, container.clientWidth / container.clientHeight, 0.1, 1000);
  camera.position.set(0, 8, 8);
  camera.lookAt(0, 0, 0);
  
  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.shadowMap.enabled = true;
  container.appendChild(renderer.domElement);
  
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
  scene.add(ambientLight);
  
  const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
  directionalLight.position.set(5, 10, 5);
  directionalLight.castShadow = true;
  scene.add(directionalLight);
  
  const rinkGeometry = new THREE.BoxGeometry(10, 0.2, 14);
  const rinkMaterial = new THREE.MeshPhongMaterial({ color: 0xffffff });
  rink = new THREE.Mesh(rinkGeometry, rinkMaterial);
  rink.receiveShadow = true;
  scene.add(rink);
  
  const centerLineGeometry = new THREE.BoxGeometry(10, 0.21, 0.1);
  const centerLineMaterial = new THREE.MeshBasicMaterial({ color: 0xff0000 });
  const centerLine = new THREE.Mesh(centerLineGeometry, centerLineMaterial);
  centerLine.position.y = 0.11;
  scene.add(centerLine);
  
  const wallMaterial = new THREE.MeshPhongMaterial({ color: 0x8b4513, transparent: true, opacity: 0.7 });
  
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1, 14), wallMaterial);
  leftWall.position.set(-5, 0.5, 0);
  scene.add(leftWall);
  
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1, 14), wallMaterial);
  rightWall.position.set(5, 0.5, 0);
  scene.add(rightWall);
  
  const puckGeometry = new THREE.CylinderGeometry(0.3, 0.3, 0.2, 32);
  const puckMaterial = new THREE.MeshPhongMaterial({ color: 0x000000 });
  puck = new THREE.Mesh(puckGeometry, puckMaterial);
  puck.position.y = 0.3;
  puck.castShadow = true;
  scene.add(puck);
  
  const paddleGeometry = new THREE.CylinderGeometry(0.5, 0.5, 0.3, 32);
  const playerMaterial = new THREE.MeshPhongMaterial({ color: 0x0000ff });
  playerPaddle = new THREE.Mesh(paddleGeometry, playerMaterial);
  playerPaddle.position.set(0, 0.35, 6);
  playerPaddle.castShadow = true;
  scene.add(playerPaddle);
  
  const computerMaterial = new THREE.MeshPhongMaterial({ color: 0xff0000 });
  computerPaddle = new THREE.Mesh(paddleGeometry, computerMaterial);
  computerPaddle.position.set(0, 0.35, -6);
  computerPaddle.castShadow = true;
  scene.add(computerPaddle);
  
  window.addEventListener('mousemove', onMouseMove);
  window.addEventListener('resize', onWindowResize);
  window.addEventListener('keydown', onKeyDown);
  
  // Hiển thị màn hình bắt đầu
  document.getElementById('start-screen').style.display = 'block';
  updateDifficultyDisplay();
  
  // Ẩn score board và instructions khi chưa bắt đầu
  document.getElementById('score-board').style.display = 'none';
  document.getElementById('instructions').style.display = 'none';
  document.getElementById('difficulty-selector').style.display = 'none';
  
  animate();
}

let mouseZ = 6; // Vị trí Z của gậy người chơi
let lastMouseX = 0, lastMouseY = 0;
let mouseVelocityX = 0, mouseVelocityY = 0;
let lastMouseTime = Date.now();

function onKeyDown(event) {
  // Xử lý phím Enter để bắt đầu/chơi lại
  if (event.key === 'Enter') {
    if (!gameStarted) {
      // Bắt đầu game mới
      startGame();
    } else if (!gameActive) {
      // Khi game kết thúc, quay về màn hình bắt đầu để chọn độ khó mới
      resetToStartScreen();
    }
    return;
  }
  
  // Xử lý phím mũi tên để chọn độ khó (chỉ khi chưa bắt đầu game)
  if (!gameStarted && !gameActive) {
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      currentDifficultyIndex = (currentDifficultyIndex - 1 + difficulties.length) % difficulties.length;
      currentDifficulty = difficulties[currentDifficultyIndex];
      updateDifficultyDisplay();
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      currentDifficultyIndex = (currentDifficultyIndex + 1) % difficulties.length;
      currentDifficulty = difficulties[currentDifficultyIndex];
      updateDifficultyDisplay();
    }
  }
}

function updateDifficultyDisplay() {
  const difficultyText = document.getElementById('start-difficulty-text');
  if (difficultyText) {
    difficultyText.textContent = difficultyNames[currentDifficulty];
  }
  
  // Cập nhật nút độ khó trong selector (nếu có)
  document.querySelectorAll('.difficulty-btn').forEach(btn => {
    if (btn.dataset.difficulty === currentDifficulty) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });
}

function startGame() {
  gameStarted = true;
  gameActive = true;
  
  // Ẩn màn hình bắt đầu
  document.getElementById('start-screen').style.display = 'none';
  
  // Hiển thị score board và instructions
  document.getElementById('score-board').style.display = 'flex';
  document.getElementById('instructions').style.display = 'block';
  
  // Bắt đầu game
  resetPuck();
}

function onMouseMove(event) {
  const container = document.getElementById('canvas-container');
  const rect = container.getBoundingClientRect();
  
  // Tính toán vị trí X (trái phải) - chính xác theo con trỏ chuột
  mouseX = ((event.clientX - rect.left) / container.clientWidth * 2 - 1) * 4.5;
  
  // Tính toán vị trí Z (trước sau) - chỉ trong nửa sân của người chơi
  const normalizedY = (event.clientY - rect.top) / container.clientHeight;
  mouseZ = normalizedY * 7; // Từ 0 (trên cùng) đến 7 (dưới cùng)
  
  // Giới hạn trong nửa sân người chơi
  mouseZ = Math.max(0, Math.min(7, mouseZ));
}

function onWindowResize() {
  const container = document.getElementById('canvas-container');
  camera.aspect = container.clientWidth / container.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(container.clientWidth, container.clientHeight);
}

function updateGame() {
  if (!gameActive) return;
  
  // Cập nhật vị trí gậy người chơi (có thể di chuyển khắp nửa sân)
  playerPaddle.position.x = Math.max(-4.5, Math.min(4.5, mouseX));
  playerPaddle.position.z = mouseZ;
  
  // Cập nhật sai số AI theo thời gian
  aiErrorTimer++;
  if (aiErrorTimer % 60 === 0) { // Cập nhật sai số mỗi giây
    const difficultySettings = {
      easy: { errorRange: 2.5, speed: 0.04, reactionDelay: 0.8 },
      medium: { errorRange: 1.5, speed: 0.06, reactionDelay: 0.6 },
      hard: { errorRange: 0.8, speed: 0.08, reactionDelay: 0.3 }
    };
    const settings = difficultySettings[currentDifficulty];
    aiErrorOffset = (Math.random() - 0.5) * settings.errorRange;
  }

  // Thuật toán AI với độ khó và sai số
  if (puck.position.z < 0) { // Chỉ di chuyển khi puck đang về phía máy
    const difficultySettings = {
      easy: { errorRange: 2.5, speed: 0.04, reactionDelay: 0.8 },
      medium: { errorRange: 1.5, speed: 0.06, reactionDelay: 0.6 },
      hard: { errorRange: 0.8, speed: 0.08, reactionDelay: 0.3 }
    };
    const settings = difficultySettings[currentDifficulty];
    
    const predictedX = puck.position.x + (puckVelocity.x * Math.abs(puck.position.z + 6) / Math.abs(puckVelocity.z));
    const targetX = Math.max(-4, Math.min(4, predictedX + aiErrorOffset)); // Thêm sai số
    const diff = targetX - computerPaddle.position.x;
    const moveSpeed = Math.max(-settings.speed, Math.min(settings.speed, diff * settings.reactionDelay));
    computerPaddle.position.x += moveSpeed;
  } else {
    // Khi puck đi xa, trở về vị trí trung tâm với sai số nhỏ
    const centerDiff = (aiErrorOffset * 0.3) - computerPaddle.position.x;
    computerPaddle.position.x += centerDiff * 0.02;
  }
  computerPaddle.position.x = Math.max(-4.5, Math.min(4.5, computerPaddle.position.x));
  
  puck.position.x += puckVelocity.x;
  puck.position.z += puckVelocity.z;
  
  if (puck.position.x <= -4.7 || puck.position.x >= 4.7) {
    puckVelocity.x *= -1;
  }
  
  const distToPlayer = Math.sqrt(
    Math.pow(puck.position.x - playerPaddle.position.x, 2) +
    Math.pow(puck.position.z - playerPaddle.position.z, 2)
  );
  
  if (distToPlayer < 0.8 && puckVelocity.z > 0) {
    puckVelocity.z *= -1.05; // Giảm tăng tốc
    puckVelocity.x += (puck.position.x - playerPaddle.position.x) * 0.08;
    // Giới hạn tốc độ tối đa
    const maxSpeed = 0.12;
    puckVelocity.x = Math.max(-maxSpeed, Math.min(maxSpeed, puckVelocity.x));
    puckVelocity.z = Math.max(-maxSpeed, Math.min(maxSpeed, puckVelocity.z));
  }
  
  const distToComputer = Math.sqrt(
    Math.pow(puck.position.x - computerPaddle.position.x, 2) +
    Math.pow(puck.position.z - computerPaddle.position.z, 2)
  );
  
  if (distToComputer < 0.8 && puckVelocity.z < 0) {
    puckVelocity.z *= -1.05; // Giảm tăng tốc
    puckVelocity.x += (puck.position.x - computerPaddle.position.x) * 0.08;
    // Giới hạn tốc độ tối đa
    const maxSpeed = 0.12;
    puckVelocity.x = Math.max(-maxSpeed, Math.min(maxSpeed, puckVelocity.x));
    puckVelocity.z = Math.max(-maxSpeed, Math.min(maxSpeed, puckVelocity.z));
  }
  
  if (puck.position.z > 7) {
    computerScore++;
    updateScore();
    resetPuck();
  } else if (puck.position.z < -7) {
    playerScore++;
    updateScore();
    resetPuck();
  }
  
  if (playerScore >= WINNING_SCORE || computerScore >= WINNING_SCORE) {
    endGame();
  }
}

function resetPuck() {
  puck.position.set(0, 0.3, 0);
  puckVelocity = {
    x: 0,
    z: 0
  };
  
  
  setTimeout(() => {
    if (gameActive) {
      puckVelocity = {
        x: (Math.random() - 0.5) * 0.1,
        z: (Math.random() > 0.5 ? 0.08 : -0.08)
      };
    }
  }, 1000);
}

function updateScore() {
  document.getElementById('player-score').textContent = playerScore;
  document.getElementById('computer-score').textContent = computerScore;
}

function endGame() {
  gameActive = false;
  const gameOverDiv = document.getElementById('game-over');
  const winnerText = document.getElementById('winner-text');
  const finalScore = document.getElementById('final-score');
  
  if (playerScore > computerScore) {
    winnerText.textContent = '🎉 Bạn đã thắng!';
  } else {
    winnerText.textContent = '😔 Máy đã thắng!';
  }
  
  finalScore.textContent = `Tỷ số cuối: ${playerScore} - ${computerScore}`;
  gameOverDiv.style.display = 'block';
}

function resetToStartScreen() {
  // Reset điểm số
  playerScore = 0;
  computerScore = 0;
  updateScore();
  
  // Reset trạng thái game
  gameActive = false;
  gameStarted = false;
  
  // Ẩn màn hình game over
  document.getElementById('game-over').style.display = 'none';
  
  // Hiển thị màn hình bắt đầu
  document.getElementById('start-screen').style.display = 'block';
  
  // Ẩn score board và instructions
  document.getElementById('score-board').style.display = 'none';
  document.getElementById('instructions').style.display = 'none';
  
  // Reset puck về vị trí ban đầu
  puck.position.set(0, 0.3, 0);
  puckVelocity = { x: 0, z: 0 };
}

function restartGame() {
  playerScore = 0;
  computerScore = 0;
  gameActive = true;
  gameStarted = true;
  updateScore();
  resetPuck();
  document.getElementById('game-over').style.display = 'none';
}

function animate() {
  requestAnimationFrame(animate);
  updateGame();
  renderer.render(scene, camera);
}

// Initialize game when page loads
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

