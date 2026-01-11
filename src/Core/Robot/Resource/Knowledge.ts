import { Resource } from "../../Resource.js";
import { Robot } from "../../Robot.js";
import { RobotProgressBar } from "../ProgressBar.js";
import { RobotResource } from "../Resource.js";

export class RobotKnowledgeResource extends RobotResource {
	constructor(robot: Robot) {
		super(robot, 'upgrades', Resource.KNOWLEDGE, 1, new RobotKnowledgeProgressBar(robot));
	}
	
	getDisplayObject() : JQuery<HTMLElement> {
		if(this.displayObject == null) {
			this.displayObject = super.getDisplayObject();
			
			var upgradeList = $('<div></div>').addClass('upgrade-list').attr('id', this.getUpgradeListId());
			for(let [upgradeId, upgrade] of this.robot.game.incompleteUpgrades) {
				upgradeList.append(upgrade.getDisplayObject());
			}

            if(this.displayObject != null) {
                this.displayObject.find(this.getActionsId(true)).before(upgradeList);
			    this.refreshDisplay();
            }
		}
		return this.displayObject!;
	}
	
	update(elapsedTicks: number) {
		super.update(elapsedTicks);
		// todo: add knowledge decay
	}
	
	refreshDisplay() {
		super.refreshDisplay();
		for(let [upgradeId, upgrade] of this.robot.game.upgrades) {
			upgrade.refreshDisplay();
		}
	}
	
	getUpgradeListId(asSelector = false) {
		return this.getId(asSelector) + '-upgrades-list';
	}
}

class RobotKnowledgeProgressBar extends RobotProgressBar {
	constructor(robot: Robot) {
		super(robot, Resource.KNOWLEDGE);
	}
}