import { Decimal } from "decimal.js";
import { BaseObject } from "../BaseObject.js";
import { Resource, ResourceTank } from "../Resource.js";
import { Robot } from "../Robot.js";
import { ProgressBar } from "../ProgressBar.js";

export { BasicRobotPart } from "./Part/Basic.js";

export abstract class RobotPart extends BaseObject {

    public readonly robot: Robot;
    private _displayObject: JQuery<HTMLElement>;
	
	protected tanks: (RobotPartResourceTank<Resource>)[] = []

	constructor(robot: Robot, displayObject: JQuery<HTMLElement>) {
		super(robot.game);
		this.robot = robot;
		this._displayObject = displayObject;
	}

	public get displayObject(): JQuery<HTMLElement> {
		return this._displayObject;
	}
	protected set displayObject(value: JQuery<HTMLElement>) {
		this._displayObject = value;
	}
	
	canAdd(value: Decimal.Value, type: Resource): boolean {
		for(let tank of this.tanks) {
			if(tank.canAdd(value, type)) {
				return true;
			}
		}
		return false;
	}

	add(value: Decimal.Value, type: Resource) {
		for(let tank of this.tanks) {
			if(tank.canAdd(value, type)) {
				tank.add(value, type);
				return true;
			}
		}
		return false;
	}

	canRemove(value: Decimal.Value, type: Resource): boolean {
		for(let tank of this.tanks) {
			if(tank.canRemove(value, type)) {
				return true;
			}
		}
		return false;
	}

	remove(value: Decimal.Value, type: Resource) {
		for(let tank of this.tanks) {
			if(tank.canRemove(value, type)) {
				tank.remove(value, type);
				return true;
			}
		}
		return false;
	}

	getCount(type: Resource): Decimal {
		var count: Decimal = new Decimal(0);
		for(let tank of this.tanks) {
			if(tank.type === type) {
				count = count.add(tank.count);
			}
		}
		return count;
	}
	
	getMax(type: Resource): Decimal {
		var max: Decimal = new Decimal(0);
		for(let tank of this.tanks) {
			if(tank.type === type) {
				max = max.add(tank.max);
			}
		}
		return max;
	}

	refreshDisplay() {
		this.robot.refreshDisplay();
	}
}

abstract class RobotPartResourceTank<R extends Resource = Resource> extends ResourceTank<RobotPart, R> {
	constructor(
		protected readonly robotPart: RobotPart, 
		protected readonly progressBar: ProgressBar, 
		type: R, 
		count: Decimal.Value = 0,
		max: (() => Decimal) | Decimal.Value | null = null) {
		super(robotPart, type, count, max);
	}

	refreshDisplay() {
		this.robotPart.refreshDisplay();
		this.progressBar.refreshDisplay();
	}
	
	add(value: Decimal.Value, type: Resource): boolean {
		if(super.add(value, type)) {
			this.refreshDisplay();
			return true;
		} else {
			return false;
		}
	}
	
	remove(value: Decimal.Value, type: Resource): boolean {
		if(super.remove(value, type)) {
			this.refreshDisplay();
			return true;
		} else {
			return false;
		}
	}
}

export namespace RobotPart {
	export class HotdogTank extends RobotPartResourceTank<Resource.HOTDOG> {
		constructor(
			protected readonly robotPart: RobotPart, 
			protected readonly progressBar: ProgressBar, 
			count: Decimal.Value = 0,
			max: (() => Decimal) | Decimal.Value | null = null) {
			super(robotPart, progressBar, Resource.HOTDOG, count, max);
		}
	}

	export class WasteTank extends RobotPartResourceTank<Resource.WASTE> {
		constructor(
			protected readonly robotPart: RobotPart, 
			protected readonly progressBar: ProgressBar, 
			count: Decimal.Value = 0,
			max: (() => Decimal) | Decimal.Value | null = null) {
			super(robotPart, progressBar, Resource.WASTE, count, max);
		}
	}
}