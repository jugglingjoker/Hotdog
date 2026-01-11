import { Game } from "../Game.js";
import { Action } from "../Action.js";
import { Robot } from "../Robot.js";
import { Decimal } from "decimal.js";
import { Resource, ResourceHelper } from "../Resource.js";
import type { ResourceCosts } from "../Resource.js";

export class RobotAction extends Action {

	protected robot: Robot;
	protected costs: ResourceCosts;
	protected results: ResourceCosts;
	protected title: string;

	constructor(robot: Robot, id: string, title: string, active: boolean, disabled: boolean = false) {
		super(id, active, disabled);

		this.robot = robot;
		this.costs = {};
		this.results = {};
		this.title = title;

		this.action = function(elapsedTicks) {
			// determine worst possible ratio
			var ratio = new Decimal(elapsedTicks * (robot.game.tickInterval / 1000));
			if(Object.keys(this.costs).length) {
				for (let [resourceId, cost] of Object.entries(this.costs)) {
					let resource = resourceId as Resource;
					let resourceCost = typeof cost === "function" ? cost() : new Decimal(cost);
					var test = Decimal.min(robot.getResourceCount(resource), resourceCost.mul(elapsedTicks * (robot.game.tickInterval / 1000))).div(resourceCost);
					if(test.lt(ratio)) {
						ratio = test;
					}
				}
			}
			
			// if there is any ratio
			if(ratio.gt(0)) {
				// verify all can be removed
				for (let [resourceId, cost] of Object.entries(this.costs)) {
					let resource = resourceId as Resource;
					let resourceCost = typeof cost === "function" ? cost() : new Decimal(cost);
					if(!this.robot.canRemoveResource(resourceCost.mul(ratio), resource)) {
						return;
					}
				}

				// verify all can be added
				for (let [resourceId, cost] of Object.entries(this.results)) {
					let resource = resourceId as Resource;
					let resourceCost = typeof cost === "function" ? cost() : new Decimal(cost);
					if(!this.robot.canAddResource(resourceCost.mul(ratio), resource)) {
						return;
					}
				}

				for (let [resourceId, cost] of Object.entries(this.costs)) {
					let resource = resourceId as Resource;
					let resourceCost = typeof cost === "function" ? cost() : new Decimal(cost);
					this.robot.removeResource(resourceCost.mul(ratio), resource);
				}

				for (let [resourceId, cost] of Object.entries(this.results)) {
					let resource = resourceId as Resource;
					let resourceCost = typeof cost === "function" ? cost() : new Decimal(cost);
					this.robot.addResource(resourceCost.mul(ratio), resource);
				}

				this.robot.setValue('has_used_' + this.getId(), true);
			}
		};
	}
	
	toggle() {
		this.robot.toggleAction(this);
	}
	
	refreshDisplay() {
		super.refreshDisplay();
		
		var costs = this.displayObject.find('.resources');
		costs.html('');
		
		for (let [resourceId, cost] of Object.entries(this.costs)) {
			let resource = resourceId as Resource;
			let resourceCost = typeof cost === "function" ? cost() : new Decimal(cost);
			var costDiv = $('<div>').addClass('cost');
			costDiv.append($('<span>').addClass('value').html('-' + Game.formatWithSuffix(resourceCost, 2) + '/s'));
			costDiv.append($('<span>').addClass('type').html(ResourceHelper.getIcon(resource)));
			costs.append(costDiv);
		}
		
		for(let [resourceId, cost] of Object.entries(this.results)) {
			let resource = resourceId as Resource;
			let resourceCost = typeof cost === "function" ? cost() : new Decimal(cost);
			var costDiv = $('<div>').addClass('result');
			costDiv.append($('<span>').addClass('value').html('+' + Game.formatWithSuffix(resourceCost, 2) + '/s'));
			costDiv.append($('<span>').addClass('type').html(ResourceHelper.getIcon(resource)));
			costs.append(costDiv);
		}
	}
	
	getTitle(): string {
		return this.title;
	}

	getDescription(): string {
		return '';
	}
}