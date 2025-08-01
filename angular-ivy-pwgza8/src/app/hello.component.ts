import { Component, Input, OnInit, AfterViewInit } from '@angular/core';
import Konva from 'konva';
import { TREE_CONSTANT } from './tree-constant';

interface IActivityDetails {
  ActivityRefNumber: string;
  ActivityType: string;
  DesignerSettings: {
    X: Number;
    Y: Number;
    width: Number;
    height: Number;
  };
  ID: Number | undefined;
  Name: string;
}
const defaultActivityDetails: IActivityDetails = {
  ActivityRefNumber: '',
  ActivityType: '',
  DesignerSettings: {
    X: 0,
    Y: 0,
    width: 0,
    height: 0,
  },
  ID: 0,
  Name: '',
};
class TreeNode {
  name: string;
  children: TreeNode[];
  activityDetails: IActivityDetails | undefined;
  static instanceCount = 1;
  constructor(
    name,
    children = [],
    activityDetails: IActivityDetails | undefined = undefined
  ) {
    this.name = name;
    this.children = children;
    this.activityDetails = activityDetails || defaultActivityDetails;
    TreeNode.instanceCount += 1;
  }
}
interface Positions {
  [layer: number]: { [nodeName: string]: number };
}
interface Coordinates {
  [layer: number]: { [nodeName: string]: [number, number] };
}
@Component({
  selector: 'app-hello',
  templateUrl: './hello.component.html',
  styleUrls: ['./hello.component.css'],
})
export class HelloComponent implements OnInit {
  private stage: Konva.Stage;
  private layer: Konva.Layer;
  tree: TreeNode;
  positions: Positions = {};
  coordinates = {};
  horizontalSpacing = 125;
  verticalSpacing = 100;
  padding = 100;
  leafNodes = [];

  constructor() {}

