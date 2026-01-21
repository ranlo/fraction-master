/**
 * Fraction Olympics Game
 * Gamelet #3: Compare two fractions and pick the greater one
 */

class FractionOlympics {
    constructor(containerId) {
        this.container = document.getElementById(containerId);

        // DOM Elements
        this.leftCard = document.getElementById('fraction-left');
        this.rightCard = document.getElementById('fraction-right');
        this.leftCircle = document.getElementById('olympics-circle-left');
        this.rightCircle = document.getElementById('olympics-circle-right');
        this.feedbackPanel = document.getElementById('olympics-feedback');
        this.feedbackMessage = document.getElementById('feedback-message');
        this.scoreDisplay = document.getElementById('olympics-score');
        this.streakDisplay = document.getElementById('olympics-streak');
        this.maxStreakDisplay = document.getElementById('olympics-max-streak');
        this.nextBtn = document.getElementById('olympics-next-btn');

        // State
        this.leftFraction = { numerator: 1, denominator: 2 };
        this.rightFraction = { numerator: 1, denominator: 3 };
        this.score = 0;
        this.streak = 0;
        this.maxStreak = 0;
        this.roundOver = false;
        this.showingCircles = false;

        // Bindings
        this.handleLeftClick = this.handleLeftClick.bind(this);
        this.handleRightClick = this.handleRightClick.bind(this);
        this.nextRound = this.nextRound.bind(this);

        this.init();
    }

    init() {
        this.leftCard.addEventListener('click', this.handleLeftClick);
        this.rightCard.addEventListener('click', this.handleRightClick);
        this.nextBtn.addEventListener('click', this.nextRound);

        this.nextRound();
    }

    generateFraction() {
        const denominator = Math.floor(Math.random() * 8) + 2; // 2-9
        const numerator = Math.floor(Math.random() * (denominator - 1)) + 1; // 1 to d-1
        return { numerator, denominator };
    }

    generateRound() {
        // Generate two different fractions
        this.leftFraction = this.generateFraction();
        this.rightFraction = this.generateFraction();

        // Make sure they're not equal
        while (this.getValue(this.leftFraction) === this.getValue(this.rightFraction)) {
            this.rightFraction = this.generateFraction();
        }
    }

    getValue(fraction) {
        return fraction.numerator / fraction.denominator;
    }

    nextRound() {
        this.generateRound();
        this.roundOver = false;
        this.showingCircles = false;

        // Update UI
        this.updateFractionDisplay();
        this.hideCircles();
        this.resetCardStates();

        this.feedbackMessage.textContent = 'Click on the greater fraction!';
        this.feedbackPanel.className = 'olympics-feedback glass-panel';
        this.nextBtn.disabled = true;
    }

    updateFractionDisplay() {
        // Left card
        this.leftCard.querySelector('.card-numerator').textContent = this.leftFraction.numerator;
        this.leftCard.querySelector('.card-denominator').textContent = this.leftFraction.denominator;

        // Right card
        this.rightCard.querySelector('.card-numerator').textContent = this.rightFraction.numerator;
        this.rightCard.querySelector('.card-denominator').textContent = this.rightFraction.denominator;
    }

    hideCircles() {
        this.leftCircle.innerHTML = '';
        this.rightCircle.innerHTML = '';
        this.leftCircle.style.display = 'none';
        this.rightCircle.style.display = 'none';
    }

    showCircles() {
        this.showingCircles = true;
        this.leftCircle.style.display = 'block';
        this.rightCircle.style.display = 'block';

        // Render circles
        this.renderCircle(this.leftCircle, this.leftFraction);
        this.renderCircle(this.rightCircle, this.rightFraction);
    }

    renderCircle(container, fraction) {
        const size = 120;
        const center = size / 2;
        const radius = (size - 10) / 2;

        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('viewBox', `0 0 ${size} ${size}`);
        svg.setAttribute('width', size);
        svg.setAttribute('height', size);

        const { numerator, denominator } = fraction;

        if (denominator === 1) {
            const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            circle.setAttribute('cx', center);
            circle.setAttribute('cy', center);
            circle.setAttribute('r', radius);
            circle.setAttribute('class', numerator >= 1 ? 'shape-shaded shape-stroke' : 'shape-unshaded shape-stroke');
            svg.appendChild(circle);
        } else {
            const anglePerSector = (2 * Math.PI) / denominator;

            for (let i = 0; i < denominator; i++) {
                const startAngle = i * anglePerSector - Math.PI / 2;
                const endAngle = (i + 1) * anglePerSector - Math.PI / 2;

                const x1 = center + radius * Math.cos(startAngle);
                const y1 = center + radius * Math.sin(startAngle);
                const x2 = center + radius * Math.cos(endAngle);
                const y2 = center + radius * Math.sin(endAngle);

                const largeArcFlag = endAngle - startAngle > Math.PI ? 1 : 0;

                const d = [
                    `M ${center} ${center}`,
                    `L ${x1} ${y1}`,
                    `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2}`,
                    'Z'
                ].join(' ');

                const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
                path.setAttribute('d', d);
                path.setAttribute('class', i < numerator ? 'shape-shaded' : 'shape-unshaded');
                svg.appendChild(path);
            }

            // Dividing lines
            for (let i = 0; i < denominator; i++) {
                const angle = i * anglePerSector - Math.PI / 2;
                const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
                line.setAttribute('x1', center);
                line.setAttribute('y1', center);
                line.setAttribute('x2', center + radius * Math.cos(angle));
                line.setAttribute('y2', center + radius * Math.sin(angle));
                line.setAttribute('stroke', '#4f46e5');
                line.setAttribute('stroke-width', '2');
                svg.appendChild(line);
            }
        }

        // Border
        const border = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        border.setAttribute('cx', center);
        border.setAttribute('cy', center);
        border.setAttribute('r', radius);
        border.setAttribute('fill', 'none');
        border.setAttribute('stroke', '#4f46e5');
        border.setAttribute('stroke-width', '3');
        svg.appendChild(border);

        container.innerHTML = '';
        container.appendChild(svg);
    }

