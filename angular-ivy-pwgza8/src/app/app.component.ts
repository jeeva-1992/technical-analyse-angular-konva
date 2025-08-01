import { Component, OnInit, VERSION } from '@angular/core';
import Konva from 'konva';

class TreeNode {
  name: string;
  children: any;
  x: any;
  y: any;
  static instanceCount = 0;
  constructor(name, children = [], x = 0) {
    this.name = name;
    this.children = children;
    this.x = x;
    this.y = 0;
    TreeNode.instanceCount += 1;
  }
  getMinX() {
    if (this.children.length === 0) {
      return this.x;
    }
    return Math.min(...this.children.map((child) => child.x), this.x);
  }
  getMaxX() {
    if (this.children.length === 0) {
      return this.x;
    }
    return Math.max(...this.children.map((child) => child.x), this.x);
  }
}

@Component({
  selector: 'my-app',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
})
export class AppComponent implements OnInit {
  stage: any;
  layer: any;
  horizontalSpacing: number;
  verticalSpacing: number;
  treeData: TreeNode;
  levels: any = [];
  maxNodeId: number = 0;
  allCoordinates: any = [];
  constructor() {}

  ngOnInit() {
    this.horizontalSpacing = 150;
    this.verticalSpacing = 120;
    this.treeData = new TreeNode('Root');
    this.createCanvas();
  }
  createCanvas() {
    const layoutTree = this.calculateTreeLayout(this.treeData);
    localStorage.setItem('lastTreeData', JSON.stringify(this.treeData));
    this.stage = new Konva.Stage({
      container: 'container',
      width: window.innerWidth,
      height: window.innerHeight,
    });

    this.layer = new Konva.Layer();
    this.stage.add(this.layer);

    this.drawTree(layoutTree);
    this.layer.draw();
  }

  getMaxDepth(node, depth = 0) {
    if (!node.children.length) {
      return depth + 1;
    }
    return Math.max(
      ...node.children.map((child) => this.getMaxDepth(child, depth + 1))
    );
  }

