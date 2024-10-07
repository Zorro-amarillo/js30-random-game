'use strict';

// Variables

const balloon = document.querySelector('.balloon'),
    unicorn = document.querySelector('.unicorn'),
    mainContainer = document.querySelector('body > div.main.game > div.container');

let balloonsNum = 0;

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

const intervalId = setInterval(popBalloon, 10);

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