    resetCardStates() {
        this.leftCard.classList.remove('correct', 'incorrect', 'winner');
        this.rightCard.classList.remove('correct', 'incorrect', 'winner');
    }

    handleLeftClick() {
        if (this.roundOver) return;
        this.checkAnswer('left');
    }

    handleRightClick() {
        if (this.roundOver) return;
        this.checkAnswer('right');
    }

    checkAnswer(choice) {
        this.roundOver = true;

        const leftValue = this.getValue(this.leftFraction);
        const rightValue = this.getValue(this.rightFraction);
        const correctAnswer = leftValue > rightValue ? 'left' : 'right';

        const isCorrect = choice === correctAnswer;

        if (isCorrect) {
            this.handleCorrect(choice);
        } else {
            this.handleIncorrect(choice, correctAnswer);
        }

        this.nextBtn.disabled = false;
    }

    handleCorrect(choice) {
        this.streak++;
        if (this.streak > this.maxStreak) {
            this.maxStreak = this.streak;
        }
        const points = 10 + (this.streak - 1) * 5; // Bonus for streaks
        this.score += points;

        this.updateScoreDisplay();

        // Visual feedback
        const winnerCard = choice === 'left' ? this.leftCard : this.rightCard;
        winnerCard.classList.add('correct', 'winner');

        this.feedbackMessage.innerHTML = `✓ Correct! +${points} points${this.streak > 1 ? ` (${this.streak} streak!)` : ''}`;
        this.feedbackPanel.classList.add('feedback-correct');

        // Auto-advance to next round after a short delay
        setTimeout(() => {
            if (this.roundOver && !this.showingCircles) {
                this.nextRound();
            }
        }, 1000);
    }

    handleIncorrect(choice, correctAnswer) {
        this.streak = 0;
        this.updateScoreDisplay();

        // Visual feedback
        const wrongCard = choice === 'left' ? this.leftCard : this.rightCard;
        const rightCard = correctAnswer === 'left' ? this.leftCard : this.rightCard;

        wrongCard.classList.add('incorrect');
        rightCard.classList.add('correct', 'winner');

        // Show circles to explain
        this.showCircles();

        // Build explanation
        const leftValue = this.getValue(this.leftFraction);
        const rightValue = this.getValue(this.rightFraction);
        const leftPercent = Math.round(leftValue * 100);
        const rightPercent = Math.round(rightValue * 100);

        const leftStr = `${this.leftFraction.numerator}/${this.leftFraction.denominator}`;
        const rightStr = `${this.rightFraction.numerator}/${this.rightFraction.denominator}`;

        let explanation = `✗ Not quite! Look at the circles above.<br><br>`;
        explanation += `<strong>${leftStr}</strong> = ${leftPercent}% of the whole<br>`;
        explanation += `<strong>${rightStr}</strong> = ${rightPercent}% of the whole<br><br>`;

        if (correctAnswer === 'left') {
            explanation += `<strong>${leftStr}</strong> is greater because it covers more of the circle!`;
        } else {
            explanation += `<strong>${rightStr}</strong> is greater because it covers more of the circle!`;
        }

        this.feedbackMessage.innerHTML = explanation;
        this.feedbackPanel.classList.add('feedback-incorrect');
    }

    updateScoreDisplay() {
        this.scoreDisplay.textContent = this.score;
        this.streakDisplay.textContent = this.streak;
        if (this.maxStreakDisplay) {
            this.maxStreakDisplay.textContent = this.maxStreak;
        }
    }

    reset() {
        this.score = 0;
        this.streak = 0;
        this.updateScoreDisplay();
        this.nextRound();
    }
}

// Export for use in app.js
window.FractionOlympics = FractionOlympics;
