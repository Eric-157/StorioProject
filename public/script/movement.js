
const jumpKeysDown = new Set();
const resetKeysDown = new Set();
let pointerJumpHeld = false;

function shortenJumpIfReleased() {
    if (jumpKeysDown.size === 0 && !pointerJumpHeld && player.vel.y < 0) {
        player.vel.y = Math.max(
            player.vel.y,
            -jumpForce * jumpCutMultiplier
        );
    }
}

window.addEventListener('keydown', (event) => {
    switch (event.key.toLowerCase()) {
        case ' ':
        case 'w':
        case 'arrowup':
            event.preventDefault();
            jumpKeysDown.add(event.key.toLowerCase());
            if (player.onGround && !event.repeat) {
                player.vel.y = -jumpForce;
            }
            break;
        case 's':
            keys.s.pressed = true;
            event.preventDefault();
            if (player.onGround && !event.repeat) {
                player.dropThrough();
            }
            break;
        case 'arrowdown':
            keys.arrowDown.pressed = true;
            event.preventDefault();
            if (player.onGround && !event.repeat) {
                player.dropThrough();
            }
            break;
        case 'a':
            keys.a.pressed = true;
            break;
        case 'arrowleft':
            event.preventDefault();
            keys.arrowLeft.pressed = true;
            break;
        case 'd':
            keys.d.pressed = true;
            break;
        case 'arrowright':
            event.preventDefault();
            keys.arrowRight.pressed = true;
            break;
        case 'r':
            event.preventDefault();
            resetKeysDown.add('r');
            if (resetKeysDown.has('p')) {
                if (!event.repeat) {
                    player.resetLevelForDevelopment();
                }
            } else if (!event.repeat) {
                player.resetToCheckpoint();
            }
            break;
        case 'p':
            resetKeysDown.add('p');
            if (resetKeysDown.has('r')) {
                event.preventDefault();
                if (!event.repeat) {
                    player.resetLevelForDevelopment();
                }
            }
            break;
    }
});

window.addEventListener('keyup', (event) => {
    switch (event.key.toLowerCase()) {
        case ' ':
        case 'w':
        case 'arrowup':
            event.preventDefault();
            jumpKeysDown.delete(event.key.toLowerCase());
            shortenJumpIfReleased();
            break;
        case 'a':
            keys.a.pressed = false;
            break;
        case 'arrowleft':
            keys.arrowLeft.pressed = false;
            break;
        case 'd':
            keys.d.pressed = false;
            break;
        case 'arrowright':
            keys.arrowRight.pressed = false;
            break;
        case 's':
            keys.s.pressed = false;
            break;
        case 'arrowdown':
            keys.arrowDown.pressed = false;
            break;
        case 'r':
            resetKeysDown.delete('r');
            break;
        case 'p':
            resetKeysDown.delete('p');
            break;
    }
});
window.addEventListener('pointerdown', (event) => {
    isMouseDown = true;

    mousePosX = event.clientX;
    mousePosY = event.clientY;

    const ratioOfPageX = mousePosX / window.innerWidth;

    if (ratioOfPageX < 0.3) {
        movingLeft = true;
    } else if (ratioOfPageX >= 0.7) {
        movingRight = true;
    }

    if (mousePosY <= 100 && player.onGround) {
        pointerJumpHeld = true;
        player.vel.y = -jumpForce;
    }

    if (mousePosY >= window.innerHeight - 100) {
        pointerDropHeld = true;
        event.preventDefault();
        if (player.onGround) {
            player.dropThrough();
        }
    }

    console.log('pointerdown:', mousePosX, mousePosY);
});

window.addEventListener('pointerup', () => {
    isMouseDown = false;
    movingLeft = false;
    movingRight = false;
    pointerDropHeld = false;
    const wasPointerJumpHeld = pointerJumpHeld;
    pointerJumpHeld = false;
    if (wasPointerJumpHeld) {
        shortenJumpIfReleased();
    }
});

window.addEventListener('pointercancel', () => {
    isMouseDown = false;
    movingLeft = false;
    movingRight = false;
    pointerDropHeld = false;
    const wasPointerJumpHeld = pointerJumpHeld;
    pointerJumpHeld = false;
    if (wasPointerJumpHeld) {
        shortenJumpIfReleased();
    }
});