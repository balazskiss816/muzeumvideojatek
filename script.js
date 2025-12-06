const SCREEN_WIDTH = 800;
const SCREEN_HEIGHT = 600;
const TILE_SIZE = 32;
const SCALE_FACTOR = 2; 
const PLAYER_SIZE = 100;
const PLAYER_SPEED = 3;


const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const interactionMessageDiv = document.getElementById('interaction-message');
const examinedObjectsCountDiv = document.getElementById('examined-objects-count');


const infoPanel = document.getElementById('info-panel');
const infoTitleP = document.getElementById('info-title');
const infoImage = document.getElementById('info-image');
const infoTextP = document.getElementById('info-text');
const infoCloseButton = document.getElementById('info-close-button');


const quizPanel = document.getElementById('quiz-panel');
const quizQuestionP = document.getElementById('quiz-question');
const quizInput = document.getElementById('quiz-input');
const quizSubmitButton = document.getElementById('quiz-submit-button');
const gameFinishedPanel = document.getElementById('game-finished-panel');
const finishedMessageH2 = document.getElementById('finished-message');
const restartButton = document.getElementById('restart-button');



const assets = {};
const assetList = [
    { name: 'start_screen', src: 'assets/start_screen.jpg' },
    { name: 'player_down', src: 'assets/player_down.png' },
    { name: 'player_right', src: 'assets/player_right.png' },
    { name: 'player_left', src: 'assets/player_left.png' },
    { name: 'floor', src: 'assets/floor.png' },
    { name: 'display_case_aranyszarvas', src: 'assets/aranyszarvas.png' },
    { name: 'display_case_palast', src: 'assets/palast.png' },
    { name: 'display_case_zongora', src: 'assets/zongora.png' },
    { name: 'display_case_seuso', src: 'assets/seuso.png'},
    { name: 'display_case_korona', src: 'assets/korona.png'},
    { name: 'display_case_sztalinkez', src: 'assets/sztalinkez.png'},
    { name: 'display_case_erzsebetderekalj', src: 'assets/erzsebetderekalj.png'},
];

let assetsLoadedCount = 0;
const totalAssets = assetList.length;

function loadAssets() {
    return new Promise(resolve => {
        assetList.forEach(asset => {
            const img = new Image();
            img.onload = () => {
                assets[asset.name] = img;
                assetsLoadedCount++;
                if (assetsLoadedCount === totalAssets) {
                    resolve();
                }
            };
            img.onerror = () => {
                console.error(`Nem sikerült betölteni az assetet: ${asset.src}`);
                const placeholder = document.createElement('canvas');
                placeholder.width = TILE_SIZE;
                placeholder.height = TILE_SIZE;
                const p_ctx = placeholder.getContext('2d');
                p_ctx.fillStyle = (asset.name.includes('display_case')) ? 'lightgray' : 'pink';
                p_ctx.fillRect(0, 0, TILE_SIZE, TILE_SIZE);
                assets[asset.name] = placeholder;
                assetsLoadedCount++;
                if (assetsLoadedCount === totalAssets) {
                    resolve();
                }
            };
            img.src = asset.src;
        });
    });
}



const LEVEL_MAPS = {
    1: [
        "000000000000000000000000",
        "000000000000000000000000",
        "000000000000000000000000",
        "000000000000000000000000",
        "000000000000000000000000",
        "000000000000000000000000",
        "000000000000000000000000",
        "000000000000000000000000",
        "000000000000000000000000",
        "000000000000000000000000",
        "000000000000000000000000",
        "000000000000000000000000",
        "000000000000000000000000",
        "000000000000000000000000",
        "000000000000000000000000",
        "000000000000000000000000",
        "000000000000000000000000",
        "000000000000000000000000"
    ],
};

