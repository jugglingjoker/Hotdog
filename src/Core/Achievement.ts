export class Achievement {

    private _is_complete: boolean;

	constructor(
        public readonly id: string, 
        public readonly label: string, 
        public readonly trigger: () => boolean, 
        is_complete: boolean = false) {
        this._is_complete = is_complete;
	}

    public get is_complete() {
        return this._is_complete;
    }

    private set is_complete(value: boolean) {
        this._is_complete = value;
    }

	evaluate() {
		if(this.trigger() && !this.is_complete) {
			this.is_complete = true;
		}
		return this.is_complete;
	}
}