import { Hatch } from "./Hatch.js"
import { Robot } from "./Robot.js"
import { Achievement } from "./Achievement.js"
import { Upgrade } from "./Upgrade.js"
import { Resource, ResourceHelper } from "./Resource.js"
import { Decimal } from "decimal.js"

export class Game {

	public lastUpdate: number = 0;
    public readonly tickInterval: number;
    public loop: number = 0;

    public objects: any[] = [];
    
    public upgrades: Map<string, Upgrade> = new Map<string, Upgrade>();
    public completeUpgrades: Map<string, Upgrade> = new Map<string, Upgrade>();
    public incompleteUpgrades: Map<string, Upgrade> = new Map<string, Upgrade>();

    public achievements: Map<string, Achievement> = new Map<string, Achievement>();
    public completeAchievements: Map<string, Achievement> = new Map<string, Achievement>();
    public incompleteAchievements: Map<string, Achievement> = new Map<string, Achievement>();

    public multipliers: Map<string, () => number> = new Map<string, () => number>;

	public hatch: Hatch | null = null;
	public robot: Robot | null = null;

    constructor() {
		this.tickInterval = 10;
	}

	init() {
		var game = this;
		this.lastUpdate = new Date().valueOf();
		this.loop = window.setInterval(function() { game.mainLoop() }, this.tickInterval);

		this.initObjects();
		this.initAchievements();
		this.initUpgrades();
		this.initMultiplier();
	}
	
	initObjects() {
		this.hatch = new Hatch(this, $('#robot-hatch'), false, 0);
		this.objects.push(this.hatch);
		this.robot = new Robot(this, $('#robot-body'));
		this.objects.push(this.robot);
		this.objects.forEach(function(element) {
			element.init();
		});
		this.objects.forEach(function(element) {
			element.refreshDisplay();
		});
	}
	
	initAchievements() {
		var game = this;

		this.achievements.set('consume', new Achievement('consume', 'Nom Nom Nom', () => game.robot?.getFlag('has_consumed') ?? false));
		this.achievements.set('has_waste_filled', new Achievement('has_waste_filled', 'Full Of It', () => game.robot?.getFlag('has_waste_filled') ?? false));
		
		this.incompleteAchievements = { ...this.achievements };

		for(let achievementId in this.achievements) {
			var achievement = this.achievements.get(achievementId);
			if(achievement?.evaluate()) {
				this.completeAchievements.set(achievementId, achievement);
				this.incompleteAchievements.delete(achievementId);
			}
		}
	}
	