const MUSEUM_OBJECTS = {
    "level_1": [
        {
            "id": "A zöldhalompusztai aranyszarvas",
            "sprite": "display_case_aranyszarvas",
            "tile_pos": { x: 3, y: 2 },
            "info": "A zöldhalompusztai aranyszarvas (Kr. e. 6. század) A szkíta művészet jelképe, gyakran találkozhatsz a képével tankönyvekben. Ez egy 37 cm hosszú, tiszta aranyból domborított szarvasalak, amelynek az agancsa stilizált, és a hátraforduló fejével egyfajta 'örök' mozgást sugall. Valószínűleg egy pajzs dísze lehetett.",
            "question": "Minek a dísze lehetett eredetileg ez a szkíta művészetet jelképező, hátraforduló állatalak?",
            "answer": "Egy pajzsnak"
        },
        {
            "id": "Koronázási palást",
            "sprite": "display_case_palast",
            "tile_pos": { x: 8, y: 5 },
            "info": "Ez a múzeum egyik legféltettebb kincse. Eredetileg egy harang alakú miseruha volt, amelyet a ráhímzett felirat szerint Szent István király és Gizella királyné készíttetett és ajándékozott a székesfehérvári bazilikának.",
            "question": "Milyen ruhadarabnak készült eredetileg a palást, mielőtt átalakították volna?",
            "answer": "Miseruhának"
        },
        {
            "id": "Beethoven és Liszt Ferenc Broadwood zongorája",
            "sprite": "display_case_zongora",
            "tile_pos": { x: 19, y: 3 },
            "info": "Beethoven és Liszt Ferenc zongorája. A Broadwood zongorát eredetileg Beethoven kapta ajándékba 1817-ben. Később Liszt Ferenc tulajdonába került, aki ereklyeként őrizte, majd végül a múzeumnak adományozta. Ez a zenetörténet egyik legmenőbb tárgya.",
            "question": "Eredetileg ki kapta ajándékba ezt a Broadwood zongorát 1817-ben?",
            "answer": "Beethoven"
        },
        {
            "id": "Seuso-kincs",
            "sprite": "display_case_seuso",
            "tile_pos": { x: 14, y: 5 },
            "info": "A késő római kor egyik legjelentősebb ezüstkincs-lelete. A leghíresebb a Seuso-tál, ami egy hatalmas, 70 cm átmérőjű ezüsttál.",
            "question": "Milyen nemesfémből készültek a kincs darabjai?",
            "answer": "Ezüstből"
        },
        {
            "id": "Monomakhosz-korona",
            "sprite": "display_case_korona",
            "tile_pos": { x: 20, y: 8 },
            "info": "Bár koronának hívják, valószínűleg nem koronázásra használták, hanem egy bizánci császár (Konsztantinosz Monomakhosz) ajándéka volt. Ez egy aranylemezekből álló fejék, amelyet finom rekeszzománc képek díszítenek. Egy szántás során találták meg Nyitraivánkán a 19. században, a földből került elő.",
            "question": "Hogyan bukkantak rá a 19. században erre a különleges, bizánci eredetű kincsre?",
            "answer": "Szántás során találták meg a földben"
        },
        {
            "id": "A Sztálin-szobor keze",
            "sprite": "display_case_sztalinkez",
            "tile_pos": { x: 3, y: 14 },
            "info": "Egy modern kori történelmi relikvia az 1956-os forradalomból.",
            "question": "Mi látható a fekete selyem felsőrészen, ami a genfi merénylet tragédiájára emlékeztet?",
            "answer": "A merénylet okozta szúrás nyoma"
        },
        {
            "id": "Erzsébet királyné (Sisi) fekete ruhadereka",
            "sprite": "display_case_erzsebetderekalj",
            "tile_pos": { x: 5, y: 9 },
            "info": "Ez a kiállítás egyik legszomorúbb darabja. Ezt a ruhadarabot viselte Erzsébet királyné a genfi merénylet napján, amikor leszúrták. Még a sérülés nyoma is látható rajta.",
            "question": "Melyik év történelmi eseményei során került a múzeumba a ledöntött szobor megmaradt kézfeje?",
            "answer": "1956"
        },
    ]
};


const gameState = {
    level: 1,
    currentMap: [], 
    player: null,
    objects: [], 
    camera: { x: 0, y: 0 },
    gameMode: 'start_screen', 
    examinedObjects: new Set(), 
    quizData: [], 
    currentQuizIndex: 0, 
    userInput: '', 
    lastInteractionMessage: '', 
    activeObject: null, 
};


class Player {
    constructor(x, y) {
        this.x = x * TILE_SIZE;
        this.y = y * TILE_SIZE;
        this.width = PLAYER_SIZE;
        this.height = PLAYER_SIZE;
        this.dx = 0;
        this.dy = 0;

        this.facing = 'down'; 
        this.currentImage = assets.player_down; 
    }