  ngOnInit(): void {
    this.tree = new TreeNode(TreeNode.instanceCount, []);
    this.calculate();
  }
  // Function to generate a random number within a specified range
  getRandomNumber(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  getNodeByName(node, name) {
    if (node.activityDetails.ActivityRefNumber == name) return node;
    for (let child of node.children) {
      let result = this.getNodeByName(child, name);
      if (result !== undefined) {
        return result;
      }
    }
    return undefined;
  }

  calculate() {
    this.initializeKonva();
    this.tree = TREE_CONSTANT;
    console.log('###################Calculation-Start#################');
    console.log('Tree', this.tree);
    const layers = this.assignLayers(this.tree);
    console.log('Layers:', layers);
    this.assignInitialPositions(this.tree);
    // console.log('Initial Positions:', this.positions);
    this.calculateBarycenters(this.tree, this.positions);
    console.log('After barycenter calculation', this.positions);
    this.coordinates = this.generateCoordinates(this.tree);
    console.log('Coordinates:', this.coordinates);
    console.log('###################Calculation-End#################');
    this.plotGraph(this.coordinates);
    console.log(this.tree);
  }

  addNode(node, name) {
    console.clear();
    let clickedNode = this.getNodeByName(node, name);
    clickedNode.children.push(new TreeNode(TreeNode.instanceCount));
    this.layer.destroyChildren();
    this.calculate();
  }

  assignLayers(
    node: TreeNode,
    layer: number = 0,
    layers: { [key: number]: string[] } = {}
  ): { [key: number]: string[] } {
    if (!(layer in layers)) {
      layers[layer] = [];
    }
    layers[layer].push(node.activityDetails.ActivityRefNumber);

    node.children.forEach((child) =>
      this.assignLayers(child, layer + 1, layers)
    );

    return layers;
  }

  assignInitialPositions(
    node: TreeNode,
    layer: number = 0,
    position: number[] = [0],
    childIndex: number | undefined = undefined
  ): void {
    const name = node.activityDetails.ActivityRefNumber;
    if (!(layer in this.positions)) {
      this.positions[layer] = {};
    }

    if (childIndex != undefined && childIndex == 0) position[0] -= 1; //to restrict adding position for first child to overcome extra spacing

    this.positions[layer][name] = position[0];
    console.log(`Name = ${name}, position = ${position[0]}`);

    position[0] += 1;
    node.children.forEach((child, index) =>
      this.assignInitialPositions(child, layer + 1, position, index)
    );
  }

  calculateBarycenters(
    node: TreeNode,
    positions: Positions,
    layer: number = 0
  ): number {
    if (node.children.length === 0) {
      return positions[layer][node.activityDetails.ActivityRefNumber];
    } else {
      const childrenPositions = node.children.map((child) =>
        this.calculateBarycenters(child, positions, layer + 1)
      );
      const barycenter =
        childrenPositions.reduce((a, b) => a + b, 0) / childrenPositions.length;
      positions[layer][node.activityDetails.ActivityRefNumber] = barycenter;
      return barycenter;
    }
  }

  generateCoordinates(
    node: TreeNode,
    layer: number = 0,
    coordinates: Coordinates = {}
  ): Coordinates {
    if (!(layer in coordinates)) {
      coordinates[layer] = {};
    }
    coordinates[layer][node.activityDetails.ActivityRefNumber] = [
      this.positions[layer][node.activityDetails.ActivityRefNumber],
      layer,
    ];

    node.children.forEach((child) =>
      this.generateCoordinates(child, layer + 1, coordinates)
    );

    return coordinates;
  }

  initializeKonva(): void {
    const width = window.innerWidth;
    const height = window.innerHeight;

    this.stage = new Konva.Stage({
      container: 'konva-container',
      width: width,
      height: height,
    });

    this.layer = new Konva.Layer();
    this.stage.add(this.layer);
  }

  plotGraph(coordinates: any): void {
    for (const layer in coordinates) {
      for (const [name, [x, y]] of Object.entries(coordinates[layer]) as [
        string,
        [number, number]
      ][]) {
        let currentNode = this.getNodeByName(this.tree, name);
        let nodeSettings = currentNode.activityDetails.DesignerSettings;
        // nodeSettings.X = x * this.horizontalSpacing + this.padding;
        // nodeSettings.Y = y * this.verticalSpacing + this.padding;
        nodeSettings.X = x;
        nodeSettings.Y = y;
        const circle = new Konva.Circle({
          x: x * this.horizontalSpacing + this.padding,
          y: y * this.verticalSpacing + this.padding, // Adjust vertical spacing as needed
          radius: 20,
          fill: 'blue',
          stroke: 'black',
          strokeWidth: 2,
        });

        const text = new Konva.Text({
          x: x * this.horizontalSpacing + this.padding - 10, // Center text horizontally
          y: y * this.verticalSpacing + this.padding - 10, // Center text vertically
          text: currentNode.activityDetails.Name,
          fontSize: 10,
          fontFamily: 'Calibri',
          fill: 'yellow',
        });

        this.layer.add(circle);
        circle.on('click', () => {
          this.addNode(this.tree, name);
        });
        circle.on('mouseenter', () => {
          circle.fill('yellow');
          this.layer.draw();
        });
        circle.on('mouseleave', () => {
          circle.fill('blue');
          this.layer.draw();
        });
        this.layer.add(text);
        this.drawLines(layer, x, y, name);
      }
    }
    // this.attachEndNode();
    this.layer.draw();
  }
  attachEndNode() {
    const xPoint = this.coordinates[0][1][0];
    const yPoint = Object.keys(this.coordinates).length + 1;
    const circle = new Konva.Circle({
      x: xPoint * this.horizontalSpacing + this.padding,
      y: yPoint * this.verticalSpacing + this.padding, // Adjust vertical spacing as needed
      radius: 20,
      fill: 'blue',
      stroke: 'black',
      strokeWidth: 2,
    });

    const text = new Konva.Text({
      x: xPoint * this.horizontalSpacing + this.padding - 10, // Center text horizontally
      y: yPoint * this.verticalSpacing + this.padding - 10, // Center text vertically
      text: 'End',
      fontSize: 10,
      fontFamily: 'Calibri',
      fill: 'white',
    });
    this.layer.add(circle);
    this.layer.add(text);

    let lastYOrd = 0;
    let maxLayer = yPoint - 2; //to start from botton layer
    for (let layer in this.coordinates) {
      let layerNodes = this.coordinates[maxLayer];
      lastYOrd =
        (yPoint - 1) * this.verticalSpacing + this.padding + 50 > lastYOrd
          ? (yPoint - 1) * this.verticalSpacing + this.padding + 50
          : lastYOrd;
      Object.entries(layerNodes).forEach((leaf) => {
        const currentNodeName = leaf[0];
        const currentNode = this.getNodeByName(this.tree, currentNodeName);
        const childrenLength = currentNode.children.length;
        if (childrenLength == 0) {
          //to check leaf node
          const leafX = leaf[1][0]; //x-ord
          const leafY = leaf[1][1]; //y-ord
          const siblings = this.findSiblings(
            this.tree,
            currentNodeName, //node name
            this.tree.children
          ).filter(
            (x) => x.activityDetails.ActivityRefNumber != currentNodeName
          ); //siblings other than current leaf
          if (siblings.length > 0) {
            const siblingCoords = [];
            let isAllSiblingsLeaf = true; //indicates if all the siblings are leaf node
            Object.entries(layerNodes).forEach((sibling) => {
              const siblingName = sibling[0]; //push only related siblings, write condition based on this
              for (let i of siblings) {
                if (i.activityDetails.ActivityRefNumber == siblingName) {
                  siblingCoords.push(sibling[1][0]);
                }
                if (i.children.length) {
                  isAllSiblingsLeaf = false;
                }
              }
            });
            siblingCoords.push(leafX);
            const siblingsJunction =
              siblingCoords.reduce((a, b) => a + b, 0) / siblingCoords.length;
            let yCut = 0;
            if (isAllSiblingsLeaf) {
              yCut = leafY * this.verticalSpacing + this.padding + 50;
            } else if (maxLayer == 1 && !isAllSiblingsLeaf) {
              console.log(leaf[0] + ' is first layer leaf');
              yCut = lastYOrd - 50;
            } else {
              yCut = lastYOrd;
            }
            console.log(
              `node=>${currentNodeName},siblingCoords=>${siblingCoords}, jn=>${siblingsJunction}, yCut=>${yCut}`
            );
            const line = new Konva.Line({
              points: [
                leafX * this.horizontalSpacing + this.padding,
                leafY * this.verticalSpacing + this.padding,

                leafX * this.horizontalSpacing + this.padding,
                yCut,

                siblingsJunction * this.horizontalSpacing + this.padding,
                yCut,

                siblingsJunction * this.horizontalSpacing + this.padding,
                (yPoint - 1) * this.verticalSpacing + this.padding,

                xPoint * this.horizontalSpacing + this.padding,
                (yPoint - 1) * this.verticalSpacing + this.padding,

                xPoint * this.horizontalSpacing + this.padding,
                yPoint * this.verticalSpacing + this.padding,
              ],
              stroke: 'black',
              strokeWidth: 3,
            });
            this.layer.add(line);
          } else {
            const line = new Konva.Line({
              points: [
                leafX * this.horizontalSpacing + this.padding,
                leafY * this.verticalSpacing + this.padding,

                leafX * this.horizontalSpacing + this.padding,
                (yPoint - 1) * this.verticalSpacing + this.padding,

                xPoint * this.horizontalSpacing + this.padding,
                (yPoint - 1) * this.verticalSpacing + this.padding,

                xPoint * this.horizontalSpacing + this.padding,
                yPoint * this.verticalSpacing + this.padding,
              ],
              stroke: 'black',
              strokeWidth: 3,
            });
            this.layer.add(line);
          }
        }
      });
      maxLayer -= 1;
    }
  }

  findAllLeafNodes(node: TreeNode) {
    if (node.children.length > 0) {
      node.children.forEach((child) => {
        this.findAllLeafNodes(child);
      });
    } else {
      this.leafNodes.push(node.activityDetails.ActivityRefNumber);
    }
  }

  findSiblings(node, name, childrens) {
    if (node.activityDetails.ActivityRefNumber == name) {
      return childrens;
    }
    for (let child of node.children) {
      let result = this.findSiblings(child, name, node.children);
      if (result !== undefined) {
        return result;
      }
    }
    return undefined;
  }

  findParentNode(node, name) {
    if (
      node.children.find(
        (child) => child.activityDetails.ActivityRefNumber == name
      )
    ) {
      return node; //returning parent node
    }
    for (let child of node.children) {
      let result = this.findParentNode(child, name);
      if (result !== undefined) {
        return result;
      }
    }
    return undefined;
  }

  getNodeDepth(node, depth = 0) {
    if (node.children.length) {
      depth += 1;
      node.children.forEach((child) => {
        this.getNodeDepth(child, depth);
      });
    }
    return depth;
  }

  drawLines(index, pointX, pointY, parentName) {
    let currentNode = this.getNodeByName(this.tree, parentName);
    const layer = this.coordinates[Number(index) + 1];
    if (!layer) return;
    for (const [name, [x, y]] of Object.entries(layer) as [
      string,
      [number, number]
    ][]) {
      currentNode.children.forEach((child) => {
        if (child.activityDetails.ActivityRefNumber == name) {
          const line = new Konva.Line({
            points: [
              pointX * this.horizontalSpacing + this.padding,
              pointY * this.verticalSpacing + this.padding,
              pointX * this.horizontalSpacing + this.padding,
              pointY * this.verticalSpacing + this.padding + 50,
              x * this.horizontalSpacing + this.padding,
              pointY * this.verticalSpacing + this.padding + 50,
              x * this.horizontalSpacing + this.padding,
              y * this.verticalSpacing + this.padding,
            ],
            stroke: 'black',
            strokeWidth: 3,
          });
          this.layer.add(line);
        }
      });
    }
  }
}
