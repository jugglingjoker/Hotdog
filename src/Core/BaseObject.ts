import {Game} from "./Game.js"

export class BaseObject {

	public readonly game: Game;

	public currentTicks: number = 0;

	protected _ticksPerAction: () => number;
	protected action: null | ((ticks: number) => void);
	protected values: Map<string, any>;

	constructor(game: Game) {
		this.game = game;
		this._ticksPerAction = function() { return Number.MAX_SAFE_INTEGER; };
		this.action = null;
		this.values = new Map<string, any>;
	}

	public get ticksPerAction(): number {
		return this._ticksPerAction();
	}

	public init() {
		this.currentTicks = 0;
	}

	public update(elapsedTicks: number) {
		if(this.action != null) {
			var unusedTicks = elapsedTicks;
			var remainingTicksToAction = 0;
			do {
				remainingTicksToAction = this.ticksPerAction - this.currentTicks;
				if(remainingTicksToAction >= unusedTicks) {
					this.currentTicks += unusedTicks;
					unusedTicks = 0;
				} else {
					this.currentTicks = 0;
					unusedTicks -= remainingTicksToAction;
					this.action(remainingTicksToAction);
				}
			} while (unusedTicks > 0);
		}
	}

	public getValue<T>(key: string) : T | null {
		return this.values.has(key) ? this.values.get(key) as T : null;
	}

	public setValue<T>(key: string, value: T) {
		this.values.set(key, value);
	}

	public getFlag(key: string) : boolean {
		return this.getValue<boolean>(key) ?? false;
	}

	public setFlag(key: string, value: boolean) {
		this.setValue(key, value);
	}
}