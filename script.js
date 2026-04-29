let startTime = 0;
let timerInterval = null;

const SIZE = 20;
let maze = [];
let hero = { x: 0, y: 0 };
let end = { x: SIZE - 1, y: SIZE - 1 };

// Create grid
function createGrid() {
maze = [];
for (let y = 0; y < SIZE; y++) {
    let row = [];
    for (let x = 0; x < SIZE; x++) {
    row.push({
        visited: false,
        walls: { top: true, right: true, bottom: true, left: true }
    });
    }
    maze.push(row);
}
}

// Shuffle
function shuffle(arr) {
return arr.sort(() => Math.random() - 0.5);
}

// Generate maze
function generateMaze(x = 0, y = 0) {
maze[y][x].visited = true;

const directions = shuffle([
    { dx: 0, dy: -1, wall: "top", opposite: "bottom" },
    { dx: 1, dy: 0, wall: "right", opposite: "left" },
    { dx: 0, dy: 1, wall: "bottom", opposite: "top" },
    { dx: -1, dy: 0, wall: "left", opposite: "right" }
]);

for (const dir of directions) {
    const nx = x + dir.dx;
    const ny = y + dir.dy;

    if (nx >= 0 && ny >= 0 && nx < SIZE && ny < SIZE && !maze[ny][nx].visited) {
    maze[y][x].walls[dir.wall] = false;
    maze[ny][nx].walls[dir.opposite] = false;
    generateMaze(nx, ny);
    }
}
}

// Draw maze
function drawMaze() {
const mazeDiv = document.getElementById("maze");
mazeDiv.innerHTML = "";

for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
    const cell = document.createElement("div");
    cell.classList.add("cell");

    const w = maze[y][x].walls;

    if (w.top) cell.style.borderTop = "1px solid white";
    if (w.right) cell.style.borderRight = "1px solid white";
    if (w.bottom) cell.style.borderBottom = "1px solid white";
    if (w.left) cell.style.borderLeft = "1px solid white";

    cell.id = `cell-${x}-${y}`;
    mazeDiv.appendChild(cell);
    }
}
}

// Hero
function updateHero() {
document.querySelectorAll(".hero").forEach(el => el.classList.remove("hero"));
document.getElementById(`cell-${hero.x}-${hero.y}`).classList.add("hero");
}

// End
function drawEnd() {
document.getElementById(`cell-${end.x}-${end.y}`).classList.add("end");
}

// Movement
document.addEventListener("keydown", (e) => {
const cell = maze[hero.y][hero.x];

if (e.key === "ArrowUp" && !cell.walls.top) hero.y--;
if (e.key === "ArrowDown" && !cell.walls.bottom) hero.y++;
if (e.key === "ArrowLeft" && !cell.walls.left) hero.x--;
if (e.key === "ArrowRight" && !cell.walls.right) hero.x++;

updateHero();

if (hero.x === end.x && hero.y === end.y) {
    const finalTime = stopTimer();

    setTimeout(() => {
    const name = prompt(`🎉 You won in ${finalTime}s!\nEnter your name:`) || "Anonymous";
    saveScore(name, finalTime);
    }, 50);
}
});

// Start game
function startGame() {
hero = { x: 0, y: 0 };
end = { x: SIZE - 1, y: SIZE - 1 };

createGrid();
generateMaze();
drawMaze();
drawEnd();
updateHero();

clearInterval(timerInterval);
document.getElementById("timer").textContent = "Time: 0.00s";
startTimer();
}

// Timer
function startTimer() {
startTime = Date.now();

timerInterval = setInterval(() => {
    const seconds = ((Date.now() - startTime) / 1000).toFixed(1);
    document.getElementById("timer").textContent = "Time: " + seconds + "s";
}, 100);
}

function stopTimer() {
clearInterval(timerInterval);
return ((Date.now() - startTime) / 1000).toFixed(2);
}

// Leaderboard
function getLeaderboard() {
return JSON.parse(localStorage.getItem("mazeLeaderboard")) || [];
}

function saveScore(name, time) {
const board = getLeaderboard();

board.push({ name, time: parseFloat(time) });
board.sort((a, b) => a.time - b.time);

const top = board.slice(0, 10);
localStorage.setItem("mazeLeaderboard", JSON.stringify(top));

renderLeaderboard();
}

function renderLeaderboard() {
const board = getLeaderboard();
const list = document.getElementById("leaderboard");

list.innerHTML = "";

if (board.length === 0) {
    const li = document.createElement("li");
    li.textContent = "No scores yet";
    list.appendChild(li);
    return;
}

board.forEach(entry => {
    const li = document.createElement("li");
    li.textContent = `${entry.name} - ${entry.time}s`;
    list.appendChild(li);
});
}

// Init
window.onload = () => {
startGame();
renderLeaderboard();
};