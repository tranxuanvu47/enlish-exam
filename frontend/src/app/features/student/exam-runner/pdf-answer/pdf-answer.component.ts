import { Component, ElementRef, Input, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import * as pdfjsLib from 'pdfjs-dist';

// Set worker
(pdfjsLib as any).GlobalWorkerOptions.workerSrc = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@5.4.530/build/pdf.worker.min.mjs';

@Component({
  selector: 'app-pdf-answer',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="relative inline-block">
      <div #pdfContainer></div>
      
      <!-- Answer Fields -->
      @for (field of fields; track field.id) {
        <input 
          type="text" 
          [style.left.px]="field.x"
          [style.top.px]="field.y"
          [style.width.px]="field.width"
          [style.height.px]="field.height"
          class="absolute border border-gray-300 bg-white/80 focus:bg-white text-sm px-1 rounded shadow-sm"
          (input)="onAnswerChange(field.id, $event)"
        >
      }
    </div>
  `,
  styles: [`
    :host { display: block; }
  `]
})
export class PdfAnswerComponent implements AfterViewInit {
  @Input() pdfUrl: string = '';
  @Input() fields: any[] = [];
  @ViewChild('pdfContainer') container!: ElementRef<HTMLDivElement>;

  pdfDoc: any = null;
  scale = 1.5;

  async ngAfterViewInit() {
    if (this.pdfUrl) {
      this.loadPdf(this.pdfUrl);
    }
  }

  async loadPdf(url: string) {
    const loadingTask = pdfjsLib.getDocument(url);
    this.pdfDoc = await loadingTask.promise;
    this.renderPage(1);
  }

  async renderPage(pageIds: number) {
    const page = await this.pdfDoc.getPage(pageIds);
    const viewport = page.getViewport({ scale: this.scale });

    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    canvas.height = viewport.height;
    canvas.width = viewport.width;
    canvas.className = 'border shadow-lg mb-4';

    if (this.container && this.container.nativeElement) {
      this.container.nativeElement.innerHTML = '';
      this.container.nativeElement.appendChild(canvas);
    }

    await page.render({ canvasContext: context, viewport: viewport }).promise;
  }

  onAnswerChange(fieldId: string, event: Event) {
    const value = (event.target as HTMLInputElement).value;
    console.log('Answer:', fieldId, value);
    // TODO: Emit answer event
  }
}
