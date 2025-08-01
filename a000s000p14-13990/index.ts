import './style.css';

import Konva from 'konva';

const stage = new Konva.Stage({
  container: 'container',
  width: window.innerWidth,
  height: window.innerHeight
});

const layer = new Konva.Layer();
stage.add(layer);

// Create rectangles
const rect1 = new Konva.Rect({
  x: 50,
  y: 50,
  width: 100,
  height: 100,
  fill: 'red',
  draggable: true
});

const rect2 = new Konva.Rect({
  x: 200,
  y: 100,
  width: 100,
  height: 100,
  fill: 'green',
  draggable: true
});

const rect3 = new Konva.Rect({
  x: 350,
  y: 150,
  width: 100,
  height: 100,
  fill: 'blue',
  draggable: true
});

layer.add(rect1, rect2, rect3);
layer.draw();

let selectedRects = [];
let copiedRects = [];

// Function to copy selected rectangles
function copySelected() {
  copiedRects = selectedRects.map(rect => rect.clone());
}

// Function to paste copied rectangles at mouse position
// function pasteCopied(mousePos) {
//   if (copiedRects.length > 0) {
//     copiedRects.forEach((rect, index) => {
//       const newRect = rect.clone({
//         x: mousePos.x + rect.x() - copiedRects[0].x(),
//         y: mousePos.y + rect.y() - copiedRects[0].y()
//       });
//       layer.add(newRect);
//       newRect.draggable(true);
//     });
//     layer.draw();
//   }
// }

 // Function to paste copied rectangles at mouse position
 function pasteCopied(mousePos) {
  if (copiedRects.length > 0) {
    // Find the leftmost rectangle
    const leftMostRect = copiedRects.reduce((leftMost, rect) => {
      return rect.x() < leftMost.x() ? rect : leftMost;
    }, copiedRects[0]);

    copiedRects.forEach(rect => {
      const newRect = rect.clone({
        x: mousePos.x + rect.x() - leftMostRect.x(),
        y: mousePos.y + rect.y() - leftMostRect.y()
      });
      layer.add(newRect);
      newRect.draggable(true);
    });
    layer.draw();
  }
}

// Select rectangles with a click
stage.on('click', (e) => {
  if (e.target === stage) {
    selectedRects.forEach(rect => {
      rect.stroke(null);
      rect.strokeWidth(0);
    });
    selectedRects = [];
  } else {
    if (!selectedRects.includes(e.target)) {
      selectedRects.push(e.target);
      e.target.stroke('black');
      e.target.strokeWidth(2);
    } else {
      selectedRects = selectedRects.filter(rect => rect !== e.target);
      e.target.stroke(null);
    }
  }
  layer.draw();
});

// Handle keyboard shortcuts
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey && e.key === 'c') {
    copySelected();
  }
  else if (e.ctrlKey && e.key === 'v') {
    const mousePos = stage.getPointerPosition();
    pasteCopied(mousePos);
  }
});

// // Handle paste with mouse position
// stage.on('contentMouseup', (e) => {
//   console.log('callled',e.evt.ctr)
//   if (e.ctrlKey && e.key === 'v') {
//     const mousePos = stage.getPointerPosition();
//     pasteCopied(mousePos);
//   }
// });