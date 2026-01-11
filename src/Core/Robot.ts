import { Decimal } from "decimal.js"
import { Game } from "./Game.js"
import { BaseObject } from "./BaseObject.js"
import type { Action } from "./Action.js"
import { Resource, ResourceHelper, ResourceTank } from "./Resource.js"

import * as Resources from "./Robot/Resource.js"
import * as Parts from "./Robot/Part.js"

export class Robot extends BaseObject {

	public templates: Map<string, JQuery<HTMLElement>>;
	protected resources: Map<Resource, Resources.RobotResource>;
	protected tanks: Map<Resource, RobotResourceTank>;
	protected slots: (Parts.RobotPart | null)[][];

	constructor(game: Game, robotDiv: any) {
		super(game);
		
		this.templates = new Map<string, JQuery<HTMLElement>>;
		this.resources = new Map<Resource, Resources.RobotResource>;
		this.tanks = new Map<Resource, RobotResourceTank>;
		this.slots = Array.from({ length: 8 }, () => Array(8).fill(null));
	}
	
	init() {
		super.init();

		var object = this;
		
		$('.robot-part-templates .robot-part-wrapper').each(function(index, template) {
			var id = $(template).attr('id');
			if(typeof id !== "undefined") {
				$(template).removeAttr('id');
				object.templates.set(id, $(template));
			}
		});
		$('.robot-part-templates').remove();
		
		this.resources.set(Resource.EXPERIENCE, new Resources.RobotExperienceResource(this));
		this.resources.set(Resource.HOTDOG, new Resources.RobotHotdogResource(this));
		this.resources.set(Resource.ENERGY, new Resources.RobotEnergyResource(this));
		this.resources.set(Resource.WASTE, new Resources.RobotWasteResource(this));
		this.resources.set(Resource.KNOWLEDGE, new Resources.RobotKnowledgeResource(this));

		this.tanks.set(Resource.EXPERIENCE, new Robot.ExperienceTank(this));
		this.tanks.set(Resource.KNOWLEDGE, new Robot.KnowledgeTank(this));
		this.tanks.set(Resource.ENERGY, new Robot.EnergyTank(this));
		this.tanks.set(Resource.MONEY, new Robot.MoneyTank(this));

		for(var i = 0; i < 1; i++) {
			for(var j = 0; j < 1; j++) {
				var basicPart = new Parts.BasicRobotPart(this);
				basicPart.init();
				this.setSlot(i, j, basicPart);
			}
		}

		this.refreshDisplay();
	}

	canAddResource(value: Decimal.Value, type: Resource): boolean {
		// check robot tanks
		for(let [_, tank] of this.tanks) {
			if(tank.type === type && tank.canAdd(value, type)) {
				return true;
			}
		}
		// check robot slots
		for(var i = 0; i < this.slots.length; i++) {
			for(var j = 0; j < this.slots[i]!.length; j++) {
				if(this.slots[i]![j] !== null && this.slots[i]![j]!.canAdd(value, type)) {
					return true;
				}
			}
		}
		return false;
	}

	addResource(value: Decimal.Value, type: Resource) {
		// check robot tanks
		for(let [_, tank] of this.tanks) {
			if(tank.type === type) {
				if(tank.canAdd(value, type)) {
					this.setValue('has_' + ResourceHelper.getClass(type), true);
					tank.add(value, type);
					if(!this.getValue('has_' + ResourceHelper.getClass(type) + '_filled') && this.getResourceCount(type).gte(this.getResourceMax(type))) {
						this.setValue('has_' + ResourceHelper.getClass(type) + '_filled', true);
					}
					this.refreshDisplay();
					return true;
				}
			}
		}

		for(var i = 0; i < this.slots.length; i++) {
			for(var j = 0; j < this.slots[i]!.length; j++) {
				var slot = this.slots[i]![j]!;
				if(slot !== null && slot.canAdd(value, type)) {
					this.setValue('has_' + ResourceHelper.getClass(type), true);
					slot.add(value, type);
					if(!this.getValue('has_' + ResourceHelper.getClass(type) + '_filled') && this.getResourceCount(type).gte(this.getResourceMax(type))) {
						this.setValue('has_' + ResourceHelper.getClass(type) + '_filled', true);
					}
					this.refreshDisplay();
					return true;
				}
			}
		}
		return false;
	}
	
