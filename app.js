/**
 * Fraction Teaching App - Main Application
 * Orchestrates multiple gamelets and navigation
 */

class AppManager {
    constructor() {
        this.currentGame = 'explorer';

        // Games
        this.explorer = new FractionApp();
        this.numberline = new NumberLineGame('game-numberline');
        this.olympics = new FractionOlympics('game-olympics');

        // Nav elements
        this.navButtons = document.querySelectorAll('.nav-btn');
        this.gameViews = document.querySelectorAll('.game-view');

        this.init();
    }

    init() {
        this.navButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const gameId = e.target.dataset.game;
                this.switchGame(gameId);
            });
        });
    }

    switchGame(gameId) {
        this.currentGame = gameId;

        // Update Nav UI
        this.navButtons.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.game === gameId);
        });

        // Update Game View visibility
        this.gameViews.forEach(view => {
            view.classList.toggle('active', view.id === `game-${gameId}`);
        });

        // Optional: Reset or refresh a game when switched to
        if (gameId === 'numberline') {
            // this.numberline.reset(); 
        }
    }
}

class FractionApp {
    constructor() {
        // State
        this.numerator = 1;
        this.denominator = 4;
        this.showingSimplified = false;

        // DOM Elements (only if they exist in the current document)
        this.numeratorLever = document.getElementById('numerator-lever');
        this.denominatorLever = document.getElementById('denominator-lever');
        this.numeratorDisplay = document.getElementById('numerator-display');
        this.denominatorDisplay = document.getElementById('denominator-display');
        this.numeratorValue = document.getElementById('numerator-value');
        this.denominatorValue = document.getElementById('denominator-value');
        this.fractionText = document.getElementById('fraction-text');
        this.hintText = document.getElementById('hint-text');

        // Initialize visualizer
        this.visualizer = new Visualizer();

        // Fraction display element (for click handling)
        this.fractionDisplayPanel = document.querySelector('.fraction-display');

        // Bind event handlers
        this.handleNumeratorChange = this.handleNumeratorChange.bind(this);
        this.handleDenominatorChange = this.handleDenominatorChange.bind(this);
        this.handleFractionClick = this.handleFractionClick.bind(this);

        this.init();
    }

    init() {
        if (!this.numeratorLever) return; // Safety check

        // Set initial lever values
        this.numeratorLever.value = this.numerator;
        this.denominatorLever.value = this.denominator;

        // Add event listeners
        this.numeratorLever.addEventListener('input', this.handleNumeratorChange);
        this.denominatorLever.addEventListener('input', this.handleDenominatorChange);
        this.fractionDisplayPanel.addEventListener('click', this.handleFractionClick);

        // Initial render
        this.render();
    }

    handleNumeratorChange(e) {
        const newValue = parseInt(e.target.value, 10);
        this.numerator = newValue;
        this.showingSimplified = false;

        this.render();
        this.animateUpdate('numerator');
    }

    handleDenominatorChange(e) {
        const newValue = parseInt(e.target.value, 10);
        this.denominator = newValue;
        this.showingSimplified = false;

        this.render();
        this.animateUpdate('denominator');
    }

    handleFractionClick() {
        if (this.canSimplify()) {
            this.showingSimplified = !this.showingSimplified;
            this.render();
            this.animateUpdate('numerator');
            this.animateUpdate('denominator');
        }
    }

    gcd(a, b) {
        a = Math.abs(a);
        b = Math.abs(b);
        while (b > 0) {
            const temp = b;
            b = a % b;
            a = temp;
        }
        return a;
    }

    canSimplify() {
        const divisor = this.gcd(this.numerator, this.denominator);
        return divisor > 1;
    }

    getSimplifiedFraction() {
        const divisor = this.gcd(this.numerator, this.denominator);
        return {
            numerator: this.numerator / divisor,
            denominator: this.denominator / divisor
        };
    }

