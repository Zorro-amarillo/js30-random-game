'use strict';

// Variables

const balloon = document.querySelector('.balloon'),
    unicorn = document.querySelector('.unicorn'),
    mainContainer = document.querySelector('body > div.main.game > div.container'),
    timer = document.querySelector('.timer'),
    footer = document.querySelector('.footer');

const mainAudio = 'assets/audio/Sakura-Girl-Motivation-chosic.com_.mp3',
    unicornJump = 'assets/audio/unicorn-jump.mp3',
    balloonCatch = 'assets/audio/Voicy_Gorilla-Tag-Game-End-Tag.mp3',
    gameOver = 'assets/audio/game-over.mp3',
    menuAudio = 'assets/audio/Monkeys-Spinning-Monkeys(chosic.com).mp3';

const mainMusic = new Audio(),
    jumpSound = new Audio(),
    catchSound = new Audio();

let modalBg,
    recordsBtn,
    playAgainBtn,
    mainMenuBtn,
    balloonCatchInterval,
    timeCountInterval,
    balloonsNum = 0,
    gameTimeLeft = 10,
    savedResults;

// Start Screen

balloon.style.webkitAnimationName = 'none';
showModal();

modalBg.classList.add('start-screen__bg');
showStartScreen();

function showStartScreen() {
    const startScreen = document.createElement('div'),
        startScreenWrap = document.createElement('div'),
        newGameBtn = document.createElement('div');

    startScreen.classList.add('start-screen');
    startScreenWrap.classList.add('start-screen__wrap');
    newGameBtn.classList.add('start-screen__new-game-btn');

    newGameBtn.textContent = 'Play Game';

    modalBg.append(startScreenWrap);
    startScreenWrap.append(startScreen);
    startScreen.append(newGameBtn);

    newGameBtn.addEventListener('click', startNewGame);

    showRecordsBtn();
    startScreen.append(recordsBtn);

    footer.classList.add('footer_visible');

    function startNewGame() {
        footer.classList.remove('footer_visible');

        showTime(gameTimeLeft);
        hideModal();
        balloon.style.webkitAnimationName = 'fly';

        playAudio(mainMusic, mainAudio, true);

        balloonCatchInterval = setInterval(popBalloon, 10);
        timeCountInterval = setInterval(() => {
            countTime();
        }, 1000);
    }
}

// Actions

document.addEventListener('keydown', jump);

function jump() {
    unicorn.classList.add('unicorn_jump');
    console.log('jump');

    if (jumpSound.paused && catchSound.paused) {
        playAudio(jumpSound, unicornJump);
    }

    setTimeout(() => {
        unicorn.classList.remove('unicorn_jump');
    }, 700);
}

function popBalloon() {
    const unicornTop = unicorn.offsetTop,
        balloonLeft = balloon.offsetLeft;

    if (balloonLeft < 190 && balloonLeft > 135 && unicornTop <= (mainContainer.offsetHeight - 310)) {
        balloon.classList.add('balloon_hidden');

        setTimeout(() => {
            balloon.style.webkitAnimationName = 'none';
        }, 300);

        setTimeout(() => {
            balloon.classList.remove('balloon_hidden');
            balloon.style.webkitAnimationName = 'fly';
        }, 400);
    }
}

// Balloons Count

function countBalloons() {
    balloonsNum += 1;
}

showBalloons();

function showBalloons() {
    document.querySelector('.balloons-counter').textContent = balloonsNum;
}

// Class Change Observer

const observer = new MutationObserver(mutationList => {
    mutationList.forEach(mutationItem => {
        let prevClass = mutationItem.oldValue,
            currentClass = mutationItem.target.getAttribute('class');

        if (prevClass === 'balloon' && currentClass !== prevClass) {
            countBalloons();
            playAudio(catchSound, balloonCatch);
            showBalloons();
        }
    });
});

observer.observe(balloon, {
    attributes: true,
    attributeFilter: ['class'],
    attributeOldValue: true
});

// Game Timer

function countTime() {
    gameTimeLeft -= 1;

    if (gameTimeLeft < 0) {
        gameTimeLeft = 0;
        clearInterval(timeCountInterval);
        clearInterval(balloonCatchInterval);
        balloon.style.webkitAnimationName = 'none';
        stopAudio(mainAudio);
        playAudio(mainMusic, gameOver);
        showGameResult();
        saveGameResult('user', balloonsNum);
        footer.classList.add('footer_visible');
    }

    showTime(gameTimeLeft);
}

function showTime(num) {
    let seconds = num % 60;

    if (seconds < 10) {
        seconds = `0${num % 60}`;
    }

    timer.textContent = `${Math.trunc(num / 60)}:${seconds}`;
}

// Modal Window

function showModal() {
    modalBg = document.createElement('div');
    modalBg.classList.add('modal');
    document.querySelector('.main.game').before(modalBg);
    document.body.style.overflow = 'hidden';
}

function hideModal() {
    modalBg.style.opacity = '0';

    setTimeout(() => {
        modalBg.remove();
    });

    document.body.style.overflow = '';
}