	canRemoveResource(value: Decimal.Value, type: Resource): boolean {
		// check robot slots
		for(var i = 0; i < this.slots.length; i++) {
			for(var j = 0; j < this.slots[i]!.length; j++) {
				var slot = this.slots[i]![j];
				if(slot?.canRemove(value, type)) {
					return true;
				}
			}
		}
		// check robot tanks
		for(let [_, tank] of this.tanks) {
			if(tank.type === type) {
				if(tank.canRemove(value, type)) {
					return true;
				}
			}
		}
		
		return false;
	}
	
	removeResource(value: Decimal.Value, type: Resource) {
		for(var i = 0; i < this.slots.length; i++) {
			for(var j = 0; j < this.slots[i]!.length; j++) {
				var slot = this.slots[i]![j];
				if(slot?.canRemove(value, type)) {
					slot?.remove(value, type);
					this.refreshDisplay();
					this.addExperience(value, type);
					return true;
				}
			}
		}
		
		// check robot tanks
		for(let [_, tank] of this.tanks) {
			if(tank.type === type) {
				if(tank.canRemove(value, type)) {
					tank.remove(value, type);
					this.refreshDisplay();
					this.addExperience(value, type);
					return true;
				}
			}
		}
		
		return false;
	}
	
	addExperience(value: Decimal.Value, type: Resource) {
		return this.addResource(new Decimal(value).mul(ResourceHelper.getExperienceMultiplier(type)), Resource.EXPERIENCE);
	}


	
	getResourceCount(type: Resource) {
		var count = new Decimal(0);
		for(var i = 0; i < this.slots.length; i++) {
			for(var j = 0; j < this.slots[i]!.length; j++) {
				if(this.slots[i]![j] != null) {
					count = count.plus(this.slots[i]![j]!.getCount(type));
				}
			}
		}
		for(let [_, tank] of this.tanks) {
			if(tank.type === type) {
				count = count.plus(tank.count);
			}
		}
		return count;
	}
	
	getResourceMax(type: Resource) {
		var count = new Decimal(0);
		for(var i = 0; i < this.slots.length; i++) {
			for(var j = 0; j < this.slots[i]!.length; j++) {
				if(this.slots[i]![j] != null) {
					count = count.plus(this.slots[i]![j]!.getMax(type));
				}
			}
		}
		for(let [_, tank] of this.tanks) {
			if(tank.type === type) {
				count = count.plus(tank.max);
			}
		}
		return count;
	}
	
	setSlot(x: number, y: number, robotPart: Parts.RobotPart) {
		if(this.slots[x]![y] != null) {
			this.slots[x]![y] = robotPart;
		}
		$('#robot-slot_' + x + '_' + y).append(robotPart.displayObject);
	}
	
	update(elapsedTicks: number) {
		for(let [_, resource] of this.resources) {
			resource.update(elapsedTicks);
		}
	}
	
