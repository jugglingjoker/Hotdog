import { Robot } from "../Robot.js"
import { Resource, ResourceHelper } from "../Resource.js"
import { ProgressBar } from "../ProgressBar.js";
import { RobotAction } from "./Action.js";

export { RobotExperienceResource } from "./Resource/Experience.js";
export { RobotHotdogResource } from "./Resource/Hotdog.js";
export { RobotEnergyResource } from "./Resource/Energy.js";
export { RobotWasteResource } from "./Resource/Waste.js";
export { RobotKnowledgeResource } from "./Resource/Knowledge.js";

export abstract class RobotResource {

	public actions: Map<string, RobotAction> = new Map<string, RobotAction>;
	public displayObject: JQuery<HTMLElement> | null = null;

	constructor(
		protected readonly robot: Robot, 
		protected readonly parentId: string, 
		protected readonly type: Resource, 
		protected readonly sort: number, 
		protected readonly progressBar: ProgressBar) {
	}
	
	update(elapsedTicks: number) {
		for(let [actionId, action] of this.actions) {
			if(action.active) {
				action.update(elapsedTicks);
			}
		}
	}
	
	addAction(action: RobotAction) {
		this.actions.set(action.id, action);
	}
	
	getIsVisible() {
		return this.robot.getValue('has_' + ResourceHelper.getClass(this.type)); 
	}
	
	getId(asSelector = false) {
		return (asSelector ? '#' : '') + ResourceHelper.getClass(this.type) + '-resource';
	}
	
	getActionsId(asSelector = false) {
		return this.getId(asSelector) + '-actions';
	}
	
	getParentId(asSelector = false) {
		return (asSelector ? '#' : '') + this.parentId;
	}
	
	getDisplayObject() {
		if(this.displayObject == null) {
			this.displayObject = $('<div></div>').attr('id', this.getId()).addClass('robot-resource ' + ResourceHelper.getClass(this.type)).data('sort', this.sort);
			this.displayObject.append(this.progressBar.displayObject);
			this.displayObject.append($('<div class="robot-actions"></div>').attr('id', this.getActionsId()));
		}
		return this.displayObject;
	}
	
	refreshDisplay() {
		this.progressBar.refreshDisplay();
		for(let [actionId, action] of this.actions) {
			if(action.getIsVisible()) {
				if($(this.getActionsId(true) + action.getId(true)).length == 0) {
					$(this.getActionsId(true)).append(action.displayObject);
				}
			} else {
				if($(this.getActionsId(true) + action.getId(true)).length > 0) {
					action.displayObject.remove();
				}
			}
			action.refreshDisplay();
		}
		
		if($(this.getId(true) + ' .robot-action').length > 0) {
			$(this.getActionsId(true)).removeClass('hidden');
		} else {
			$(this.getActionsId(true)).addClass('hidden');
		}
	}
}
