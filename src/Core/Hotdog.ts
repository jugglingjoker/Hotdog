import { Decimal } from "decimal.js"
import { Game } from "./Game.js"
import { BaseObject } from "./BaseObject.js";
import { Hatch } from "./Hatch.js"
import { Resource } from "./Resource.js";

export class Hotdog extends BaseObject {

    protected readonly value: Decimal;
    protected readonly drawObject: JQuery<HTMLObjectElement>;
    
    constructor(game: Game, hatch: Hatch, partialTicks: number, value: Decimal.Value) {
        super(game);
        
        this.value = new Decimal(value);
        
        var target = $('.robot-hatch-hotdogs');
        this.drawObject = $('<div class="hotdog-object"></div>');
        this.drawObject.css({ left: (((target?.width() ?? 0) - 10) - this.drawObject.width()!) * Math.random() / 2 });       
        
        var degree = 360 * Math.random();
        this.drawObject.css({
            '-webkit-transform' : 'rotate('+degree+'deg)',
            '-moz-transform' : 'rotate('+degree+'deg)',  
            '-ms-transform' : 'rotate('+degree+'deg)',  
            '-o-transform' : 'rotate('+degree+'deg)',  
            'transform' : 'rotate('+degree+'deg)'
        });
            
        target.prepend(this.drawObject);
        this.update(partialTicks);
    }

    isRemoved(): boolean {
        return this.currentTicks >= this.getTicksToFall();
    }
    
    update(elapsedTicks: number) {
        this.currentTicks = Math.min(this.currentTicks + elapsedTicks, this.getTicksToFall());
        var start = -1 * (this.drawObject?.height() ?? 0);
        var end = $('.robot-hatch-hotdogs').height() ?? 0;
        this.drawObject.css({ top: this.currentTicks / this.getTicksToFall() * (end - start) + start });
    }
    
    getTicksToFall(): number {
        return 0.5 * 1000 / this.game.tickInterval;
    }
    
    remove() {
        this.game.robot?.addResource(this.value, Resource.HOTDOG);
        this.drawObject.remove();
    }
}