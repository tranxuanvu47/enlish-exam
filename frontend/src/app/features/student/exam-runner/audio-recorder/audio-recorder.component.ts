import { Component, EventEmitter, Output, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-audio-recorder',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule],
  template: `
    <div class="flex items-center gap-4 p-4 border rounded bg-gray-50">
      <button mat-fab color="warn" *ngIf="!isRecording" (click)="startRecording()">
        <mat-icon>mic</mat-icon>
      </button>
      <button mat-fab color="accent" *ngIf="isRecording" (click)="stopRecording()">
        <mat-icon>stop</mat-icon>
      </button>

      <div class="flex-1">
        <p *ngIf="isRecording" class="text-red-500 font-bold animate-pulse">Recording... {{ recordingTime }}s</p>
        <audio *ngIf="audioUrl" [src]="audioUrl" controls class="w-full mt-2"></audio>
      </div>
    </div>
  `
})
export class AudioRecorderComponent {
  @Output() audioRecorded = new EventEmitter<Blob>();

  private mediaRecorder: MediaRecorder | null = null;
  private chunks: Blob[] = [];

  isRecording = false;
  recordingTime = 0;
  audioUrl: string | null = null;
  private timerInterval: any;

  constructor(private cdr: ChangeDetectorRef) { }

  async startRecording() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.mediaRecorder = new MediaRecorder(stream);
      this.chunks = [];

      this.mediaRecorder.ondataavailable = (e) => this.chunks.push(e.data);
      this.mediaRecorder.onstop = () => {
        const blob = new Blob(this.chunks, { type: 'audio/webm' });
        this.audioUrl = URL.createObjectURL(blob);
        this.audioRecorded.emit(blob);
        this.stopTimer();
      };

      this.mediaRecorder.start();
      this.isRecording = true;
      this.startTimer();
    } catch (err) {
      console.error('Error accessing microphone:', err);
    }
  }

  stopRecording() {
    if (this.mediaRecorder && this.isRecording) {
      this.mediaRecorder.stop();
      this.isRecording = false;
      this.mediaRecorder.stream.getTracks().forEach(track => track.stop());
    }
  }

  private startTimer() {
    this.recordingTime = 0;
    this.timerInterval = setInterval(() => {
      this.recordingTime++;
      this.cdr.detectChanges();
    }, 1000);
  }

  private stopTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
    }
  }
}
