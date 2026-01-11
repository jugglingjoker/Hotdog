import { Resource } from "../../Resource.js"
import { Robot } from "../../Robot.js";
import { RobotResource } from "../Resource.js"
import { RobotProgressBar } from "../ProgressBar.js"

export class RobotExperienceResource extends RobotResource {
	constructor(robot: Robot) {
		super(robot, 'experience', Resource.EXPERIENCE, 1, new RobotExperienceProgressBar(robot));
	}

	getIsVisible(): boolean {
		return true;
	}
}

class RobotExperienceProgressBar extends RobotProgressBar {
	constructor(robot: Robot) {
		super(robot, Resource.EXPERIENCE);
	}
}