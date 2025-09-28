// Get the canvas element and its 2D rendering context
const canvas = document.getElementById("mycanvas");
const ctx = canvas.getContext("2d");

// Set the canvas width and height
canvas.width = 1517.780;
canvas.height = window.innerHeight;

// Selecting DOM elements for score and game over display
const scoreElem = document.querySelector(".score");
const gameOverElem = document.querySelector(".gameOver");

// Background music and score sound effects
let audio = new Audio("chin_tapak_dam_dam.mp3");
let scoreAudio = new Audio("food.mp3");

ctx.font  = "50px Impact";

// Bird properties
let birdWidth = 60;  // Width of the bird
let birdHeight = 60; // Height of the bird
let birdX = canvas.width / 11; // Bird's initial x position
let birdY = canvas.height / 2; // Bird's initial y position
let birdImage = new Image();
birdImage.src = "bird.png"; // Bird image
let birdDirections = { x: birdX, y: birdY }; // Bird position object



// Game state variables
let gameOver = false;  // Flag to check if game is over
let gameFrame = 0;
let speed = 3;         // Speed of bird's movement
let score = 0;         // Current score
let velocity = { x: 0, y: 0 }; // Bird's velocity (initially 0)
let gravity = 0.05;    // Gravity force pulling bird down
let speedX = 3;        // Speed at which obstacles move

let numberOfObstacle = 7; // Number of obstacles
let obstacleDistance = 250; // Distance between obstacles
let obstacles = []; // Array to hold the obstacles

// Event listeners for bird control (Up Arrow Key)
document.addEventListener("keydown", (e) => {
    if (e.keyCode === 32) velocity.y += 2.5; // Move bird up when Up Arrow is pressed
});
document.addEventListener("keyup", (e) => {
    if (e.keyCode === 32) velocity.y = 0; // Stop bird movement when Up Arrow is released
});

// Images for the obstacles
let topImg = new Image();
topImg.src = "toppipe.png"; // Top obstacle image
let bottomImg = new Image();
bottomImg.src = "bottompipe.png"; // Bottom obstacle image

// Load both frames as images
const frame1 = new Image();
frame1.src = "frame-1.png"; // Path to your first frame image
const frame2 = new Image();
frame2.src = "frame-2.png"; // Path to your second frame image

// Variables for animation
let currentFrame = 1; // Start with frame 1
let animationSpeed = 20; // Speed of animation in milliseconds

// Function to draw the bird on the canvas with frame switching And Also Draw Bird
function drawBird() {
    // Toggle frames based on animationSpeed
    if (gameFrame % animationSpeed === 0) {
        currentFrame = currentFrame === 1 ? 2 : 1;
    }

    // Draw the current frame
    const frame = currentFrame === 1 ? frame1 : frame2;
    ctx.drawImage(frame, birdX, birdDirections.y, birdWidth, birdHeight);
}


const frame3 = new Image();
frame3.src = "frame-3.png";
// Display When Collision is Detected
const BirdDie = () => {
   ctx.drawImage(frame3, birdX , birdDirections.y , birdWidth , birdHeight); 
}

// Increase Speed 
let lastScore = 0;
const IncreaseSpeed = () => {
    if(score % 5 === 0 && score >=5  && lastScore !== score){
        lastScore = score
        speedX += 0.4;
    } 
}


// Function to add obstacles to the game
const addObstacles = () => {
    let distance = 100;
    for (let i = 0; i < numberOfObstacle; i++) {
        let ranTop, ranBottom;
        let maxGap = birdHeight + 40; // Maximum gap between obstacles
        let minGap = birdHeight + 60; // Minimum gap between obstacles
        let difference, sum;
        let min = 200;

        // Generate top and bottom obstacles while respecting the gap constraints
        do {
            ranTop = Math.floor(Math.random() * (canvas.height - min + 1)) + min;
            ranBottom = Math.floor(Math.random() * (canvas.height - min + 1)) + min;
            difference = Math.abs(ranTop - ranBottom);
            sum = ranTop + ranBottom;
        } while (!(difference <= minGap && difference >= maxGap && sum < (canvas.height - (birdHeight + 45))));

        distance += obstacleDistance; // Increase distance between obstacles
        obstacles.push({
            x: distance,
            width: 35,
            topImg,
            topY: 0,
            topHeight: ranTop,
            bottomImg,
            passed: false,
            bottomHeight: ranBottom,
            get bottomY() { return canvas.height - this.bottomHeight }
        });
    }
};