// Current Game Result

function showGameResult() {
    const gameResult = document.createElement('div');

    showModal();

    gameResult.classList.add('game-result');
    gameResult.innerHTML = balloonsNum === 1 ? `Time's up. 🥺<br>Your Result: ${balloonsNum} balloon` :
    `Time's up. 🥺<br>Your Result: ${balloonsNum} balloons`;

    showPlayAgainBtn();
    showMainMenuBtn();

    modalBg.append(gameResult);
    gameResult.append(playAgainBtn, recordsBtn, mainMenuBtn);
}

function resetGameResult() {
    balloonCatchInterval = setInterval(popBalloon, 10);
    timeCountInterval = setInterval(() => {
        countTime();
    }, 1000);
    gameTimeLeft = 10;
    balloonsNum = 0;
    showBalloons();
}

// Local Storage

function saveGameResult(name, result) {
    savedResults = JSON.parse(window.localStorage.getItem('game-results'));

    if (!savedResults) {
        savedResults = [];
    }

    savedResults.push({name, result});
    savedResults.sort((a, b) => b.result - a.result);

    if (savedResults.length > 10) {
        savedResults = savedResults.slice(0, 10);
    }

    window.localStorage.setItem('game-results', JSON.stringify(savedResults));

    return savedResults;
}

function clearSavedResults() {
    window.localStorage.removeItem('game-results');
    document.querySelector('.records-table__inner').textContent = 'No Records Found';
    savedResults = null;
}

// Records Table

function showRecordsTable() {
    const recordsTable = document.createElement('div'),
        recordsTableInner = document.createElement('div'),
        startScreenBtn = document.createElement('div');

    recordsTable.classList.add('records-table');
    recordsTableInner.classList.add('records-table__inner');
    startScreenBtn.classList.add('records-table__start-screen-btn');

    showModal();
    modalBg.append(recordsTable);
    recordsTable.append(recordsTableInner);

    for (let i = 1; i <= 3; i++) {
        const recordsColumn = document.createElement('div');

        recordsColumn.classList.add('records-table__column');
        recordsTableInner.append(recordsColumn);
    }

    savedResults = JSON.parse(window.localStorage.getItem('game-results'));

    if (savedResults) {
        for (let i = 0; i < savedResults.length; i++) {
            showRecordsItem(i);
        }
    } else if (!savedResults) {
        recordsTableInner.textContent = 'No Records Found';
    }

    showClearRecordsBtn();
    showPlayAgainBtn();
    showMainMenuBtn();
    recordsTable.append(playAgainBtn, mainMenuBtn);

    startScreenBtn.addEventListener('click', hideModal);

    function showRecordsItem(index) {
        const recordIndex = document.createElement('div'),
            recordName = document.createElement('div'),
            recordNum = document.createElement('div');

        let recordNumText = savedResults[index]['result'] === 1 ? `${savedResults[index]['result']} balloon` :
            `${savedResults[index]['result']} balloons`;

        recordIndex.textContent = `${index + 1}.`;
        recordName.textContent = `${savedResults[index]['name']}:`;
        recordNum.textContent = recordNumText;

        document.querySelectorAll('.records-table__column')[0].append(recordIndex);
        document.querySelectorAll('.records-table__column')[1].append(recordName);
        document.querySelectorAll('.records-table__column')[2].append(recordNum);
    }

    function showClearRecordsBtn() {
        const clearBtn = document.createElement('div');

        clearBtn.classList.add('records-table__clear-btn');
        clearBtn.textContent = 'Clear All Records';

        recordsTable.append(clearBtn);

        clearBtn.addEventListener('click', () => {
            clearSavedResults();
        });
    }
}

// Main Buttons

function showRecordsBtn() {
    recordsBtn = document.createElement('div');
    recordsBtn.classList.add('records-btn');
    recordsBtn.textContent = 'TOP 10 Scores';

    recordsBtn.addEventListener('click', () => {
        document.querySelectorAll('.modal')[0].remove();
        showRecordsTable();
        playAudio(mainMusic, menuAudio, true);
    });
}

function showPlayAgainBtn() {
    playAgainBtn = document.createElement('div');
    playAgainBtn.classList.add('play-again-btn');
    playAgainBtn.textContent = 'Play Game';

    playAgainBtn.addEventListener('click', () => {
        hideModal();
        resetGameResult();
        showTime(gameTimeLeft);
        playAudio(mainMusic, mainAudio, true);
        footer.classList.remove('footer_visible');
        balloon.style.webkitAnimationName = 'fly';
    });
}

function showMainMenuBtn() {
    mainMenuBtn = document.createElement('div');
    mainMenuBtn.classList.add('main-menu-btn');
    mainMenuBtn.textContent = 'Main Menu';

    mainMenuBtn.addEventListener('click', () => {
        location.reload();
    });
}

// Sounds

function playAudio(music, path, repeat = false) {
    music.src = path;
    music.loop = repeat;
    music.play();
}

function stopAudio(path) {
    mainMusic.src = path;
    mainMusic.pause();
}