  findFirstMinX(count, siblings, currentIndex) {
    if (siblings[currentIndex]?.children.length) {
      return [siblings[currentIndex].getMinX(), count];
    } else {
      count += 1;
      let result = this.findFirstMinX(count, siblings, currentIndex + 1)[0];
      if (result !== undefined) {
        return [result, count];
      }
    }
    return [siblings[currentIndex].getMinX(), count];
  }
  findSiblings(node, name, childrens) {
    if (node.name == name) {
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
  moveRightOneStep(max, siblings, currentIndex) {
    // for middle empty children scenario it executes to move all the nodes right to it
    const rightNodes = siblings.slice(currentIndex + 1);
    rightNodes.forEach((node) => {
      if (node.children) {
        node.children.forEach((child) => {
          child.x = max + this.horizontalSpacing;
          max += this.horizontalSpacing;
        });
      }
    });
  }

  drawTree(node) {
    const circle = new Konva.Circle({
      x: this.stage.width() / 4 + node.x,
      y: node.y + 25,
      radius: 25,
      fill: 'red',
      stroke: 'black',
      strokeWidth: 3,
    });

    const text = new Konva.Text({
      x: this.stage.width() / 4 + node.x - 15,
      y: node.y + 15,
      text: node.name,
      fontSize: 15,
      fill: 'black',
    });

    this.layer.add(circle);
    circle.on('click', () => {
      this.addNode(node);
    });
    circle.on('mouseenter', () => {
      circle.fill('yellow');
      this.layer.draw();
    });
    circle.on('mouseleave', () => {
      circle.fill('red');
      this.layer.draw();
    });
    this.layer.add(text);

    node.children.forEach((child) => {
      const lineXPrefix = this.stage.width() / 4;
      const lineYPrefix = 25;
      //120,30
      //120,40 - X same as above, y+10
      //20,40 - X same as below, y same as above
      //20,110
      const line = new Konva.Line({
        points: [
          lineXPrefix + node.x,
          node.y + lineYPrefix,

          lineXPrefix + node.x,
          node.y + lineYPrefix + 50,
          lineXPrefix + child.x,
          node.y + lineYPrefix + 50,

          lineXPrefix + child.x,
          child.y + lineYPrefix,
        ],
        stroke: 'black',
        strokeWidth: 3,
      });

      this.layer.add(line);
      this.drawTree(child);
    });
  }

  addNode(node) {
    node.children.push(new TreeNode(TreeNode.instanceCount));
    this.layer.destroyChildren();
    this.createCanvas();
    console.log(this.treeData);
  }

  redraw() {
    this.layer.destroyChildren();
    this.createCanvas();
  }

  alignNodes(node) {
    const siblings = this.findSiblings(
      this.treeData,
      node.name,
      this.treeData.children
    );
    const siblingCount = siblings.length;
    const currentIndex = siblings.findIndex((x) => x.name == node.name);
    if (node.children.length) {
      node.children.forEach((child) => {
        this.alignNodes(child);
      }); //first it will center the child nodes and coming back to parent

      // Calculate the minimum and maximum x positions of the children
      const minX = Math.min(...node.children.map((child) => child.x));
      const maxX = Math.max(...node.children.map((child) => child.x));

      // Center the current node between its children
      node.x = (minX + maxX) / 2;
    } else {
      //it comes here for both last level nodes and intermediate level nodes having no children
      if (siblings.some((child) => child.children.length > 0)) {
        // to skip the last node having no children
        if (currentIndex == 0) {
          //first element
          let [minX, emptyNodes] = this.findFirstMinX(
            1,
            siblings,
            currentIndex + 1
          );
          if (minX != 0) node.x = minX - emptyNodes * this.horizontalSpacing;
        } else if (currentIndex != siblingCount - 1) {
          //middle element
          const maxX = siblings[currentIndex - 1].getMaxX();
          node.x = maxX + this.horizontalSpacing;
          this.moveRightOneStep(node.x, siblings, currentIndex);
        } else {
          //last element
          const maxX = siblings[currentIndex - 1].getMaxX();
          node.x = maxX + this.horizontalSpacing;
        }
      } else if (currentIndex > 0) {
        //siblings also don't have children, to prevent inserting node as 0,0
        const maxX = siblings[currentIndex - 1].getMaxX();
        siblings[currentIndex].children.forEach((child) => {
          child.x = child.x + maxX + this.horizontalSpacing;
        });
      } else if (currentIndex == 0 && siblingCount == 1) {
        //first added node in last level
        const lastTreeData = JSON.parse(localStorage.getItem('lastTreeData'));
        const parentNode = this.findParentNode(this.treeData, node.name);
        const lastParentNode = this.getNodeByName(
          lastTreeData,
          parentNode.name
        );
        node.x = lastParentNode.x;
      }
    }
  }

  findParentNode(node, name) {
    if (node.children.find((child) => child.name == name)) {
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

  traverse(node, depth = 0) {
    this.levels[depth].push(node);
    node.children.forEach((child) => this.traverse(child, depth + 1));
  }

  traverse1(node, depth = 0) {
    this.allCoordinates[depth].push(node.x);
    node.children.forEach((child) => this.traverse1(child, depth + 1));
  }

  calculateTreeLayout(root) {
    const maxDepth = this.getMaxDepth(root);
    this.levels = Array.from({ length: maxDepth }, () => []); //[ [],[],[] ]

    this.traverse(root);
    // Calculate initial positions
    this.levels.forEach((level, depth) => {
      level.forEach((node, index) => {
        node.x = index * this.horizontalSpacing;
        node.y = depth * this.verticalSpacing;
      });
    });
    console.log(this.levels);
    // Center nodes horizontally based on their children
    this.alignNodes(root);
    this.adjustSiblings();
    this.adjustVerticalOverlapping();

    return root;
  }

  adjustSiblings() {
    //To adjust the spacing between the siblings
    const maxDepth = this.getMaxDepth(this.treeData);
    this.levels = Array.from({ length: maxDepth }, () => []); //[ [],[],[] ]

    this.traverse(this.treeData);
    this.levels.reverse(); //to traverse from bottom to up
    // const rootX = this.treeData.x;
    let recursiveFlag = false;
    this.levels.forEach((level) => {
      for (let x = 0; x < level.length - 1; x++) {
        const currentElement = level[x];
        const nextElement = level[x + 1];
        const distance = Math.abs(nextElement.x - currentElement.x);
        if (distance == 0) {
          recursiveFlag = true;
          console.log(
            `Overlapped! : Current Element - ${currentElement.name}:${currentElement.x}, next Element - ${nextElement.name}:${nextElement.x}`
          );
          if (level[x + 1].children.length > 0) {
            level[x + 1].children.forEach((child) => {
              child.x = child.x + this.horizontalSpacing;
            });
          } else {
            level[x + 1].x = level[x + 1].x + this.horizontalSpacing;
          }
          console.log(
            `After fix -  Current Element - ${currentElement.name}:${
              level[x].x
            }, next Element - ${nextElement.name}:${level[x + 1].x}`
          );
        } else if (distance < this.horizontalSpacing) {
          recursiveFlag = true;
          const remainingDistance = this.horizontalSpacing - distance;
          console.log(
            `Current Element - ${currentElement.name}:${currentElement.x}, next Element - ${nextElement.name}:${nextElement.x}, distance between each is ${distance}`
          );
          if (level[x + 1].children.length > 0) {
            level[x + 1].children.forEach((child) => {
              child.x = child.x + remainingDistance;
            });
          } else {
            level[x + 1].x = level[x + 1].x + remainingDistance;
          }
        }
      }
    });

    try {
      if (recursiveFlag) {
        console.log('called');
        this.centerParentNodes(this.treeData);
        this.adjustSiblings();
      }
    } catch (error) {
      if (error instanceof RangeError) {
        console.error('Maximum call stack size exceeded.');
      } else {
        console.log(error);
      }
    }
  }

  adjustVerticalOverlapping() {
    this.updateCoordinates(this.treeData);
    console.log(this.allCoordinates);

    for (let i = 0; i < this.allCoordinates.length - 1; i++) {
      //rows
      for (let j = 0; j < this.allCoordinates[i].length; j++) {
        //columns
        const currentElement = this.allCoordinates[i][j];
        for (let k = i + 1; k < this.allCoordinates.length; k++) {
          //child rows
          const childElement = this.allCoordinates[k][j];
          if (
            currentElement == childElement &&
            !this.isChildren(currentElement, i, j, k)
          ) {
            this.levels[i][j].x -= 150;
          }
        }
      }
    }
    this.centerParentNodes(this.treeData);
    console.log(this.levels);
  }

  isChildren(pos, row, col, childrow) {
    let isChild = false;
    this.levels[row][col].children.forEach((child) => {
      if (child.x == pos) {
        isChild = true;
      }
    });
    return isChild ? true : false;
  }

  updateCoordinates(root) {
    this.allCoordinates = Array.from({ length: this.levels.length }, () => []); //[ [],[],[] ]
    this.levels.reverse();
    this.traverse1(root);
  }

  centerParentNodes(node) {
    if (node.children.length) {
      node.children.forEach((child) => {
        this.centerParentNodes(child);
      }); //first it will center the child nodes and coming back to parent

      // Calculate the minimum and maximum x positions of the children
      const minX = Math.min(...node.children.map((child) => child.x));
      const maxX = Math.max(...node.children.map((child) => child.x));

      // Center the current node between its children
      node.x = (minX + maxX) / 2;
    }
  }

  getNodeByName(node, name) {
    if (node.name == name) return node;
    for (let child of node.children) {
      let result = this.getNodeByName(child, name);
      if (result !== undefined) {
        return result;
      }
    }
    return undefined;
  }
}
