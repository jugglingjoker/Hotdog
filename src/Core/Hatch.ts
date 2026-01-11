import { Game } from "./Game.js";
import { BaseObject } from "./BaseObject.js"
import { ProgressBar } from "./ProgressBar.js"
import { Hotdog } from "./Hotdog.js"
import { Decimal } from "decimal.js"

export class Hatch extends BaseObject {
	
	protected readonly hatch: JQuery<HTMLElement>;
	protected readonly hatchControl: JQuery<HTMLElement>;

	protected hotdogObjects: Hotdog[];
	protected banker: HotdogHatchBanker;
	protected spawner: HotdogHatchSpawner;

	public open: boolean;
	public hotdogs: Decimal;
	public progressBar: ProgressBar | null = null;

	constructor(game: Game, hatchDiv: JQuery<HTMLElement>, open: boolean, hotdogs: Decimal.Value) {
		super(game);
		this.hatch = hatchDiv;
		this.hatchControl = hatchDiv.find('#hatch-control');
		this.open = open;
		this.hotdogs = new Decimal(hotdogs);
		this.hotdogObjects = [];
		this.banker = new HotdogHatchBanker(this);
		this.spawner = new HotdogHatchSpawner(this);
	}

	init() {
		super.init();
		var hatch = this;
		this.hatchControl.click(function() { hatch.toggle(); });

		this.progressBar = new ProgressBar(
			$('#hatch-hotdogs-tank'),
			function() { return hatch.getHotdogs(); },
			function() { return hatch.getMaxHotdogs(); },
			0,
			true
		);
			
		this.refreshDisplay();
	}

	update(elapsedTicks: number) {
		super.update(elapsedTicks);
		
		this.banker?.update(elapsedTicks);
		if(this.open) {
			this.spawner?.update(elapsedTicks);
		}
		this.progressBar?.refreshDisplay();
		
		var removed: number[] = [];
		var object = this;
		this.hotdogObjects.forEach(function(element, index) {
			element.update(elapsedTicks);
			if(element.isRemoved()) {
				removed.push(index);
			}
		});
		if(removed.length > 0) {
			removed.forEach(function(element) {
				var hotdogs = object.hotdogObjects.splice(element, 1);
				hotdogs.forEach(function(element) {
					element.remove();
				});
			});
		}
	}
	
	toggle() {
		var partial = this.banker.currentTicks / this.banker.ticksPerAction;
		this.open = !this.open;
		
		this.currentTicks = 0;
		this.spawner.currentTicks = 0;
		this.banker.currentTicks = partial * this.banker.ticksPerAction;
		this.refreshDisplay();
	}

	refreshDisplay() {
		if(this.open) {
			this.hatch.addClass('open');
			this.hatchControl.addClass('red').find('span .title').html('Close Hatch');
		} else {
			this.hatch.removeClass('open');
			this.hatchControl.removeClass('red').find('span .title').html('Open Hatch');
		}
		this.progressBar?.refreshDisplay();
	}
	
	getHotdogValue(): Decimal {
		return new Decimal(1);
	}
	
	getHotdogs(): Decimal {
		return this.hotdogs;
	}
	
	getMaxHotdogs(): Decimal {
		return new Decimal(10);
	}
	
	getHotdogsBankedPerAction(): Decimal {
		return new Decimal(1);
	}

	getHotdogsSpawnedPerAction(): Decimal {
		return new Decimal(1);
	}

	spawnHotdogs(hotdogCount: Decimal.Value, partialTicks: number) {
		var count = new Decimal(hotdogCount);
		for(var i = 0; count.gte(i); i++) {
			var hotdog = new Hotdog(this.game, this, partialTicks, this.getHotdogValue());
			hotdog.init();
			this.hotdogObjects.push(hotdog);
		}
	}
}

class HotdogHatchSpawner extends BaseObject {
	constructor(
		protected readonly hatch: Hatch) {
		super(hatch.game);

		this.action = function(partialTicks) {
			if(hatch.hotdogs.gt(0)) {
				var spawned = Decimal.min(hatch.hotdogs, hatch.getHotdogsSpawnedPerAction());
				hatch.spawnHotdogs(spawned, partialTicks);
				hatch.hotdogs = hatch.hotdogs.minus(spawned);
				hatch.progressBar?.refreshDisplay();
			}
		};

		this._ticksPerAction = this.getSpawnTicks;
	}
	
	getSpawnTicks(): number {
		return 0.25 * 1000 / this.game.tickInterval;
	}
}

class HotdogHatchBanker extends BaseObject {
	constructor(
		protected readonly hatch: Hatch) {
		super(hatch.game);

		this.action = function(partialTicks) {
			if(hatch.hotdogs.lt(hatch.getMaxHotdogs())) {
				hatch.hotdogs = Decimal.min(hatch.hotdogs.plus(hatch.getHotdogsBankedPerAction()), hatch.getMaxHotdogs());
				hatch.progressBar?.refreshDisplay();
			}
		};

		this._ticksPerAction = this.getBankTicks;
	}
	
	getBankTicks(): number {
		var baseTicks = 2 * 1000 / this.game.tickInterval;
		if(this.hatch.open) {
			return baseTicks * 2.5;
		} else {
			return baseTicks;
		}
	}
}