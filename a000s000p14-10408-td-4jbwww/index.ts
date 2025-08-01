import './style.css';

import Konva from 'konva';

const stage = new Konva.Stage({
  container: 'container',
  width: 800,
  height: 600,
});

const layer = new Konva.Layer();
stage.add(layer);

const rect = new Konva.Rect({
  x: 50,
  y: 50,
  width: 100,
  height: 100,
  fill: 'red',
  draggable: true,
});
layer.add(rect);
layer.draw();

const contextMenu = document.getElementById('context-menu');

// Hide context menu on click anywhere else
document.addEventListener('click', () => {
  contextMenu.style.display = 'none';
});

// Show context menu on right-click
stage.on('contextmenu', (e) => {
  e.evt.preventDefault();

  if (e.target === stage) {
    // If clicked on stage, not on any shape
    //return;
  }

  const mousePos = stage.getPointerPosition();
  contextMenu.style.display = 'block';
  contextMenu.style.left = `${mousePos.x}px`;
  contextMenu.style.top = `${mousePos.y}px`;
});

// Add event listeners to context menu items
const menuItems = document.querySelectorAll('.context-menu-item');
menuItems.forEach((item) => {
  item.addEventListener('click', (e) => {
    alert(e.target.innerText);
    contextMenu.style.display = 'none';
  });
});
