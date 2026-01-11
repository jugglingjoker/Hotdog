import { Game } from "./Game.js"
import { Resource, ResourceHelper } from "./Resource.js"
import type { ResourceCosts } from "./Resource.js";

export class Upgrade {
    protected readonly game: Game;
    protected readonly id: string;
    protected readonly label: string;
    protected readonly desc: string;
    protected readonly icon: string;

    protected readonly costs: ResourceCosts;
    protected readonly displayRequirements: () => boolean;
    protected readonly onUpgrade: (() => void) | null;

    protected displayObject: JQuery<HTMLElement> | null = null;
    protected canDisplay: boolean = false;
    protected complete: boolean = false;

	constructor(game: Game, id: string, label: string, desc: string, icon: string, costs: ResourceCosts, displayRequirements: string[] | string | null | (() => boolean) = null, onUpgrade: (() => void) | null = null) {
		this.game = game;
		this.id = id;
		this.label = label;
		this.desc = desc;
		this.icon = icon;

		this.costs = costs;
		this.onUpgrade = onUpgrade;

		if(typeof displayRequirements === 'function') {
			this.displayRequirements = displayRequirements;
		} else if(displayRequirements != null && displayRequirements.constructor === Array) {
			this.displayRequirements = function() {
				displayRequirements.forEach(function(element) {
					if(!game.isUpgradeComplete(element)) {
						return false;
					}
				});
				return true;
			};
		} else if(typeof displayRequirements === 'string') {
			this.displayRequirements = () => game.isUpgradeComplete(displayRequirements);
		} else {
			this.displayRequirements = () => true;
		}
	}

	getId(asSelector = false): string {
		return (asSelector ? '#' : '') + this.id;
	}

	getDisplayObject(): JQuery<HTMLElement> {
		if(this.displayObject == null) {
			this.displayObject = $('<button>').addClass('upgrade').attr('id', this.getId()).attr('type', 'button');
			
			var span = $('<span>');
			
			var icon = $('<div>').addClass('icon');
			icon.html(this.icon);
			span.append(icon);
			
			var label = $('<div>').addClass('label');
			label.append($('<div>').addClass('title upgrade-title').html(this.label));
			label.append($('<div>').addClass('desc upgrade-desc').html(this.desc));
			span.append(label);
			
			var costs = $('<div>').addClass('resources');

			for (let [resource, cost] of Object.entries(this.costs)) {
				var costDiv = $('<div>').addClass('cost').addClass(resource);
				costDiv.append($('<span>').addClass('value').html(cost.toString()));
				costDiv.append($('<span>').addClass('type').html(ResourceHelper.getIcon(resource as Resource)));
				costs.append(costDiv);
			}

			span.append(costs);
			
			this.displayObject.append(span);
			this.displayObject.on('click', this, this.onClick);
		}
		return this.displayObject;
	}
	
	applyUpgrade() {
		this.complete = true;
		this.game.incompleteUpgrades.delete(this.id);
		this.game.completeUpgrades.set(this.id, this);
		if(this.onUpgrade != null) {
			this.onUpgrade();
		}

		this.displayObject?.off('click', this.onClick).addClass('complete').attr('disabled', 'true');
		this.game.robot?.refreshDisplay();
	}
	
	onClick(event: JQuery.ClickEvent) {
        var upgrade = event.data as Upgrade;
		if(upgrade?.getCanAfford()) {
			upgrade.applyUpgrade();
			for (let [resourceId, cost] of Object.entries(this.costs)) {
				let resource = resourceId as Resource;
				upgrade.game.robot?.removeResource(typeof cost === "function" ? cost() : cost, resource);
			}
		}
	}

	getCost() {
		
	}
	
	getCanAfford(): boolean {
		for (let [resourceId, cost] of Object.entries(this.costs)) {
			let resource = resourceId as Resource;
			if(!this.game.robot?.canRemoveResource(typeof cost === "function" ? cost() : cost, resource)) {
				return false;
			}
		}
        return true;
	}
	
	getCanDisplay(): boolean {
		if(!this.canDisplay && this.displayRequirements() == true) {
			this.canDisplay = true;
		}
		return this.canDisplay;
	}
	
	refreshDisplay() {
		if(this.displayObject != null) {
			if(this.getCanDisplay()) {
				this.displayObject.removeClass('hidden');
				if(this.getCanAfford() && !this.complete) {
					this.displayObject.removeAttr('disabled');
				} else {
					this.displayObject.attr('disabled', 'true');
				}
			} else {
				this.displayObject.addClass('hidden').attr('disabled', 'true');
			}
		}
	}
}