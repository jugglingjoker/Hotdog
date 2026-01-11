import { Resource } from "./Resource.js";

export abstract class Action {
	
	public readonly id: string;
	public active: boolean;
	public disabled: boolean;
	public readonly displayObject: JQuery<HTMLElement>;

	protected action: ((elapsedTicks: number) => void) | null;

	constructor(id: string, active: boolean, disabled: boolean = false) {
		this.id = id;
		this.active = active;
		this.disabled = false;
		this.action = null;
		
		this.displayObject = $('<button></button>')
			.addClass('robot-action')
			.attr('type', 'button')
			.attr('id', this.getId())
			.on('click', this, function(event) { event.data.toggle(); });
		
		var label = $('<div class="label"></div>')
			.append($('<div class="title action-title">' + this.getTitle() + '</div>'))
			.append($('<div class="desc action-desc"><div class="text">' + this.getDescription() + '</div></div>'));
			
		var resources = $('<div class="resources"></div>');

		this.displayObject.append($('<span>').append(label).append(resources));
	}

	abstract getTitle(): string;
	
	abstract getDescription(): string;

	abstract toggle(): void;
	
	formatChange(value: number, type: Resource): string {
		if(value !== 0) {
			var typeString = '';
			switch(type) {
				case Resource.HOTDOG:
					typeString = 'hot dogs';
					break;
				case Resource.WASTE:
					typeString = 'waste';
					break;
				case Resource.ENERGY:
					typeString = 'energy';
					break;
				default:
					break;
			}
			return (value > 0 ? '+' : '') + value + (typeString.length > 0 ? ' ' : '') + typeString;
		} else {
			return '';
		}
	}
	
	refreshDisplay() {
		this.displayObject.find('.action-title').html(this.getTitle());
		this.displayObject.find('.action-desc .text').html(this.getDescription());
		if(this.active) {
			this.displayObject.addClass('active');
		} else {
			this.displayObject.removeClass('active');
		}
		if(this.disabled) {
			this.displayObject.attr('disabled', 'true');
		} else {
			this.displayObject.removeAttr('disabled');
		}
	}

	

	getId(asSelector: boolean = false): string {
		return (asSelector ? '#' : '') + this.id;
	}
	
	getIsVisible(): boolean {
		return true;
	}

	update(elapsedTicks: number) {
		if(this.action !== null) {
			this.action(elapsedTicks);
		}
	}
}
