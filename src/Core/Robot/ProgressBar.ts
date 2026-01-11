import { ProgressBar } from "../ProgressBar.js";
import { ResourceHelper, type Resource } from "../Resource.js";
import type { Robot } from "../Robot.js";

export class RobotProgressBar extends ProgressBar {
	constructor(
        protected readonly robot: Robot, 
        protected readonly type: Resource) {
		super(
            $(''),
            () => robot.getResourceCount(type),
            () => robot.getResourceMax(type)
        );

		this.displayObject = $('<div class="robot-tank"></div>');
				
        var icon = $('<div></div>')
            .addClass('icon')
            .html(ResourceHelper.getIcon(this.type));
            
        var progressBar = $('<div>')
            .attr('id', this.getId())
            .addClass('tank-progress-bar progress-bar');

        var label = $('<div></div>').addClass('label');
        label.append($('<div></div>').addClass('type').html(ResourceHelper.getProperName(this.type, true)));
        label.append($('<div></div>').addClass('count').html('<span class="current"></span><span class="divider">/</span><span class="max"></span>'));
        
        var fill = $('<div></div>').addClass('fill').append(label.clone());
        
        progressBar.append(label.clone());
        progressBar.append(fill.clone());
        
        this.displayObject.append(icon);
        this.displayObject.append(progressBar);
	}

	getId() {
		return 'robot-' + ResourceHelper.getClass(this.type) + '-count';
	}
}