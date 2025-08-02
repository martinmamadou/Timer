import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-timer',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './timer.component.html',
  styleUrls: ['./timer.component.scss']
})
export class TimerComponent implements OnInit, OnDestroy {
  timeLeft: number = 180; // 3 minutes par défaut
  totalTime: number = 180;
  isRunning: boolean = false;
  currentRound: number = 1;
  totalRounds: number = 12;
  completedRounds: number = 0;
  isRestTime: boolean = false;
  restTimeLeft: number = 60; // 1 minute de repos par défaut
  totalRestTime: number = 60;
  interval: any;

  // Sons
  private audioContext: AudioContext | null = null;

  ngOnInit() {
    this.initAudio();
    this.loadSettings();
  }

  ngOnDestroy() {
    this.stopTimer();
  }

  private initAudio() {
    try {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    } catch (error) {
      console.log('Audio non supporté');
    }
  }

  private createCountdownSound() {
    if (!this.audioContext) return;

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime);
    oscillator.frequency.setValueAtTime(600, this.audioContext.currentTime + 0.1);

    gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1);

    oscillator.start(this.audioContext.currentTime);
    oscillator.stop(this.audioContext.currentTime + 0.1);
  }

  private createEndSound() {
    if (!this.audioContext) return;

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    oscillator.frequency.setValueAtTime(400, this.audioContext.currentTime);
    oscillator.frequency.setValueAtTime(300, this.audioContext.currentTime + 0.2);
    oscillator.frequency.setValueAtTime(200, this.audioContext.currentTime + 0.4);

    gainNode.gain.setValueAtTime(0.5, this.audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.5);

    oscillator.start(this.audioContext.currentTime);
    oscillator.stop(this.audioContext.currentTime + 0.5);
  }

  private playCountdownSound() {
    if (this.audioContext) {
      this.createCountdownSound();
    }
  }

  private playEndSound() {
    if (this.audioContext) {
      this.createEndSound();
    }
  }

  startTimer() {
    if (!this.isRunning) {
      this.isRunning = true;
      this.interval = setInterval(() => {
        if (this.isRestTime) {
          this.restTimeLeft--;

          // Son pour les 3 dernières secondes de repos
          if (this.restTimeLeft <= 3 && this.restTimeLeft > 0) {
            this.playCountdownSound();
          }

          // Fin du temps de repos
          if (this.restTimeLeft === 0) {
            this.playEndSound();
            this.stopTimer();
            this.startNextRound();
          }
        } else {
          this.timeLeft--;

          // Son pour les 3 dernières secondes
          if (this.timeLeft <= 3 && this.timeLeft > 0) {
            this.playCountdownSound();
          }

          // Fin du round
          if (this.timeLeft === 0) {
            this.playEndSound();
            this.stopTimer();
            this.completedRounds++;
            this.startRestTime();
          }
        }
      }, 1000);
    }
  }

  pauseTimer() {
    this.isRunning = false;
    if (this.interval) {
      clearInterval(this.interval);
    }
  }

  resetTimer() {
    this.pauseTimer();
    this.currentRound = 1;
    this.completedRounds = 0;
    this.isRestTime = false;
    this.timeLeft = this.totalTime;
    this.restTimeLeft = this.totalRestTime;
  }

  stopTimer() {
    this.pauseTimer();
  }

  private startRestTime() {
    if (this.currentRound < this.totalRounds) {
      this.isRestTime = true;
      this.restTimeLeft = this.totalRestTime;
      this.startTimer();
    } else {
      // Fin de tous les rounds
      this.resetTimer();
    }
  }

  private startNextRound() {
    this.currentRound++;
    this.isRestTime = false;
    this.timeLeft = this.totalTime;
    this.startTimer();
  }

  private loadSettings() {
    const savedTime = localStorage.getItem('boxingTimerTime');
    if (savedTime) {
      this.totalTime = parseInt(savedTime);
      this.timeLeft = this.totalTime;
    }

    const savedRestTime = localStorage.getItem('boxingTimerRestTime');
    if (savedRestTime) {
      this.totalRestTime = parseInt(savedRestTime);
      this.restTimeLeft = this.totalRestTime;
    }

    const savedTotalRounds = localStorage.getItem('boxingTimerTotalRounds');
    if (savedTotalRounds) {
      this.totalRounds = parseInt(savedTotalRounds);
    }
  }

  get formattedTime(): string {
    const time = this.isRestTime ? this.restTimeLeft : this.timeLeft;
    const minutes = Math.floor(time / 60);
    const seconds = time % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }

  get progressPercentage(): number {
    if (this.isRestTime) {
      return ((this.totalRestTime - this.restTimeLeft) / this.totalRestTime) * 100;
    } else {
      return ((this.totalTime - this.timeLeft) / this.totalTime) * 100;
    }
  }

  get roundDisplay(): string {
    return `${this.currentRound} / ${this.totalRounds}`;
  }
} 