class Player {
    constructor() {
        this.width = 50;
        this.height = 50;

        const platforms = GameObjects.getPlatforms(canvas);
        const startingPlatform = platforms[platforms.length - 1];

        this.vel = {
            x: 0,
            y: 0,
            grav: 1
        };

        this.position = {
            x: startingPlatform
                ? startingPlatform.x + (startingPlatform.width - this.width) / 2
                : 100,
            y: startingPlatform
                ? startingPlatform.y - this.height
                : Math.max(
                    0,
                    document.documentElement.scrollHeight - this.height - 100
                )
        };

        this.checkpointStorageKey =
            `storio-checkpoint:${window.location.pathname}`;
        this.savedCheckpoint = this.loadCheckpoint();
        this.activeCheckpointId = this.savedCheckpoint?.id ?? null;

        if (this.savedCheckpoint) {
            this.position.x = this.savedCheckpoint.x;
            this.position.y = this.savedCheckpoint.y;
        }

        this.onGround = false;
        this.platformToDropThrough = null;

        this.bounds = {
            bottomOfScreen: this.position.y + this.height,
            leftOfScreen: this.position.x,
            rightOfScreen: this.position.x + this.width
        };

        this.updateCheckpointStyles();
    }

    draw() {
        c.fillStyle = 'red';

        c.fillRect(
            this.position.x - window.scrollX,
            this.position.y - window.scrollY,
            this.width,
            this.height
        );
    }

    dropThrough() {
        const playerBottom = this.position.y + this.height;
        const platform = GameObjects.getPlatforms(canvas).find(platform => {
            const overlapsHorizontally =
                this.position.x + this.width > platform.x &&
                this.position.x < platform.x + platform.width;

            return overlapsHorizontally &&
                Math.abs(playerBottom - platform.y) <= 1;
        });

        if (platform) {
            this.platformToDropThrough = platform.element;
        }
    }

    loadCheckpoint() {
        const serializedCheckpoint = window.localStorage.getItem(
            this.checkpointStorageKey
        );

        if (!serializedCheckpoint) {
            return null;
        }

        let checkpoint;
        try {
            checkpoint = JSON.parse(serializedCheckpoint);
        } catch (error) {
            if (!(error instanceof SyntaxError)) {
                throw error;
            }

            console.error('Saved checkpoint data is invalid.', error);
            return null;
        }

        if (!checkpoint || typeof checkpoint.id !== 'string') {
            console.error('Saved checkpoint data has an invalid shape.');
            return null;
        }

        const checkpointTextbox = GameObjects.getCheckpoints().find(
            ({ element }) => element.id === checkpoint.id
        );

        if (!checkpointTextbox) {
            console.error(
                `Saved checkpoint "${checkpoint.id}" is not present on this page.`
            );
            return null;
        }

        return this.getCheckpointPosition(checkpointTextbox);
    }

    getCheckpointPosition(checkpoint) {
        return {
            id: checkpoint.element.id,
            x: checkpoint.x + (checkpoint.width - this.width) / 2,
            y: checkpoint.y - this.height
        };
    }

    updateCheckpointStyles() {
        for (const { element } of GameObjects.getCheckpoints()) {
            element.classList.toggle(
                'active',
                element.id === this.activeCheckpointId
            );
        }
    }

    activateCheckpoint(checkpoint) {
        const id = checkpoint.element.id;

        if (!id) {
            console.error('Checkpoint textboxes must have a unique id.');
            return;
        }

        if (id === this.activeCheckpointId) {
            return;
        }

        const matchingIds = GameObjects.getCheckpoints().filter(
            ({ element }) => element.id === id
        );
        if (matchingIds.length !== 1) {
            console.error(`Checkpoint id "${id}" must be unique on this page.`);
            return;
        }

        const savedCheckpoint = this.getCheckpointPosition(checkpoint);

        window.localStorage.setItem(
            this.checkpointStorageKey,
            JSON.stringify({ id })
        );

        this.savedCheckpoint = savedCheckpoint;
        this.activeCheckpointId = id;
        this.updateCheckpointStyles();
    }

    resetToCheckpoint() {
        if (!this.savedCheckpoint) {
            return;
        }

        this.position.x = this.savedCheckpoint.x;
        this.position.y = this.savedCheckpoint.y;
        this.vel.x = 0;
        this.vel.y = 0;
        this.onGround = false;
        this.platformToDropThrough = null;
    }

    resetLevelForDevelopment() {
        window.localStorage.removeItem(this.checkpointStorageKey);
        window.location.reload();
    }

    update() {
        const previousBottom = this.position.y + this.height;

        // Player movement
        this.position.x += this.vel.x;
        this.position.y += this.vel.y;

        // Keep player within horizontal bounds
        this.position.x = Math.max(
            0,
            Math.min(this.position.x, canvas.width - this.width)
        );

        this.bounds.bottomOfScreen = this.position.y + this.height;
        this.bounds.leftOfScreen = this.position.x;
        this.bounds.rightOfScreen = this.position.x + this.width;

        this.onGround = false;

        // Get HTML platforms
        const platforms = GameObjects.getPlatforms(canvas);

        for (const platform of platforms) {
            const landingTolerance = 1;

            if (platform.element === this.platformToDropThrough) {
                if (previousBottom <= platform.y + landingTolerance) {
                    continue;
                }

                this.platformToDropThrough = null;
                continue;
            }

            const overlapsHorizontally =
                this.bounds.rightOfScreen > platform.x &&
                this.bounds.leftOfScreen < platform.x + platform.width;

            const crossedPlatformTop =
                previousBottom <= platform.y + landingTolerance &&
                this.bounds.bottomOfScreen >= platform.y - landingTolerance;

            if (
                this.vel.y >= 0 &&
                overlapsHorizontally &&
                crossedPlatformTop
            ) {
                this.position.y = platform.y - this.height;
                this.vel.y = 0;
                this.onGround = true;

                this.bounds.bottomOfScreen = platform.y;
            }
        }

        // Document bottom acts as the floor
        const documentHeight = document.documentElement.scrollHeight;

        if (this.position.y + this.height >= documentHeight) {
            this.position.y = documentHeight - this.height;
            this.vel.y = 0;
            this.onGround = true;
            this.bounds.bottomOfScreen = documentHeight;
        }

        for (const checkpoint of GameObjects.getCheckpoints()) {
            const overlapsCheckpoint =
                this.bounds.rightOfScreen > checkpoint.x &&
                this.bounds.leftOfScreen < checkpoint.x + checkpoint.width &&
                this.position.y + this.height > checkpoint.y &&
                this.position.y < checkpoint.y + checkpoint.height;

            if (overlapsCheckpoint) {
                this.activateCheckpoint(checkpoint);
            }
        }

        if (!this.onGround) {
            this.vel.y += this.vel.grav;
        }
    }
}