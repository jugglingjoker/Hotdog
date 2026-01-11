import { ProgressBar } from "../../ProgressBar.js";
import { Robot } from "../../Robot.js";
import { Resource } from "../../Resource.js";

import { RobotPart } from "../Part.js";

export class BasicRobotPart extends RobotPart {

	protected hotdogProgressBar: ProgressBar | null = null;
	protected wasteProgressBar: ProgressBar| null = null;
	protected hotdogTank: RobotPart.HotdogTank | null = null;
	protected wasteTank: RobotPart.WasteTank | null = null;

	constructor(robot: Robot) {
		super(robot, $(robot.templates.get('template-basic-part')!.clone()));
	}
	
	init() {
		super.init();
		
		var object = this;
		
		this.hotdogProgressBar = new ProgressBar(
			this.displayObject.find('.hotdog .progress-bar'), 
			function() { return object.getCount(Resource.HOTDOG); },
			function() { return object.getMax(Resource.HOTDOG); },
			0,
			false
		);
		
		this.wasteProgressBar = new ProgressBar(
			this.displayObject.find('.waste .progress-bar'), 
			function() { return object.getCount(Resource.WASTE); },
			function() { return object.getMax(Resource.WASTE); }, 
			0,
			false
		);

		this.hotdogTank = new RobotPart.HotdogTank(this, this.hotdogProgressBar);
		this.wasteTank = new RobotPart.WasteTank(this, this.wasteProgressBar);

		this.refreshDisplay();
	}
}