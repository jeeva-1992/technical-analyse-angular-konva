import './style.css';

import Konva from 'konva';

// Create a Konva stage and layer
const stage = new Konva.Stage({
  container: 'app', // ID of the container DOM element
  width: window.innerWidth,
  height: window.innerHeight,
});

const layer = new Konva.Layer();
stage.add(layer);

// Define the positions and dimensions of the rectangles
const rect1 = {
  x: 50,
  y: 50,
  width: 100,
  height: 100,
};

const rect2 = {
  x: 300,
  y: 200,
  width: 100,
  height: 100,
};

const rect3 = {
  x: 200,
  y: 300,
  width: 50,
  height: 50,
};

// Create the first rectangle
const rectangle1 = new Konva.Rect({
  x: rect1.x,
  y: rect1.y,
  width: rect1.width,
  height: rect1.height,
  fill: 'blue',
  stroke: 'black',
  strokeWidth: 2,
  draggable: true,
});
layer.add(rectangle1);

// Create the second rectangle
const rectangle2 = new Konva.Rect({
  x: rect2.x,
  y: rect2.y,
  width: rect2.width,
  height: rect2.height,
  fill: 'green',
  stroke: 'black',
  strokeWidth: 2,
  draggable: true,
});
layer.add(rectangle2);

// Create the third rectangle (draggable)
const rectangle3 = new Konva.Rect({
  x: rect3.x,
  y: rect3.y,
  width: rect3.width,
  height: rect3.height,
  fill: 'orange',
  stroke: 'black',
  strokeWidth: 2,
  draggable: true,
});
layer.add(rectangle3);

// Function to compute the control points
function getControlPoints(startPoint, endPoint) {
  if (startPoint.x === endPoint.x || startPoint.y === endPoint.y) {
    // If rectangles are aligned horizontally or vertically, make the line straight
    return {
      cp1: { x: startPoint.x, y: startPoint.y },
      cp2: { x: endPoint.x, y: endPoint.y },
    };
  } else {
    // Otherwise, use bezier control points for a curved line
    return {
      cp1: { x: startPoint.x + 35, y: startPoint.y - 5 },
      cp2: { x: endPoint.x - 35, y: endPoint.y - 5 },
    };
  }
}

// Function to update the Bezier curve
function updateBezierCurve(bezierCurve, startPoint, endPoint) {
  const controlPoints = getControlPoints(startPoint, endPoint);

  bezierCurve.sceneFunc(function (context, shape) {
    context.beginPath();
    context.moveTo(startPoint.x, startPoint.y);
    context.bezierCurveTo(
      controlPoints.cp1.x,
      controlPoints.cp1.y,
      controlPoints.cp2.x,
      controlPoints.cp2.y,
      endPoint.x,
      endPoint.y
    );
    context.strokeShape(shape);
  });
  bezierCurve.getLayer().batchDraw();
}

// Function to sample points along the Bezier curve
function sampleBezierPoints(startPoint, endPoint, numPoints = 100) {
  const controlPoints = getControlPoints(startPoint, endPoint);
  const points = [];

  for (let t = 0; t <= 1; t += 1 / numPoints) {
    const x =
      (1 - t) ** 3 * startPoint.x +
      3 * (1 - t) ** 2 * t * controlPoints.cp1.x +
      3 * (1 - t) * t ** 2 * controlPoints.cp2.x +
      t ** 3 * endPoint.x;
    const y =
      (1 - t) ** 3 * startPoint.y +
      3 * (1 - t) ** 2 * t * controlPoints.cp1.y +
      3 * (1 - t) * t ** 2 * controlPoints.cp2.y +
      t ** 3 * endPoint.y;
    points.push({ x, y });
  }
  return points;
}

// Function to check if a point is inside a rectangle
function isPointInRect(point, rect) {
  return (
    point.x >= rect.x() &&
    point.x <= rect.x() + rect.width() &&
    point.y >= rect.y() &&
    point.y <= rect.y() + rect.height()
  );
}

// Create the initial Bezier curve
const bezierCurve = new Konva.Shape({
  stroke: 'red',
  strokeWidth: 2,
});
layer.add(bezierCurve);

// Initial update of the Bezier curve
updateBezierCurve(
  bezierCurve,
  {
    x: rectangle1.x() + rectangle1.width(),
    y: rectangle1.y() + rectangle1.height() / 2,
  },
  { x: rectangle2.x(), y: rectangle2.y() + rectangle2.height() / 2 }
);

// Function to handle drag events and update the Bezier curve
function onDragMove() {
  const startPoint = {
    x: rectangle1.x() + rectangle1.width(),
    y: rectangle1.y() + rectangle1.height() / 2,
  };
  const endPoint = {
    x: rectangle2.x(),
    y: rectangle2.y() + rectangle2.height() / 2,
  };
  updateBezierCurve(bezierCurve, startPoint, endPoint);

  // Check for intersection with the third rectangle
  const bezierPoints = sampleBezierPoints(startPoint, endPoint);
  let isIntersecting = false;

  for (const point of bezierPoints) {
    if (isPointInRect(point, rectangle3)) {
      isIntersecting = true;
      break;
    }
  }

  if (isIntersecting) {
    rectangle3.fill('red');
  } else {
    rectangle3.fill('orange');
  }

  // Calculate gap width and height between rectangle1 and rectangle2
  const gapWidth = Math.abs(
    rectangle2.x() - (rectangle1.x() + rectangle1.width())
  );
  const gapHeight = Math.abs(
    rectangle2.y() - (rectangle1.y() + rectangle1.height())
  );

  console.log('Gap Width:', gapWidth);
  console.log('Gap Height:', gapHeight);

  layer.batchDraw();
}

rectangle1.on('dragmove', onDragMove);
rectangle2.on('dragmove', onDragMove);
rectangle3.on('dragmove', onDragMove);

// Draw the initial state of the layer
layer.draw();