	refreshDisplay() {
		var anyChange = false;
		for(let [_, resource] of this.resources) {
			if(resource.getIsVisible()) {
				if($(resource.getParentId(true) + ' ' + resource.getId(true)).length == 0) {
					$(resource.getParentId(true)).append(resource.getDisplayObject());
					anyChange = true;
				}
			} else {
				if($(resource.getParentId(true) + ' ' + resource.getId(true)).length > 0) {
					resource.getDisplayObject().remove();
					anyChange = true;
				}
			}
			resource.refreshDisplay();
		}
		
		if($('#resources .robot-resource').length > 0) {
			$('.resources-wrapper, .resources-col > header').removeClass('hidden');
		} else {
			$('.resources-wrapper, .resources-col > header').addClass('hidden');
		}
		
		if($('#upgrades .robot-resource').length > 0) {
			$('.upgrades-wrapper, .upgrades-col > header').removeClass('hidden');
		} else {
			$('.upgrades-wrapper, .upgrades-col > header').addClass('hidden');
		}
		
		/*
		$('#resources .robot-resource').sort(function(resourceA, resourceB) {
			var sortA = parseInt($(resourceA).data('sort'));
			var sortB = parseInt($(resourceB).data('sort'));
			return (sortA < sortB) ? -1 : (sortA > sortB) ? 1 : 0;
		}).appendTo($('#resources'));
		
		$('#upgrades .robot-resource').sort(function(resourceA, resourceB) {
			var sortA = parseInt($(resourceA).data('sort'));
			var sortB = parseInt($(resourceB).data('sort'));
			return (sortA < sortB) ? -1 : (sortA > sortB) ? 1 : 0;
		}).appendTo($('#upgrades'));
		*/
	}
	
	getActiveActionsCount() {
		var count = 0;
		for(let [_, resource] of this.resources) {
			for(let [_, action] of resource.actions) {
				if(action.active) {
					count++;
				}
			}
		}
		return count;
	}
	
	getActiveActionsMax() {
		return 1;
	}
	
	toggleAction(action: Action) {
		var activeCount = this.getActiveActionsCount();
		var oldActiveCount = activeCount;
		if(!action.active) {
			if(activeCount < this.getActiveActionsMax()) {
				action.active = true;
				activeCount++;
			}
		} else {
			action.active = false;
			activeCount--;
		}
		
		if(oldActiveCount != activeCount) {
			for(let [_, resource] of this.resources) {
				for(let [_, action] of resource.actions) {
					action.disabled = activeCount >= this.getActiveActionsMax() && !action.active;
				}
			}
			this.refreshDisplay();
		}
	}
}

abstract class RobotResourceTank<R extends Resource = Resource> extends ResourceTank<Robot, R> {
	constructor(
		protected readonly robot: Robot, 
		type: R,
		count: Decimal.Value = 0,
		max: (() => Decimal) | Decimal.Value | null = null) {
		super(robot, type, count, max);
	}
}

export namespace Robot {
	export class HotdogTank extends RobotResourceTank<Resource.HOTDOG> {
		constructor(
			protected readonly robot: Robot, 
			count: Decimal.Value = 0,
			max: (() => Decimal) | Decimal.Value | null = null) {
			super(robot, Resource.HOTDOG, count, max);
		}
	}

	export class WasteTank extends RobotResourceTank<Resource.WASTE> {
		constructor(
			protected readonly robot: Robot, 
			count: Decimal.Value = 0,
			max: (() => Decimal) | Decimal.Value | null = null) {
			super(robot, Resource.WASTE, count, max);
		}
	}

	export class EnergyTank extends RobotResourceTank<Resource.ENERGY> {
		constructor(
			protected readonly robot: Robot, 
			count: Decimal.Value = 0,
			max: (() => Decimal) | Decimal.Value | null = null) {
			super(robot, Resource.ENERGY, count, max);
		}
	}

	export class KnowledgeTank extends RobotResourceTank<Resource.KNOWLEDGE> {
		constructor(
			protected readonly robot: Robot, 
			count: Decimal.Value = 0,
			max: (() => Decimal) | Decimal.Value | null = null) {
			super(robot, Resource.KNOWLEDGE, count, max);
		}
	}

	export class ExperienceTank extends RobotResourceTank<Resource.EXPERIENCE> {
		constructor(
			protected readonly robot: Robot, 
			count: Decimal.Value = 0,
			max: (() => Decimal) | Decimal.Value | null = null) {
			super(robot, Resource.EXPERIENCE, count, max);
		}
	}

	export class MoneyTank extends RobotResourceTank<Resource.MONEY> {
		constructor(
			protected readonly robot: Robot, 
			count: Decimal.Value = 0,
			max: (() => Decimal) | Decimal.Value | null = null) {
			super(robot, Resource.MONEY, count, max);
		}
	}
}