    render() {
        if (!this.numeratorDisplay) return;

        let displayNumerator = this.numerator;
        let displayDenominator = this.denominator;

        if (this.showingSimplified && this.canSimplify()) {
            const simplified = this.getSimplifiedFraction();
            displayNumerator = simplified.numerator;
            displayDenominator = simplified.denominator;
        }

        this.numeratorDisplay.textContent = displayNumerator;
        this.denominatorDisplay.textContent = displayDenominator;

        this.numeratorValue.textContent = this.numerator;
        this.denominatorValue.textContent = this.denominator;

        this.fractionText.textContent = this.getFractionText(displayNumerator, displayDenominator);

        if (this.canSimplify()) {
            this.fractionDisplayPanel.classList.add('can-simplify');
            this.fractionDisplayPanel.classList.toggle('showing-simplified', this.showingSimplified);
        } else {
            this.fractionDisplayPanel.classList.remove('can-simplify', 'showing-simplified');
        }

        this.updateHint();
        this.visualizer.update(this.numerator, this.denominator);
    }

    getFractionText(n, d) {
        if (d === 1) return n === 1 ? 'One whole' : `${this.numberToWord(n)} wholes`;
        if (n === d) return 'One whole (all parts)';
        if (n > d) {
            const wholes = Math.floor(n / d);
            const remainder = n % d;
            if (remainder === 0) return wholes === 1 ? 'One whole' : `${this.numberToWord(wholes)} wholes`;
            return `${this.numberToWord(wholes)} and ${this.numberToWord(remainder)} ${this.getDenominatorWord(d, remainder)}`;
        }
        return `${this.numberToWord(n)} ${this.getDenominatorWord(d, n)}`;
    }

    numberToWord(num) {
        const words = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];
        return words[num] || num.toString();
    }

    getDenominatorWord(d, n) {
        const singular = { 2: 'half', 3: 'third', 4: 'fourth', 5: 'fifth', 6: 'sixth', 7: 'seventh', 8: 'eighth', 9: 'ninth', 10: 'tenth', 11: 'eleventh', 12: 'twelfth' };
        const plural = { 2: 'halves', 3: 'thirds', 4: 'fourths', 5: 'fifths', 6: 'sixths', 7: 'sevenths', 8: 'eighths', 9: 'ninths', 10: 'tenths', 11: 'elevenths', 12: 'twelfths' };
        return n === 1 ? (singular[d] || `/${d}`) : (plural[d] || `/${d}s`);
    }

    updateHint() {
        if (!this.hintText) return;

        let hint = '';
        if (this.showingSimplified && this.canSimplify()) {
            const simplified = this.getSimplifiedFraction();
            hint = `This is the simplified form! ${this.numerator}/${this.denominator} = ${simplified.numerator}/${simplified.denominator}. Click to see the original fraction.`;
        } else if (this.canSimplify()) {
            const simplified = this.getSimplifiedFraction();
            hint = `This fraction can be simplified! Click the fraction to see ${simplified.numerator}/${simplified.denominator}.`;
        } else if (this.numerator === this.denominator) {
            hint = 'When the numerator equals the denominator, you have one whole!';
        } else if (this.numerator > this.denominator) {
            hint = 'When the numerator is larger than the denominator, you have more than one whole. This is called an improper fraction!';
        } else if (this.numerator === 1) {
            hint = 'A fraction with 1 on top is called a unit fraction. It represents one equal part of the whole.';
        } else {
            hint = `The denominator (${this.denominator}) tells us how many equal parts make up the whole. The numerator (${this.numerator}) tells us how many of those parts we have!`;
        }
        this.hintText.innerHTML = `💡 <strong>Tip:</strong> ${hint}`;
    }

    animateUpdate(which) {
        const element = which === 'numerator' ? this.numeratorDisplay : this.denominatorDisplay;
        element.classList.add('updated');
        setTimeout(() => element.classList.remove('updated'), 300);
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.appManager = new AppManager();
});
