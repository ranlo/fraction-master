/**
 * Fraction Teaching App - Number Line Game
 * Gamelet #2: Number Line Estimation
 */

class NumberLineGame {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.svgWrapper = document.getElementById('number-line-svg-wrapper');
        this.targetDisplay = document.getElementById('target-fraction-display');
        this.scoreDisplay = document.getElementById('current-score');
        this.nextBtn = document.getElementById('next-round-btn');

        // State
        this.numerator = 1;
        this.denominator = 4;
        this.score = 0;
        this.isRoundOver = false;
        this.lastEstimate = null;

        // Constants
        this.SVG_WIDTH = 800;
        this.SVG_HEIGHT = 150;
        this.PADDING = 50;
        this.LINE_Y = 80;

        // Bindings
        this.handleLineClick = this.handleLineClick.bind(this);
        this.nextRound = this.nextRound.bind(this);

        this.init();
    }

    init() {
        this.nextBtn.addEventListener('click', this.nextRound);
        this.renderLine();
        this.nextRound();
    }

    nextRound() {
        this.generateRandomFraction();
        this.isRoundOver = false;
        this.lastEstimate = null;
        this.targetDisplay.textContent = `${this.numerator}/${this.denominator}`;
        this.nextBtn.textContent = 'Guess where it is!';
        this.nextBtn.disabled = true;
        this.renderLine();
    }

    generateRandomFraction() {
        // Denominator < 10, Numerator < Denominator
        this.denominator = Math.floor(Math.random() * 8) + 2; // 2 to 9
        this.numerator = Math.floor(Math.random() * (this.denominator - 1)) + 1; // 1 to d-1
    }

    renderLine() {
        const width = this.SVG_WIDTH;
        const height = this.SVG_HEIGHT;
        const startX = this.PADDING;
        const endX = width - this.PADDING;

        let html = `
            <svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="xMidYMid meet" id="number-line-svg">
                <!-- Clickable background area -->
                <rect x="0" y="0" width="${width}" height="${height}" fill="transparent" style="cursor: crosshair;" />
                
                <!-- Main Line -->
                <line x1="${startX}" y1="${this.LINE_Y}" x2="${endX}" y2="${this.LINE_Y}" class="nl-line" />
                
                <!-- End Ticks -->
                <line x1="${startX}" y1="${this.LINE_Y - 15}" x2="${startX}" y2="${this.LINE_Y + 15}" class="nl-tick" />
                <line x1="${endX}" y1="${this.LINE_Y - 15}" x2="${endX}" y2="${this.LINE_Y + 15}" class="nl-tick" />
                
                <!-- Labels -->
                <text x="${startX}" y="${this.LINE_Y + 40}" class="nl-label">0</text>
                <text x="${endX}" y="${this.LINE_Y + 40}" class="nl-label">1</text>
        `;

        if (this.lastEstimate !== null) {
            const estX = startX + this.lastEstimate * (endX - startX);
            const targetX = startX + (this.numerator / this.denominator) * (endX - startX);

            // Connection line if round over
            if (this.isRoundOver) {
                html += `<line x1="${estX}" y1="${this.LINE_Y}" x2="${targetX}" y2="${this.LINE_Y}" class="nl-feedback-line" />`;
            }

            // Estimate Marker (Amber)
            html += `<circle cx="${estX}" cy="${this.LINE_Y}" r="8" class="nl-estimate-marker" />`;

            // Correct Marker (Mint)
            if (this.isRoundOver) {
                html += `<circle cx="${targetX}" cy="${this.LINE_Y}" r="8" class="nl-correct-marker visible" />`;
            }
        }

        html += `</svg>`;
        this.svgWrapper.innerHTML = html;

        // Add event listener to the SVG itself
        const svg = document.getElementById('number-line-svg');
        svg.addEventListener('click', this.handleLineClick);
    }

    handleLineClick(e) {
        if (this.isRoundOver) return;

        const svg = document.getElementById('number-line-svg');
        const pt = svg.createSVGPoint();
        pt.x = e.clientX;
        pt.y = e.clientY;
        const cursorPoint = pt.matrixTransform(svg.getScreenCTM().inverse());

        const startX = this.PADDING;
        const endX = this.SVG_WIDTH - this.PADDING;

        // Calculate fraction based on x position
        let estimate = (cursorPoint.x - startX) / (endX - startX);
        estimate = Math.max(0, Math.min(1, estimate)); // Clamp

        this.lastEstimate = estimate;
        this.isRoundOver = true;
        this.calculatePoints();
        this.renderLine();

        this.nextBtn.disabled = false;
        this.nextBtn.textContent = 'Next Round';
    }

    calculatePoints() {
        const target = this.numerator / this.denominator;
        const diff = Math.abs(target - this.lastEstimate);

        let points = 0;
        if (diff < 0.01) points = 100;
        else if (diff < 0.05) points = 80;
        else if (diff < 0.10) points = 50;
        else if (diff < 0.20) points = 20;

        this.score += points;
        this.scoreDisplay.textContent = this.score;

        if (points > 0) {
            this.showPointsPopup(points);
        }
    }

    showPointsPopup(points) {
        const popup = document.createElement('div');
        popup.className = 'points-popup';
        popup.textContent = `+${points}`;
        popup.style.position = 'absolute';
        popup.style.left = '50%';
        popup.style.top = '40%';
        popup.style.color = '#10b981';
        this.container.appendChild(popup);

        setTimeout(() => popup.remove(), 1000);
    }
}
