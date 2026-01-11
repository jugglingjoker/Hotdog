import { Game } from "./Game.js";
import { Decimal } from "decimal.js";

export class ProgressBar {

	private _displayObject: JQuery<HTMLElement>;

	protected readonly digits: number;
	protected readonly isHorizontal: boolean;
	protected readonly countFunc: (() => Decimal);
	protected readonly maxCountFunc: (() => Decimal);

	constructor(displayObject: JQuery<HTMLElement>, countFunc: () => Decimal, maxCountFunc: () => Decimal, digits: number = 2, isHorizontal: boolean = true) {
		this._displayObject = displayObject;
		this.digits = digits;
		this.isHorizontal = isHorizontal;
		this.countFunc = countFunc;
		this.maxCountFunc = maxCountFunc;
	}

	protected oldCount: Decimal = new Decimal(0);
	protected oldMaxCount: Decimal = new Decimal(0);

	public get displayObject() : JQuery<HTMLElement> {
		return this._displayObject;
	} 

	protected set displayObject(value: JQuery<HTMLElement>) {
		this._displayObject = value;
	} 

	public refreshDisplay() {
		var count = this.countFunc();
		var maxCount = this.maxCountFunc();
			if(!count.equals(this.oldCount) || !maxCount.equals(this.oldMaxCount)) {
			this.oldCount = count;
			this.oldMaxCount = maxCount;
			if(this.displayObject != null) {
				this.displayObject.find('.current').html(Game.formatWithSuffix(count));
				this.displayObject.find('.max').html(Game.formatWithSuffix(maxCount));
				if(this.isHorizontal) {
					this.displayObject.find('.fill').width(count.div(maxCount).mul(100) + "%").height("100%");
				} else {
					this.displayObject.find('.fill').height(count.div(maxCount).mul(100) + "%").width("100%");
				}
			}
		}
	}
}