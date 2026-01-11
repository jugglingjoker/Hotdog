import { Decimal } from "decimal.js";
import { Resource } from "../../Resource.js";
import { RobotAction } from "../Action.js";
import { RobotProgressBar } from "../ProgressBar.js";
import { RobotResource } from "../Resource.js";
import { Robot } from "../../Robot.js";

export class RobotWasteResource extends RobotResource {
	constructor(robot: Robot) {
		super(robot, 'resources', Resource.WASTE, 2, new RobotWasteProgressBar(robot));
		this.addAction(new RobotWasteExpelAction(robot, false, false));
	}
}

class RobotWasteProgressBar extends RobotProgressBar {
	constructor(robot: Robot) {
		super(robot, Resource.WASTE);
	}
}

class RobotWasteExpelAction extends RobotAction {
	constructor(robot: Robot, active: boolean, disabled: boolean) {
		super(robot, 'expel', 'Expel', active, disabled);
		this.costs = {
			[Resource.WASTE]: () => new Decimal(0.5),
		};
	}

	getTitle() {
		return 'Expel';
	}
	
	getDescription() {
		return 'Dump the waste';
	}
	
	getIsVisible() {
		return this.robot.game.isUpgradeComplete('expel');
	}
}