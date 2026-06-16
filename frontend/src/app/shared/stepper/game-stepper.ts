import { Component } from '@angular/core';
import { CdkStepper } from '@angular/cdk/stepper';
import { NgTemplateOutlet } from '@angular/common';

@Component({
  selector: 'game-stepper',
  standalone: true,
  imports: [NgTemplateOutlet],
  templateUrl: './game-stepper.html',
  styleUrl: './game-stepper.css',
  providers: [{ provide: CdkStepper, useExisting: GameStepper }],
})
export class GameStepper extends CdkStepper {
  goTo(index: number) {
    this.selectedIndex = index;
  }
}
