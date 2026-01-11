import { Decimal } from "decimal.js"
import { BaseObject } from "./BaseObject.js";

export enum Resource {
    EXPERIENCE = '000',
	HOTDOG = '001',
	WASTE = '002',
	ENERGY = '003',
	KNOWLEDGE = '004',
	MONEY = '005',
}

export abstract class ResourceTank<T extends BaseObject, R extends Resource = Resource> {	

	private _count: Decimal;
	private _maxFunc: () => Decimal;
    
	constructor(
		public readonly attachedTo: T, 
		public readonly type: R,
		count: Decimal.Value, 
		max: (() => Decimal) | Decimal.Value | null = null) {
		this.attachedTo = attachedTo;
		this._count = new Decimal(count);
		
		if(typeof max === "function") {
			this._maxFunc = max;
		} else {
			this._maxFunc = () => {
				return new Decimal(max ?? Number.MAX_SAFE_INTEGER);
			};
		}
	}
	
	public get count(): Decimal {
        return this._count;
    }

    protected set count(value: Decimal.Value) {
        this._count = new Decimal(value);
    }

	public get max(): Decimal {
		return this._maxFunc();
	}
	
	canAdd(value: Decimal.Value, type: Resource): boolean {
		return type === this.type && this.count.add(value).lt(this.max);
	}
	
	add(value: Decimal.Value, type: Resource): boolean {
		// todo: return how much wasn't added
		if(this.canAdd(value, type)) {
			this.count = Decimal.min(this.count.plus(value), this.max);
			return true;
		} else {
			return false;
		}
	}
	
	canRemove(value: Decimal.Value, type: Resource): boolean {
		return type === this.type && this.count.gte(value);
	}
	
	remove(value: Decimal.Value, type: Resource): boolean {
		// todo: return how much wasn't removed
		if(this.canRemove(value, type)) {
			this.count = Decimal.max(this.count.minus(value), 0);
			return true;
		} else {
			return false;
		}
	}
}

export type ResourceMap<T> = {
	[K in Resource]: T
}

export type ResourceCosts = Partial<ResourceMap<Decimal.Value | (() => Decimal)>>

export class ResourceHelper {
	public static getProperName(type: Resource, isPlural: boolean = false) {
		switch(type) {
			case Resource.HOTDOG:
				return 'Hot Dog' + (isPlural ? 's': '');
			case Resource.WASTE:
				return 'Waste';
			case Resource.ENERGY:
				return 'Energy';
			case Resource.KNOWLEDGE:
				return 'Knowledge';
			case Resource.MONEY:
				return 'Dollars';
			case Resource.EXPERIENCE:
				return 'XP';
			default:
				return 'Unknown';
		}
	}
	
	public static getName(type: Resource, isPlural: boolean = false) {
		return this.getProperName(type, isPlural).toLowerCase();
	}
	
	public static getClass(type: Resource) {
		switch(type) {
			case Resource.HOTDOG:
				return 'hotdog';
			case Resource.WASTE:
				return 'waste';
			case Resource.ENERGY:
				return 'energy';
			case Resource.KNOWLEDGE:
				return 'knowledge';
			case Resource.MONEY:
				return 'dollars';
			case Resource.EXPERIENCE:
				return 'experience';
			default:
				return 'unknown';
		}
	}
	
	static getIcon(type: Resource, withSpan: boolean = false) {
		var icon = '';
		switch(type) {
			case Resource.HOTDOG:
				icon = '\uD83C\uDF2D';
				break;
			case Resource.WASTE:
				icon = '\u2623\uFE0F';
				break;
			case Resource.ENERGY:
				icon = '\uD83D\uDD0B';
				break;
			case Resource.KNOWLEDGE:
				icon = '\uD83E\uDDEA';
				break;
			case Resource.MONEY:
				icon = '\uD83E\uDE99';
				break;
			case Resource.EXPERIENCE:
				icon = '\uD83E\uDDE0';
				break;
			default:
				icon = '\u2754';
				break;
		}
		return (withSpan ? '<span class="icon">' : '') + icon + (withSpan ? '</span>' : '');
	}
	
	static getExperienceMultiplier(type: Resource) {
		switch(type) {
			case Resource.HOTDOG:
				return 1;
			case Resource.ENERGY:
				return 1;
			default:
				return 0;
		}
	}
}

