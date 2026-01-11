import { Decimal } from "decimal.js";
import { RobotAction } from "../Action.js";
import { RobotProgressBar } from "../ProgressBar.js";
import { RobotResource } from "../Resource.js";
import { Robot } from "../../Robot.js";
import { Resource } from "../../Resource.js";

export class RobotEnergyResource extends RobotResource {
	constructor(robot: Robot) {
		super(robot, 'resources', Resource.ENERGY, 3, new RobotEnergyProgressBar(robot));
		this.addAction(new RobotEnergyPonderAction(robot, false, false));
	}
}

class RobotEnergyProgressBar extends RobotProgressBar {
	constructor(robot: Robot) {
		super(robot, Resource.ENERGY);
	}
}

class RobotEnergyPonderAction extends RobotAction {
	constructor(robot: Robot, active: boolean, disabled: boolean = false) {
		super(robot, 'ponder', 'Ponder', active, disabled);
		var object = this;

		this.costs = {
			[Resource.ENERGY]: () => new Decimal(1),
		};
		this.results = {
			[Resource.KNOWLEDGE]: () => new Decimal(1),
		};
	}

	getDescription() {
		return 'Think about it.';
	}
}