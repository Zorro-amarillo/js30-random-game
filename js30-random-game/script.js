'use strict';

// Variables

const balloon = document.querySelector('.balloon'),
    unicorn = document.querySelector('.unicorn'),
    mainContainer = document.querySelector('body > div.main.game > div.container'),
    timer = document.querySelector('.timer');

let modalBg,
    recordsBtn,
    balloonCatchInterval,
    timeCountInterval,
    balloonsNum = 0,
    gameTimeLeft = 10,
    savedResults = JSON.parse(window.localStorage.getItem('game-results'));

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

    newGameBtn.textContent = 'Start New Game';

    modalBg.append(startScreenWrap);
    startScreenWrap.append(startScreen);
    startScreen.append(newGameBtn);

    newGameBtn.addEventListener('click', startNewGame);

    showRecordsBtn();
    startScreen.append(recordsBtn);

    function startNewGame() {
        showTime(gameTimeLeft);
        hideModal();
        balloon.style.webkitAnimationName = 'fly';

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
        showGameResult();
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
    const gameResult = document.createElement('div'),
        playAgainBtn = document.createElement('div');

    showModal();

    gameResult.classList.add('game-result');
    playAgainBtn.classList.add('play-again-btn');

    gameResult.innerHTML = balloonsNum === 1 ? `Time's up. 🥺<br>Your Result: ${balloonsNum} Balloon` :
    `Time's up. 🥺<br>Your Result: ${balloonsNum} Balloons`;
    playAgainBtn.textContent = 'Play Again';

    modalBg.append(gameResult);
    gameResult.append(playAgainBtn, recordsBtn);

    playAgainBtn.addEventListener('click', () => {
        saveGameResult('name', balloonsNum);
        hideModal();
        resetGameResult();
        showTime(gameTimeLeft);
        balloon.style.webkitAnimationName = 'fly';
    });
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

    if (!savedResults) {
        savedResults = [];
    }

    savedResults.push({name, result});
    savedResults.sort((a, b) => b.result - a.result);

    if (savedResults.length > 10) {
        savedResults = savedResults.slice(0, 10);
    }
    console.log(savedResults);

    window.localStorage.setItem('game-results', JSON.stringify(savedResults));

    return savedResults;
}

function clearSavedResults() {
    window.localStorage.removeItem('game-results');
    document.querySelector('.records-table__inner').textContent = 'No Records Found';
}

// Records Table

function showRecordsTable() {
    const recordsTable = document.createElement('div'),
        recordsTableInner = document.createElement('div');

    recordsTable.classList.add('records-table');
    recordsTableInner.classList.add('records-table__inner');

    showModal();
    modalBg.append(recordsTable);
    recordsTable.append(recordsTableInner);

    for (let i = 1; i <= 3; i++) {
        const recordsColumn = document.createElement('div');

        recordsColumn.classList.add('records-table__column');
        recordsTableInner.append(recordsColumn);
    }

    if (savedResults) {
        for (let i = 0; i < savedResults.length; i++) {
            showRecordsItem(i);
        }
    }

    showClearRecordsBtn();

    function showRecordsItem(index) {
        const recordIndex = document.createElement('div'),
            recordName = document.createElement('div'),
            recordNum = document.createElement('div');

        recordIndex.textContent = index + 1;
        recordName.textContent = savedResults[index]['name'];
        recordNum.textContent = savedResults[index]['result'];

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

function showRecordsBtn() {
    recordsBtn = document.createElement('div');
    recordsBtn.classList.add('records-btn');
    recordsBtn.textContent = 'Show Game Records';

    recordsBtn.addEventListener('click', () => {
        saveGameResult('name', balloonsNum);
        document.querySelectorAll('.modal')[0].remove();
        showRecordsTable();
    });

}