	initUpgrades() {
		var game = this;
		
		this.upgrades.set('expel', new Upgrade(
			game,
			'expel', 
			'Poop Chute',
			'The robot can use the <b>Expel</b> action',
			ResourceHelper.getIcon(Resource.WASTE),
			{ [Resource.KNOWLEDGE]: 10, [Resource.WASTE]: 5 },
			() => game.isAchievementComplete('has_waste_filled')
		));
		
		// hg storage capacity
		var baseCost = 25;
		var labels = [
			'Tiny Wiener Compartment',
			'Sausage Silo Expansion',
			'Meat Tube Megaupgrade',
			'Cylindrical Protein Vault',
			'Frankfurter Fortress Enlargement',
			'Gastronomic Compression Chamber',
			'Interdimensional Hot Dog Realm',
			'Quantum Encased Meat Singularity',
			'Hyperbolic Tubular Consumption Matrix',
			'Transcendent Processed Protein Hyperspace',
		];

		for(var i = 0; i < 3; i++) {
			var prev = 'hotdog_storage_' + (i-1);
			this.upgrades.set('hotdog_storage_' + i, new Upgrade(
				game,
				'hotdog_storage_' + i,
				labels[i]!,
				'The robot can store <b>x2</b> as many ' + ResourceHelper.getProperName(Resource.HOTDOG, true) + ' in each part', 
				ResourceHelper.getIcon(Resource.HOTDOG),
				{ [Resource.KNOWLEDGE]: baseCost * Math.pow(10, i) },
				(i > 0 ? prev : null), 
				() => { 
					var oldFunc = game.multipliers.has('hotdog_storage') ? game.multipliers.get('hotdog_storage')! : () => 1;
					game.multipliers.set('hotdog_storage', () => oldFunc() * 2);
				}));
		}
		
		// energy storage capacity
		var baseCost = 25;
		var labels = [
			'Puny Power Pouch',
			'Volt Vault Amplification',
			'Zap Sack Maximizer',
			'Thunderbolt Terrarium Enhancement',
			'Galvanic Giga-Reservoir',
			'Fusion Fission Funhouse',
			'Cosmic Current Colosseum',
			'Neutron Star Juice Box',
			'Plasma Pocket Dimension',
			'Omnipotent Electron Nexus',
		];

		var prev = 'hotdog_storage_0';
		for(var i = 0; i < 3; i++) {
			this.upgrades.set('energy_storage_' + i, new Upgrade(
				game,
				'energy_storage_' + i,
				labels[i]!,
				'The robot can store <b>x2</b> as much ' + ResourceHelper.getProperName(Resource.ENERGY, true) + ' in each part', 
				ResourceHelper.getIcon(Resource.ENERGY),
				{[Resource.KNOWLEDGE]: baseCost * Math.pow(10, i) },
				prev, 
				() => { 
					var oldFunc = game.multipliers.has('energy_storage') ? game.multipliers.get('energy_storage')! : () => 1;
					game.multipliers.set('energy_storage', () => oldFunc() * 2 );
				}));
			prev = 'energy_storage_' + i;
		}
		
		// waste storage capacity
		var baseCost = 50;
		var labels = [
			'Teeny Trash Tin',
			'Garbage Gulch Expansion',
			'Refuse Ravine Deepener',
			'Litter Labyrinth Enlargement',
			'Detritus Dungeon Amplifier',
			'Rubbish Realm Revolutionizer',
			'Junk Jungle Densifier',
			'Debris Dimension Synthesizer',
			'Scrap Singularity Manifold',
			'Omniscient Offal Oubliette',
		];

		var prev = 'hotdog_storage_0';
		for(var i = 0; i < 3; i++) {
			this.upgrades.set('waste_storage_' + i, new Upgrade(
				game,
				'waste_storage_' + i,
				labels[i]!,
				'The robot can store <b>x2</b> as much ' + ResourceHelper.getProperName(Resource.WASTE, true) + ' in each part', 
				ResourceHelper.getIcon(Resource.WASTE),
				{[Resource.KNOWLEDGE]: baseCost * Math.pow(10, i) },
				prev, 
				function() { 
					var oldFunc = game.multipliers.has('waste_storage') ? game.multipliers.get('waste_storage')! : () => 1;
					game.multipliers.set('waste_storage', () => oldFunc() * 2);
				}));
			prev = 'waste_storage_' + i;
		}

		this.incompleteUpgrades = { ...this.upgrades };
	}
	
	initMultiplier() {
		this.multipliers.set('hotdog_storage', () => 1 );
		this.multipliers.set('energy_storage', () => 1 );
		this.multipliers.set('waste_storage', () => 1 );
	}
	
	mainLoop() {
		var now = new Date().valueOf();
		var elapsedTicks = (now - this.lastUpdate) / this.tickInterval;

		// todo: change so it's 1 tick at a time, however many have elapsed
		this.objects.forEach(function(element) {
			element.update(elapsedTicks);
		});
		this.lastUpdate = now;
		
		var anyChange = false;
		for(let achievementId in this.incompleteAchievements) {
			var achievement = this.incompleteAchievements.get(achievementId)!;
			if(!achievement.is_complete) {
				if(achievement.evaluate()) {
					this.completeAchievements.set(achievementId, achievement);
					this.incompleteAchievements.delete(achievementId);
					anyChange = true;
				}
			}
		}
		if(anyChange) {
			this.objects.forEach(function(element) {
				element.refreshDisplay();
			});
		}
	}
	
	isAchievementComplete(id: string): boolean {
		return this.completeAchievements.hasOwnProperty(id);
	}
	
	isUpgradeComplete(id: string): boolean {
		return this.completeUpgrades.hasOwnProperty(id);
	}
	
	getMultiplier(id: string): Decimal {
		return new Decimal(this.multipliers.hasOwnProperty(id) ? this.multipliers.get(id)!() : 1);
	}

	static formatWithSuffix(value: Decimal, decimals: number = 0): string {
		if(decimals > 0) {
			var fact = new Decimal(Math.pow(10, decimals));
			return value.mul(fact).floor().div(fact).toString();
		} else {
			return value.floor().toFixed(0);
		}
	}
}
