/**
 * Visualizer Module
 * Handles SVG rendering for circle and square fraction visualizations
 */

class Visualizer {
    constructor() {
        this.circleContainer = document.getElementById('circle-container');
        this.squareContainer = document.getElementById('square-container');

        // SVG dimensions
        this.size = 220;
        this.padding = 10;
        this.center = this.size / 2;
        this.radius = (this.size - this.padding * 2) / 2;
    }

    /**
     * Update both visualizations with new fraction values
     * @param {number} numerator - The numerator (parts shaded)
     * @param {number} denominator - The denominator (total parts)
     */
    update(numerator, denominator) {
        this.renderCircle(numerator, denominator);
        this.renderSquare(numerator, denominator);
    }

    /**
     * Render the circle (pie chart) visualization
     * @param {number} numerator
     * @param {number} denominator
     */
    renderCircle(numerator, denominator) {
        const svg = this.createSVG();

        if (denominator === 1) {
            // Special case: whole circle
            const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            circle.setAttribute('cx', this.center);
            circle.setAttribute('cy', this.center);
            circle.setAttribute('r', this.radius);
            circle.setAttribute('class', numerator >= 1 ? 'shape-shaded shape-stroke' : 'shape-unshaded shape-stroke');
            svg.appendChild(circle);
        } else {
            // Draw sectors
            const anglePerSector = (2 * Math.PI) / denominator;

            for (let i = 0; i < denominator; i++) {
                const startAngle = i * anglePerSector - Math.PI / 2; // Start from top
                const endAngle = (i + 1) * anglePerSector - Math.PI / 2;

                const sector = this.createSector(
                    this.center,
                    this.center,
                    this.radius,
                    startAngle,
                    endAngle,
                    i < numerator
                );
                svg.appendChild(sector);
            }

            // Add dividing lines for clarity
            for (let i = 0; i < denominator; i++) {
                const angle = i * anglePerSector - Math.PI / 2;
                const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
                line.setAttribute('x1', this.center);
                line.setAttribute('y1', this.center);
                line.setAttribute('x2', this.center + this.radius * Math.cos(angle));
                line.setAttribute('y2', this.center + this.radius * Math.sin(angle));
                line.setAttribute('stroke', '#4f46e5');
                line.setAttribute('stroke-width', '2');
                svg.appendChild(line);
            }

            // Add center circle for polish
            const centerDot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            centerDot.setAttribute('cx', this.center);
            centerDot.setAttribute('cy', this.center);
            centerDot.setAttribute('r', 4);
            centerDot.setAttribute('fill', '#4f46e5');
            svg.appendChild(centerDot);
        }

        // Add outer border
        const border = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        border.setAttribute('cx', this.center);
        border.setAttribute('cy', this.center);
        border.setAttribute('r', this.radius);
        border.setAttribute('fill', 'none');
        border.setAttribute('stroke', '#4f46e5');
        border.setAttribute('stroke-width', '3');
        svg.appendChild(border);

        this.circleContainer.innerHTML = '';
        this.circleContainer.appendChild(svg);
    }

    /**
     * Create a pie sector path
     * @param {number} cx - Center X
     * @param {number} cy - Center Y
     * @param {number} r - Radius
     * @param {number} startAngle - Start angle in radians
     * @param {number} endAngle - End angle in radians
     * @param {boolean} isShaded - Whether this sector should be shaded
     * @returns {SVGPathElement}
     */
    createSector(cx, cy, r, startAngle, endAngle, isShaded) {
        const x1 = cx + r * Math.cos(startAngle);
        const y1 = cy + r * Math.sin(startAngle);
        const x2 = cx + r * Math.cos(endAngle);
        const y2 = cy + r * Math.sin(endAngle);

        const largeArcFlag = endAngle - startAngle > Math.PI ? 1 : 0;

        const d = [
            `M ${cx} ${cy}`,
            `L ${x1} ${y1}`,
            `A ${r} ${r} 0 ${largeArcFlag} 1 ${x2} ${y2}`,
            'Z'
        ].join(' ');

        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', d);
        path.setAttribute('class', isShaded ? 'shape-shaded' : 'shape-unshaded');

        return path;
    }

    /**
     * Render the square (grid) visualization
     * @param {number} numerator
     * @param {number} denominator
     */
    renderSquare(numerator, denominator) {
        const svg = this.createSVG();
        const squareSize = this.size - this.padding * 2;
        const startX = this.padding;
        const startY = this.padding;

        // Calculate optimal grid layout
        const { cols, rows } = this.calculateGrid(denominator);
        const cellWidth = squareSize / cols;
        const cellHeight = squareSize / rows;

        // Draw grid cells
        let cellIndex = 0;
        for (let row = 0; row < rows; row++) {
            for (let col = 0; col < cols; col++) {
                if (cellIndex >= denominator) break;

                const x = startX + col * cellWidth;
                const y = startY + row * cellHeight;
                const isShaded = cellIndex < numerator;

                const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
                rect.setAttribute('x', x);
                rect.setAttribute('y', y);
                rect.setAttribute('width', cellWidth);
                rect.setAttribute('height', cellHeight);
                rect.setAttribute('class', isShaded ? 'shape-shaded shape-stroke' : 'shape-unshaded shape-stroke');
                svg.appendChild(rect);

                cellIndex++;
            }
        }

        // Add outer border
        const border = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        border.setAttribute('x', startX);
        border.setAttribute('y', startY);
        border.setAttribute('width', squareSize);
        border.setAttribute('height', squareSize);
        border.setAttribute('fill', 'none');
        border.setAttribute('stroke', '#4f46e5');
        border.setAttribute('stroke-width', '3');
        svg.appendChild(border);

        this.squareContainer.innerHTML = '';
        this.squareContainer.appendChild(svg);
    }

    /**
     * Calculate optimal grid dimensions for a given denominator
     * @param {number} denominator
     * @returns {{cols: number, rows: number}}
     */
    calculateGrid(denominator) {
        // Try to find a grid that's as square as possible
        const sqrt = Math.sqrt(denominator);

        // Check if it's a perfect square
        if (Number.isInteger(sqrt)) {
            return { cols: sqrt, rows: sqrt };
        }

        // Find the best rectangular layout
        let bestCols = denominator;
        let bestRows = 1;
        let bestDiff = denominator - 1;

        for (let cols = 1; cols <= denominator; cols++) {
            if (denominator % cols === 0) {
                const rows = denominator / cols;
                const diff = Math.abs(cols - rows);
                if (diff < bestDiff) {
                    bestDiff = diff;
                    bestCols = cols;
                    bestRows = rows;
                }
            }
        }

        // For numbers that don't factor nicely, use rows
        // This handles cases like 7, 11 (primes)
        if (bestRows === 1 && denominator > 4) {
            // Try to fit into a reasonable grid
            const targetCols = Math.ceil(Math.sqrt(denominator));
            const targetRows = Math.ceil(denominator / targetCols);
            return { cols: targetCols, rows: targetRows };
        }

        // Prefer wider than taller
        if (bestRows > bestCols) {
            return { cols: bestRows, rows: bestCols };
        }

        return { cols: bestCols, rows: bestRows };
    }

    /**
     * Create an SVG element with proper attributes
     * @returns {SVGSVGElement}
     */
    createSVG() {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('viewBox', `0 0 ${this.size} ${this.size}`);
        svg.setAttribute('width', this.size);
        svg.setAttribute('height', this.size);
        return svg;
    }
}

// Export for use in app.js
window.Visualizer = Visualizer;
