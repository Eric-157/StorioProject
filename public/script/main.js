
const canvas = document.querySelector('#game-canvas');
const c = canvas.getContext('2d');

let jumpForce = 20;
const jumpCutMultiplier = 0.5;
let moveSpeed = 5;
let movingRight = false;
let movingLeft = false;
let isMouseDown = false;
let pointerDropHeld = false;

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}


resizeCanvas();
window.addEventListener('resize', resizeCanvas);


const player = new Player();
const camera = new Camera(player);

const keys = {
    a: {
        pressed: false
    },
    arrowLeft: {
        pressed: false
    },
    d: {
        pressed: false
    },
    arrowRight: {
        pressed: false
    },
    s: {
        pressed: false
    },
    arrowDown: {
        pressed: false
    }
};


function animate() {
    requestAnimationFrame(animate);

    c.clearRect(0, 0, canvas.width, canvas.height);

    const movingLeftNow = keys.a.pressed || keys.arrowLeft.pressed || movingLeft;
    const movingRightNow = keys.d.pressed || keys.arrowRight.pressed || movingRight;
    player.vel.x =
        (movingRightNow ? moveSpeed : 0) -
        (movingLeftNow ? moveSpeed : 0);

    player.update();
    if (
        player.onGround &&
        (keys.s.pressed || keys.arrowDown.pressed || pointerDropHeld)
    ) {
        player.dropThrough();
    }

    camera.update();
    player.draw();
}

animate();
