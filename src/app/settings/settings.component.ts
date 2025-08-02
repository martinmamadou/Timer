import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.scss']
})
export class SettingsComponent implements OnInit {
  roundDuration: number = 3; // minutes
  roundDurationSeconds: number = 180;
  restDuration: number = 1; // minutes
  restDurationSeconds: number = 60;
  totalRounds: number = 12;

  presetDurations = [
    { name: '1 minute', value: 1 },
    { name: '2 minutes', value: 2 },
    { name: '3 minutes', value: 3 },
    { name: '5 minutes', value: 5 },
    { name: '10 minutes', value: 10 }
  ];

  presetRestDurations = [
    { name: '30 secondes', value: 0.5 },
    { name: '1 minute', value: 1 },
    { name: '2 minutes', value: 2 },
    { name: '3 minutes', value: 3 }
  ];

  presetTotalRounds = [
    { name: '6 rounds', value: 6 },
    { name: '8 rounds', value: 8 },
    { name: '10 rounds', value: 10 },
    { name: '12 rounds', value: 12 }
  ];

  ngOnInit() {
    this.loadSettings();
  }

  onDurationChange() {
    this.roundDurationSeconds = this.roundDuration * 60;
    this.saveSettings();
  }

  onRestDurationChange() {
    this.restDurationSeconds = this.restDuration * 60;
    this.saveSettings();
  }

  onTotalRoundsChange() {
    this.saveSettings();
  }

  onPresetSelect(minutes: number) {
    this.roundDuration = minutes;
    this.roundDurationSeconds = minutes * 60;
    this.saveSettings();
  }

  onPresetRestSelect(minutes: number) {
    this.restDuration = minutes;
    this.restDurationSeconds = minutes * 60;
    this.saveSettings();
  }

  onPresetRoundsSelect(rounds: number) {
    this.totalRounds = rounds;
    this.saveSettings();
  }

  private loadSettings() {
    const savedTime = localStorage.getItem('boxingTimerTime');
    if (savedTime) {
      this.roundDurationSeconds = parseInt(savedTime);
      this.roundDuration = this.roundDurationSeconds / 60;
    }

    const savedRestTime = localStorage.getItem('boxingTimerRestTime');
    if (savedRestTime) {
      this.restDurationSeconds = parseInt(savedRestTime);
      this.restDuration = this.restDurationSeconds / 60;
    }

    const savedTotalRounds = localStorage.getItem('boxingTimerTotalRounds');
    if (savedTotalRounds) {
      this.totalRounds = parseInt(savedTotalRounds);
    }
  }

  private saveSettings() {
    localStorage.setItem('boxingTimerTime', this.roundDurationSeconds.toString());
    localStorage.setItem('boxingTimerRestTime', this.restDurationSeconds.toString());
    localStorage.setItem('boxingTimerTotalRounds', this.totalRounds.toString());
  }

  get formattedDuration(): string {
    const minutes = Math.floor(this.roundDurationSeconds / 60);
    const seconds = this.roundDurationSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }

  get formattedRestDuration(): string {
    const minutes = Math.floor(this.restDurationSeconds / 60);
    const seconds = this.restDurationSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }
} 