    update(deltaTime) {
        let newX = this.x + this.dx * PLAYER_SPEED;
        let newY = this.y + this.dy * PLAYER_SPEED;

       
        const maxX = SCREEN_WIDTH - this.width;
        const maxY = SCREEN_HEIGHT - this.height;

        newX = Math.max(0, Math.min(newX, maxX));
        newY = Math.max(0, Math.min(newY, maxY));

        this.x = newX;
        this.y = newY;

        
        if (this.dx > 0) { 
            this.currentImage = assets.player_right;
            this.facing = 'right';
        } else if (this.dx < 0) { 
            this.currentImage = assets.player_left;
            this.facing = 'left';
        } else if (this.dy < 0) {
            this.currentImage = assets.player_down; 
            this.facing = 'up';
        } else if (this.dy > 0) {
            this.currentImage = assets.player_down;
            this.facing = 'down';
        } else {
            if (this.facing === 'left') {
                this.currentImage = assets.player_left;
            } else if (this.facing === 'right') {
                this.currentImage = assets.player_right;
            } else {
                this.currentImage = assets.player_down;
            }
        }
    }


    draw(ctx, camera) {
        ctx.drawImage(
            this.currentImage,
            this.x - camera.x,
            this.y - camera.y,
            this.width,
            this.height
        );
    }
}



class MuseumObject {
    constructor(x, y, data) {
        this.x = x * TILE_SIZE;
        this.y = y * TILE_SIZE;
        this.width = PLAYER_SIZE;
        this.height = PLAYER_SIZE;
        this.data = data;
        this.isExamined = false;
    }

    interact(player) {
        if (!this.isExamined) {
            this.isExamined = true;
            gameState.examinedObjects.add(this.data.id);
            return this.data.info;
        }
        return `Már megvizsgáltad: ${this.data.id}`;
    }

    draw(ctx, camera) {
        ctx.drawImage(assets[this.data.sprite], this.x - camera.x, this.y - camera.y, this.width, this.height);
    }
}


function loadLevel(level) {
    gameState.currentMap = LEVEL_MAPS[level];
    gameState.objects = [];
    gameState.examinedObjects.clear();
    gameState.lastInteractionMessage = '';

    const levelObjectsData = MUSEUM_OBJECTS[`level_${level}`];
    if (levelObjectsData) {
        for (const objData of levelObjectsData) {
            const obj = new MuseumObject(objData.tile_pos.x, objData.tile_pos.y, objData);
            gameState.objects.push(obj);
        }
    }


    gameState.player = new Player(1, 1);
    updateCamera(); 
}


function updateCamera() {
    gameState.camera.x = 0;
    gameState.camera.y = 0;

    /*
    const mapWidth = gameState.currentMap[0].length * TILE_SIZE;
    const mapHeight = gameState.currentMap.length * TILE_SIZE;

    gameState.camera.x = gameState.player.x - SCREEN_WIDTH / 2 + gameState.player.width / 2;
    gameState.camera.y = gameState.player.y - SCREEN_HEIGHT / 2 + gameState.player.height / 2;

    gameState.camera.x = Math.max(0, Math.min(gameState.camera.x, mapWidth - SCREEN_WIDTH));
    gameState.camera.y = Math.max(0, Math.min(gameState.camera.y, mapHeight - SCREEN_HEIGHT));
    */
}


