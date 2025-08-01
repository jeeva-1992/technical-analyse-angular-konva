import { OnInit } from '@angular/core';
import { ElementRef } from '@angular/core';
import {
  Component,
  AfterViewInit,
  NgZone,
  Renderer2,
  HostListener,
} from '@angular/core';
import Konva from 'konva';

@Component({
  selector: 'my-app',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
})
export class AppComponent implements AfterViewInit, OnInit {
  name = 'Angular';
  layer;
  tempLayer;
  stage;
  tempLine;
  isDrawing = false;
  startX = 0;
  startY = 0;

  sourceList = [
    {
      id: 's1',
      name: 's1',
      isExpand: false,
      children: [
        {
          id: 'ss1',
          name: 'ss1',
          isExpand: false,
          children: [
            {
              id: 'sss1',
              name: '1',
              children: [
                {
                  id: 'ssss1',
                  name: '1.1',
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: 's2',
      name: 's2',
      isExpand: false,
      children: [
        {
          id: 'ss2',
          name: 'ss2',
          isExpand: false,
          children: [
            {
              id: 'sss2',
              name: '2',
            },
          ],
        },
      ],
    },
  ];

  targetList = [
    {
      id: 't1',
      name: 't1',
      isExpand: true,
      children: [
        {
          id: 'tt1',
          name: 'tt1',
          isExpand: true,
          children: [
            {
              id: 'ttt1',
              name: '1',
            },
          ],
        },
      ],
    },
    {
      id: 't2',
      name: 't2',
      isExpand: true,
      children: [
        {
          id: 'tt2',
          name: 'tt2',
          isExpand: true,
          children: [
            {
              id: 'ttt2',
              name: '2',
            },
          ],
        },
      ],
    },
  ];
  mappings = [
    {
      leftId: 'sss2',
      rightId: ['ttt1'],
    },
    {
      leftId: 's1',
      rightId: ['ttt1', 'ttt2'],
    },
  ];

  mappings1 = [
    // {
    //   sourceSelectedField: {
    //     id: 'sss2',
    //   },
    //   targetSelectedFieldList: [
    //     {
    //       id: 't2',
    //     },
    //     {
    //       id: 'tt2',
    //     }
    //   ],
    //   iskey: true,
    // },
    // {
    //   sourceSelectedField: {
    //     id: 'sss1',
    //   },
    //   targetSelectedFieldList: [
    //     {
    //       id: 't1',
    //     },
    //     {
    //       id: 'tt1',
    //     }
    //   ],
    //   iskey: true,
    // }
  ];
  arrow: any;
  startId: any;

  @HostListener('window:resize', ['$event'])
  onResize(event: Event): void {
    this.createOrUpdateMappingLines();
  }

  constructor(
    // private konva: Konva
    private zone: NgZone,
    private renderer: Renderer2,
    private globalElement: ElementRef
  ) {}
  ngOnInit(): void {
    // this.globalElement.nativeElement.addEventListener(
    //   'dragstart',
    //   (event: DragEvent) => {
    //     event.dataTransfer.setDragImage(document.createElement('img'), 0, 0);
    //     if (event.dataTransfer) {
    //       event.dataTransfer.effectAllowed = 'all'; // Allows all operations
    //       // event.dataTransfer.effectAllowed = 'none';
    //     }
    //   }
    // );
    // this.globalElement.nativeElement.addEventListener('dragend', () => {
    //   this.endDrawing();
    // });
    // this.globalElement.nativeElement.addEventListener('drop', () => {
    //   this.endDrawing();
    // });
  }

  onScroll(evt) {
    //console.log("Scroll Event");
    this.createOrUpdateMappingLines();
  }

  initKonva() {
    this.stage = new Konva.Stage({
      container: 'container', // id of container <div>
      width: 800, // window.innerWidth,
      height: 500,
    });

    if (this.tempLayer) {
      this.tempLayer.destroy();
    }
    this.tempLayer = new Konva.Layer();
    this.stage.add(this.tempLayer);

    this.createOrUpdateMappingLines();
  }

  expandOrCollapse(event: MouseEvent, data) {
    event.stopPropagation();
    data.isExpand = !data.isExpand;
    setTimeout(() => {
      this.createOrUpdateMappingLines();
    }, 100);
  }

  createOrUpdateMappingLines() {
    // then create layer
    if (this.layer) {
      this.layer.destroy();
    }
    this.layer = new Konva.Layer();

    if (this.mappings1) {
      for (let leftData of this.mappings1) {
        for (let rightData of leftData.targetSelectedFieldList) {
          let line = this.createConnection(
            leftData.sourceSelectedField.id,
            rightData.id
          );
          if (line) {
            this.layer.add(line);
          }
        }
      }
    }

    if (this.stage && this.layer) {
      this.stage.add(this.layer);
    }
  }

  async ngAfterViewInit() {
    // first we need to create a stage
    this.initKonva();
    this.setupDotClickListeners();
    // Example usage
    // this.setExpandTrue(this.sourceList, 'ssss1');
  }

  createConnection(leftId, rightId) {
    let divIdLeft = 'div' + leftId;
    let divIdRight = 'div' + rightId;
    let div1 = document.getElementById(divIdLeft);
    let div2 = document.getElementById(divIdRight);

    if (!div1 || !div2) {
      // let newDivLId = leftId;
      // let newDivRId = rightId;
      // if (!div1) {
      //   newDivLId = this.findParentId(this.sourceList, leftId);
      // }

      // if (!div2) {
      //   newDivRId = this.findParentId(this.targetList, rightId);
      // }

      // if (!newDivLId && !newDivRId) {
      //   return undefined;
      // }

      // let line = this.createConnection(newDivLId, newDivRId);
      // if (line) {
      //   this.layer.add(line);
      // }

      return undefined;
    }
    const div1Rect = div1.getBoundingClientRect();
    const div2Rect = div2.getBoundingClientRect();
    let startX = div1Rect.x + div1Rect.width - 8;
    let startY = div1Rect.y + div1Rect.height / 2 - 5;
    let endX = div2Rect.x - 11;
    let endY = div2Rect.y + div2Rect.height / 2 - 5;

    let startPoint = {
      x: startX,
      y: startY,
    };

    let endPoint = {
      x: endX,
      y: endY,
    };

    // Create the initial Bezier curve
    let bezierCurve = new Konva.Shape({
      stroke: 'blue',
      strokeWidth: 1,
    });

    bezierCurve = this.updateBezierCurve(bezierCurve, startPoint, endPoint);

    let points = this.sampleBezierPoints(startPoint, endPoint);
    let arrowData = this.updatedArrowAngle(points);
    let x2 = arrowData.x2;
    let y2 = arrowData.y2;
    let angle = arrowData.angle;
    let arrow = this.createArrowByAngle(x2, y2, angle, 20, 'blue');
    this.layer.add(arrow);

    return bezierCurve;
  }

  // Function to compute the control points
  getControlPoints(startPoint, endPoint) {
    if (startPoint.x === endPoint.x || startPoint.y === endPoint.y) {
      // If rectangles are aligned horizontally or vertically, make the line straight
      return {
        cp1: { x: startPoint.x, y: startPoint.y },
        cp2: { x: endPoint.x, y: endPoint.y },
      };
    } else {
      // Otherwise, use bezier control points for a curved line
      return {
        cp1: { x: startPoint.x + 30, y: startPoint.y },
        cp2: { x: endPoint.x - 30, y: endPoint.y },
      };
    }
  }

  // Function to update the Bezier curve
  updateBezierCurve(bezierCurve, startPoint, endPoint) {
    const controlPoints = this.getControlPoints(startPoint, endPoint);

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

    bezierCurve?.getLayer()?.batchDraw();
    return bezierCurve;
  }

  findParentId(list, targetId, parentId?) {
    for (let item of list) {
      if (item.id === targetId) {
        return parentId;
      }
      if (item.children) {
        const result = this.findParentId(item.children, targetId, item.id);
        if (result) {
          return result;
        }
      }
    }
    return null;
  }

  manualConnection(event: MouseEvent, id) {
    event.stopPropagation();
    if (!this.isDrawing) {
      this.startId = id;
      this.startDrawing(event);
    } else {
      this.onDrop(event, id);
    }
  }

  setupDotClickListeners() {
    // const dotElements = document.querySelectorAll('.dotclass');
    // dotElements.forEach(dot => {
    //   dot.addEventListener('mousedown', this.startDrawing.bind(this));
    // });
    window.addEventListener('mousemove', this.updateLine.bind(this));
    // window.addEventListener('mouseup', this.endDrawing.bind(this));
  }

  // onDragStart(event, id) {
  //   this.startId = id;
  //   this.startDrawing(event);
  // }

  // onDrag(event,id){
  //   event.preventDefault(); // Prevent default behavior
  //   this.updateLine(event);
  // }

  // onDragOver(event,id) {
  //   event.preventDefault(); // Necessary to allow a drop
  // }

  // onDragEnter(event,id) {
  //   event.preventDefault();
  //   event.stopPropagation()
  //   console.log('dragenter',id);
  //   this.tempLine.stroke('green');
  //   this.arrow.fill('green');
  // }

  // onDragLeave(event,id) {
  //   event.preventDefault(); // Necessary to allow a drop
  //   event.stopPropagation()
  //   console.log('dragleave',id);
  //   this.tempLine.stroke('red');
  //   this.arrow.fill('red');
  // }

  onDrop(event, id) {
    event.preventDefault();
    this.endDrawing();

    //console.log(`Dropped from ${this.startId} to ${id}`);

    if (this.checkIfItIsAlreadyConnected(this.startId, id)) {
      alert('alredy connected');
      return;
    }

    this.mappings1.push({
      sourceSelectedField: {
        id: this.startId,
      },
      targetSelectedFieldList: [
        {
          id: id,
        },
      ],
      iskey: true,
    });

    let line = this.createConnection(this.startId, id);
    if (line) {
      this.layer.add(line);
    }
  }

  startDrawing(event) {
    this.isDrawing = true;
    this.startX = event.clientX;
    this.startY = event.clientY;
    let x2 = this.startX + 10;
    let y2 = this.startY;

    let startPoint = {
      x: this.startX,
      y: this.startY,
    };

    let endPoint = {
      x: x2,
      y: y2,
    };

    // Create the initial Bezier curve
    this.tempLine = new Konva.Shape({
      stroke: 'blue',
      strokeWidth: 1,
      dash: [3, 3],
    });

    this.tempLine = this.updateBezierCurve(this.tempLine, startPoint, endPoint);

    this.tempLayer.setZIndex(1);
    this.tempLayer.add(this.tempLine);

    var angle = Math.atan2(y2 - this.startY, x2 - this.startX);
    this.arrow = this.createArrowByAngle(x2 - 8, y2 + 8, angle, 20, 'blue');
    this.tempLayer.add(this.arrow);

    this.tempLayer.batchDraw();
  }

  updateLine(event) {
    if (!this.isDrawing) {
      return;
    }
    // console.log('entered');
    const endX = event.clientX - 25;
    const endY = event.clientY;

    let startPoint = {
      x: this.startX,
      y: this.startY,
    };

    let endPoint = {
      x: endX,
      y: endY,
    };

    this.tempLine = this.updateBezierCurve(this.tempLine, startPoint, endPoint);
    //this.tempLine.points([this.startX, this.startY, endX, endY]);
    let points = this.sampleBezierPoints(startPoint, endPoint);
    let arrowData = this.updatedArrowAngle(points);
    let x2 = arrowData.x2;
    let y2 = arrowData.y2;
    let angle = arrowData.angle;
    //var angle = Math.atan2(endY - this.startY, endX - this.startX);
    this.updateArrowByAngle(this.arrow, x2, y2, angle, 'blue');

    this.tempLayer.batchDraw();
  }

  updatedArrowAngle(points) {
    let lastPoint = points[points.length - 1];
    let lastPointBefore = points[points.length - 2];
    let x1 = lastPointBefore.x;
    let y1 = lastPointBefore.y;
    let x2 = lastPoint.x;
    let y2 = lastPoint.y;
    let angle = Math.atan2(y2 - y1, x2 - x1);
    let data = {
      x2: x2,
      y2: y2,
      angle: angle,
    };

    return data;
  }

  // Function to sample points along the Bezier curve
  sampleBezierPoints(startPoint, endPoint, numPoints = 100) {
    const controlPoints = this.getControlPoints(startPoint, endPoint);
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

  endDrawing() {
    // console.log('triggered');
    this.isDrawing = false;
    this.tempLine.destroy();
    this.arrow.destroy();
  }

  createArrowByAngle(x, y, angle, headlen, colour) {
    if (colour == undefined) colour = 'red';

    // Define the dimensions of the arrowhead
    const arrowheadLength = 4; // Length of the arrowhead

    var wedge = new Konva.RegularPolygon({
      x: x, // Use x2 and y2 as the center of the arrowhead
      y: y,
      sides: 3, // A triangle
      radius: arrowheadLength, // Set the radius as the length of the arrowhead
      fill: colour, // Use the desired fill color
      rotation: (angle * 180) / Math.PI + 90, // Rotate the triangle based on the angle
    });

    return wedge;
  }

  updateArrowByAngle(arrow, x, y, angle, colour) {
    // console.log(arrow);
    if (colour == undefined) colour = 'red';

    arrow?.setPosition({ x: x, y: y });
    arrow?.setRotation((angle * 180) / Math.PI + 90);
  }

  checkIfItIsAlreadyConnected(leftId, rightId) {
    const exists = this.mappings1.some(
      (item) =>
        item.sourceSelectedField.id === leftId &&
        item.targetSelectedFieldList.some((target) => target.id === rightId)
    );

    console.log('filteredData', exists);

    if (exists) {
      return true;
    } else {
      return false;
    }
  }

  setExpandTrue(sourceList, id: string): boolean {
    for (const source of sourceList) {
      if (source.id === id) {
        return true;
      }
      if (source.children) {
        const foundInChildren = this.setExpandTrue(source.children, id);
        if (foundInChildren) {
          source.isExpand = true;
          return true;
        }
      }
    }
    return false;
  }
}
