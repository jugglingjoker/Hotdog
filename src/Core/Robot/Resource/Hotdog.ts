import { Decimal } from "decimal.js";
import { Resource } from "../../Resource.js";
import { Robot } from "../../Robot.js";
import { RobotAction } from "../Action.js";
import { RobotProgressBar } from "../ProgressBar.js";
import { RobotResource } from "../Resource.js";

export class RobotHotdogResource extends RobotResource {
	constructor(robot: Robot) {
		super(robot, 'resources', Resource.HOTDOG, 1, new RobotHotdogProgressBar(robot));
		this.addAction(new RobotHotdogConsumeAction(robot, false, false));
		this.addAction(new RobotHotdogSellAction(robot, false, false));
	}
}

class RobotHotdogProgressBar extends RobotProgressBar {
	constructor(robot: Robot) {
		super(robot, Resource.HOTDOG);
	}
}

class RobotHotdogConsumeAction extends RobotAction {
	constructor(robot: Robot, active: boolean, disabled: boolean = false) {
		super(robot, 'consume', 'Consume', active, disabled);
		this.costs = { 
            [Resource.HOTDOG]: () => new Decimal(1), 
        };
		this.results = {
			[Resource.ENERGY]: () => new Decimal(0.5),
			[Resource.WASTE]: () => new Decimal(0.25)
		};
	}
	
	getDescription() {
		return 'Eat hot dogs';
	}
}

class RobotHotdogSellAction extends RobotAction {
	constructor(robot: Robot, active: boolean, disabled: boolean = false) {
		super(robot, 'sell', 'Sell', active, disabled);
		this.costs = {
			[Resource.HOTDOG]: () => new Decimal(1),
			[Resource.ENERGY]: () => new Decimal(0.5)
		};
		this.results = {
			[Resource.MONEY]: () => new Decimal(1)
		};		
	}

	getDescription() {
		return 'Make money';
	}
	
	getIsVisible() {
		return false;
	}
}