function updateUI() {
    interactionMessageDiv.textContent = gameState.lastInteractionMessage;
    const totalObjects = MUSEUM_OBJECTS[`level_${gameState.level}`] ? MUSEUM_OBJECTS[`level_${gameState.level}`].length : 0;
    examinedObjectsCountDiv.textContent = `Vizsgált tárgyak: ${gameState.examinedObjects.size}/${totalObjects}`;

    if (gameState.gameMode === 'interacting' && infoPanel) {
        infoPanel.classList.remove('hidden');
        if (gameState.activeObject && infoTitleP && infoTextP && infoImage) {
            infoTitleP.textContent = gameState.activeObject.data.id.charAt(0).toUpperCase() + gameState.activeObject.data.id.slice(1);
            infoTextP.textContent = gameState.activeObject.data.info;
            
            infoImage.src = assets[gameState.activeObject.data.sprite].src; 
            infoImage.classList.remove('hidden'); 
        }
    } else if (infoPanel) {
        infoPanel.classList.add('hidden');
        if (infoImage) infoImage.classList.add('hidden'); 
    }


    if (gameState.gameMode === 'quizzing' && quizPanel) {
        quizPanel.classList.remove('hidden');
        quizQuestionP.textContent = gameState.quizData[gameState.currentQuizIndex].question;
        quizInput.value = gameState.userInput;
        quizInput.disabled = false;
        quizSubmitButton.disabled = false;
        quizInput.focus();
    } else if (quizPanel) {
        quizPanel.classList.add('hidden');
        quizInput.disabled = true;
        quizSubmitButton.disabled = true;
    }

    if (gameState.gameMode === 'finished' && gameFinishedPanel) {
        gameFinishedPanel.classList.remove('hidden');
        finishedMessageH2.textContent = gameState.lastInteractionMessage;
    } else if (gameFinishedPanel) {
        gameFinishedPanel.classList.add('hidden');
    }
}


let lastTime = 0;
function gameLoop(currentTime) {
    const deltaTime = (currentTime - lastTime) / 1000;
    lastTime = currentTime;

    if (gameState.gameMode === 'playing' && gameState.player) {
        gameState.player.update(deltaTime);
        updateCamera();
    }

    draw();
    updateUI(); 

    requestAnimationFrame(gameLoop);
}


function draw() {
    ctx.clearRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);

    if (gameState.gameMode === 'start_screen') {
        ctx.drawImage(assets.start_screen, 0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);
        return; 
    }

    ctx.drawImage(assets.floor, 0, 0, SCREEN_WIDTH, SCREEN_HEIGHT); 

    for (const obj of gameState.objects) {
        obj.draw(ctx, gameState.camera);
    }

    if (gameState.player) {
        gameState.player.draw(ctx, gameState.camera);
    }
}



const keys = {};

document.addEventListener('keydown', (e) => {
    keys[e.key] = true;

    if (gameState.gameMode === 'start_screen') {
        gameState.gameMode = 'playing';
        gameState.lastInteractionMessage = 'Üdvözöljük a Múzeumban!';
    }
    
    if (gameState.gameMode === 'playing' && gameState.player) {

        gameState.player.dx = 0;
        gameState.player.dy = 0;

        if (keys['w'] || keys['W']) {
            gameState.player.dy = -1;
            gameState.player.facing = 'up'; 
        }
        if (keys['s'] || keys['S']) {
            gameState.player.dy = 1;
            gameState.player.facing = 'down'; 
        }
        if (keys['a'] || keys['A']) {
            gameState.player.dx = -1;
            gameState.player.facing = 'left'; 
        }
        if (keys['d'] || keys['D']) {
            gameState.player.dx = 1;
            gameState.player.facing = 'right'; 
        }
        

        if (e.key === 'e' || e.key === 'E') {
            handleInteraction();
        }
    }

    else if (gameState.gameMode === 'interacting') {
        if (e.key === 'e' || e.key === 'E') {
            if (infoPanel) infoPanel.classList.add('hidden');
            gameState.gameMode = 'playing';
            gameState.lastInteractionMessage = '';
            gameState.activeObject = null;

            const totalObjects = MUSEUM_OBJECTS[`level_${gameState.level}`] ? MUSEUM_OBJECTS[`level_${gameState.level}`].length : 0;
            if (gameState.examinedObjects.size === totalObjects && totalObjects > 0) {
                startQuiz();
            }
        }
    }
    else if (gameState.gameMode === 'quizzing') {
        if (e.key === 'Enter') {
            checkQuizAnswer();
        }
    }
});

document.addEventListener('keyup', (e) => {
    if (gameState.gameMode === 'playing' && gameState.player) {
        keys[e.key] = false;

        if (!keys['w'] && !keys['W'] && !keys['s'] && !keys['S']) {
            gameState.player.dy = 0;
        }
        if (!keys['a'] && !keys['A'] && !keys['d'] && !keys['D']) {
            gameState.player.dx = 0;
        }

        if (gameState.player.dx === 0 && gameState.player.dy === 0) {
            gameState.player.facing = 'down';
            gameState.player.currentImage = assets.player_down;
        } else {
        }
    }
});


