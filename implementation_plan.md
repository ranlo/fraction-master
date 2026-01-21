# Fraction Teaching App - Implementation Plan

This plan outlines the creation of "Gamelet #1", which teaches the basic concept of fractions (parts of a whole) to 4th graders using interactive levers and visualizations.

## User Review Required

> [!IMPORTANT]
> **Lever Interaction**: The user requested "levers". I am proposing using stylized `<input type="range">` elements with premium CSS styling to mimic a physical lever feel.
> **Shading vs. Replication**: I interpret "changing the denominator will 'replicate' the shaded part" as dividing the whole into more equal parts, while the numerator determines how many of those parts are shaded.

## Proposed Changes

### Core Architecture
The app will be built using Vanilla HTML, CSS, and Javascript to ensure simplicity and fast loading, while maintaining a premium feel through custom styling and transitions.

#### [NEW] [index.html](file:///Users/rlocar/Projects/teach_fractions/index.html)
- Main structure with a container for the gamelet.
- Sections for the controls (levers), fraction display, and visualizations (circle/square).

#### [NEW] [style.css](file:///Users/rlocar/Projects/teach_fractions/style.css)
- Modern, vibrant color palette (e.g., Indigo, Amber, Mint).
- "Glassmorphism" effects for panels.
- Custom styling for range inputs to look like "levers".
- Responsive layout using CSS Grid/Flexbox.

#### [NEW] [app.js](file:///Users/rlocar/Projects/teach_fractions/app.js)
- State management for `numerator` and `denominator`.
- Event listeners for lever changes.
- Rendering logic for the fraction text and shapes.

---

### Visualization Component

#### [NEW] [Visualizer.js](file:///Users/rlocar/Projects/teach_fractions/Visualizer.js)
- Class or module responsible for drawing the Circle and Square.
- Uses SVG for crisp, scalable visualizations.
- **Circle**: Divided into `denominator` equal sectors, with `numerator` sectors shaded.
- **Square**: Divided into `denominator` equal rectangles (or a grid), with `numerator` parts shaded.

---

### UI Components

#### [NEW] [Lever.js](file:///Users/rlocar/Projects/teach_fractions/Lever.js) (Optional helper)
- Logic to handle the 1-12 range constraints and labels.

## Verification Plan

### Automated Tests (Future)
- Unit tests for fraction calculations.
- UI state checks (e.g., ensuring denominator is always >= 1).

### Manual Verification
- Move Denominator lever to 4, Numerator to 1: Verify 1/4 of circle and square are shaded.
- Move Denominator to 8: Verify the whole is now split into 8 parts, with the original shaded area subdivided (replicated).
- Verify the fraction display updates in real-time.
- Check on mobile devices for lever touch targets.