// Call the function to add obstacles to the game
addObstacles();

// Function to draw obstacles on the canvas
const drawObstacles = () => {
    obstacles.forEach(obstacle => {
        ctx.drawImage(obstacle.topImg, obstacle.x, obstacle.topY, obstacle.width, obstacle.topHeight);
        ctx.drawImage(obstacle.bottomImg, obstacle.x, obstacle.bottomY, obstacle.width, obstacle.bottomHeight);
    });
};

// Function to update the bird's position based on velocity and gravity
const change = () => {
    birdDirections.y -= velocity.y * speed;
    velocity.y -= gravity; // Apply gravity to pull bird down
};


// Function to detect collisions between the bird and obstacles
const collisionDetection = () => {
    obstacles.forEach(obstacle => {
        if (((birdDirections.x + birdWidth >= obstacle.x && birdDirections.x <= obstacle.x + obstacle.width) &&
            (birdDirections.y >= obstacle.topY && birdDirections.y <= obstacle.topHeight)) ||
            ((birdDirections.x + birdWidth >= obstacle.x && birdDirections.x <= (obstacle.x + obstacle.width)) &&
                (birdDirections.y + birdHeight >= obstacle.bottomY && birdDirections.y <= canvas.height))
        ) {
            gameOver = true; // Set game over flag if collision occurs
        }
    });
};

// Function to check if the bird collides with the boundaries (top and bottom)
const collisionWithBoundries = () => {
    if ((birdDirections.y + birdHeight > canvas.height) || (birdDirections.y + birdHeight <= -5)) {   
            gameOver = true; // Set game over flag if bird hits the bottom or top
    }
};

// Function to track and update the score
const updateScore = () => {
    obstacles.forEach(obstacle => {
        if (obstacle.x + obstacle.width < birdDirections.x && !obstacle.passed) {
            obstacle.passed = true; // Mark the obstacle as passed
            score++; // Increase score
            scoreAudio.play(); // Play sound effect when score increases
        }
    });
    scoreElem.innerHTML = score; // Update score display
};

// Function to ensure the bird doesn't move out of bounds on the right
const checkBirdWithBoudary = () => {
    if (birdDirections.x + birdWidth > canvas.width - 150) birdDirections.x -= 100; // Prevent bird from going too far right
};

// Function to move obstacles and reset when they pass the screen
const scrollingMovement = () => {
    obstacles.forEach(obstacle => {
        obstacle.x -= speedX; // Move the obstacle left

        if (obstacle.x + obstacle.width < 0) {
            obstacle.x = canvas.width + obstacleDistance; // Reset the obstacle to the right side of the canvas
            obstacle.passed = false; // Reset the passed state for the obstacle
        }
    });
};

const replayAgain = () => {
    document.addEventListener('keydown', function(event) {
        if (event.code === 'Enter') {
                location.reload(); // Refresh the page to restart the game
        }
    });
}


const drawGameOverScore = () => {
    ctx.textAlign = "center";
    ctx.fillStyle = "black";
    ctx.fillText("GAME OVER PRESS ENTER TO PLAY AGAIN ", canvas.width * 0.5, canvas.height * 0.5);
    ctx.textAlign = "center";
    ctx.fillStyle = "white";
    ctx.fillText("GAME OVER PRESS ENTER TO PLAY AGAIN ", (canvas.width * 0.5) + 5, (canvas.height * 0.5) + 5);
}


// The main game animation loop
let mainAnimationId;
const animate = () => {
    if (gameOver) {
        audio.play(); // Play game over sound
        BirdDie();
        cancelAnimationFrame(mainAnimationId);
        replayAgain();
        drawGameOverScore(); // Display game over text
        return; // End the game if it's over
    };
    ctx.clearRect(0, 0, canvas.width, canvas.height); // Clear the canvas
    change(); // Update bird's position
    drawBird(); // Draw the bird
    drawObstacles(); // Draw the obstacles
    collisionDetection(); // Check for collisions with obstacles
    scrollingMovement(); // Move the obstacles
    collisionWithBoundries(); // Check for boundary collisions
    checkBirdWithBoudary(); // Ensure bird doesn't go out of bounds
    updateScore(); // Update score based on passed obstacles
    IncreaseSpeed()   // Increase Speed After a Certain Score
    gameFrame++; 
   mainAnimationId =  requestAnimationFrame(animate); // Request the next animation frame
};

// Start the animation loop
animate();