if (infoCloseButton) {
    infoCloseButton.addEventListener('click', () => {
        if (infoPanel) infoPanel.classList.add('hidden');
        gameState.gameMode = 'playing';
        gameState.lastInteractionMessage = '';
        gameState.activeObject = null;

        const totalObjects = MUSEUM_OBJECTS[`level_${gameState.level}`] ? MUSEUM_OBJECTS[`level_${gameState.level}`].length : 0;
        if (gameState.examinedObjects.size === totalObjects && totalObjects > 0) {
            startQuiz();
        }
    });
}

if (quizInput) {
    quizInput.addEventListener('input', (e) => {
        gameState.userInput = e.target.value;
    });
}

if (quizSubmitButton) {
    quizSubmitButton.addEventListener('click', () => {
        if (gameState.gameMode === 'quizzing') {
            checkQuizAnswer();
        }
    });
}

if (restartButton) {
    restartButton.addEventListener('click', () => {
        gameState.level = 1;
        gameState.examinedObjects.clear();
        gameState.gameMode = 'playing';
        loadLevel(gameState.level);
        gameState.lastInteractionMessage = 'Újrakezdted a játékot!';
    });
}


function isPlayerNearObject(player, object, distanceThreshold) {
    const playerCenterX = player.x + player.width / 2;
    const playerCenterY = player.y + player.height / 2;
    const objectCenterX = object.x + object.width / 2;
    const objectCenterY = object.y + object.height / 2;

    const dx = playerCenterX - objectCenterX;
    const dy = playerCenterY - objectCenterY;
    const distance = Math.sqrt(dx * dx + dy * dy);

    return distance < distanceThreshold;
}

function handleInteraction() {
    if (gameState.gameMode === 'playing') {
        let interacted = false;
        for (const obj of gameState.objects) {
            if (isPlayerNearObject(gameState.player, obj, PLAYER_SIZE * 1.5)) {
                gameState.lastInteractionMessage = obj.interact(gameState.player);
                gameState.activeObject = obj;
                
                gameState.gameMode = 'interacting'; 
                interacted = true;
                break;
            }
        }
        if (!interacted) {
            gameState.lastInteractionMessage = 'Nincs a közelben interakciós tárgy.';
        }

    }
}


function startQuiz() {
    gameState.gameMode = 'quizzing';
    gameState.currentQuizIndex = 0;

    gameState.quizData = MUSEUM_OBJECTS[`level_${gameState.level}`].map(obj => ({
        id: obj.id,
        question: obj.question,
        answer: obj.answer
    }));
    gameState.userInput = '';
    if (quizInput) quizInput.value = '';
    if (quizPanel) quizPanel.classList.remove('hidden');
    if (quizInput) quizInput.focus();
}


function checkQuizAnswer() {
    const currentData = gameState.quizData[gameState.currentQuizIndex];
    if (gameState.userInput.toLowerCase().trim() === currentData.answer.toLowerCase().trim()) {
        gameState.currentQuizIndex++;
        gameState.userInput = '';
        if (quizInput) quizInput.value = '';

        if (gameState.currentQuizIndex >= gameState.quizData.length) {
            gameState.lastInteractionMessage = "Gratulálok! Minden kérdésre helyesen válaszoltál!";
            levelUp();
        } else {
            gameState.lastInteractionMessage = "Helyes válasz! Következő kérdés.";
        }
    } else {
        gameState.lastInteractionMessage = "Helytelen válasz! Próbáld újra.";
        gameState.userInput = '';
        if (quizInput) quizInput.value = '';
    }
}


function levelUp() {
    gameState.level++;
    if (MUSEUM_OBJECTS[`level_${gameState.level}`]) {
        gameState.gameMode = 'playing';
        loadLevel(gameState.level);
        gameState.lastInteractionMessage = `Gratulálok! Tovább léptél a ${gameState.level}. szintre!`;
    } else {
        gameState.gameMode = 'finished';
        gameState.lastInteractionMessage = "Gratulálok! Befejezted a múzeumot!";
    }
}



loadAssets().then(() => {
    loadLevel(gameState.level); 
    
    gameState.gameMode = 'start_screen'; 
    
    requestAnimationFrame(gameLoop);
});