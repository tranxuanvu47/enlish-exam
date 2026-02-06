import { Component, ElementRef, Input, ViewChild, AfterViewInit, inject, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import * as pdfjsLib from 'pdfjs-dist';

// Set worker source
(pdfjsLib as any).GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/pdf.worker.min.mjs'; // Updated to match user error report, actually the error said API 5.4.530 and Worker 4.10.38. Wait, if I change it to 5.4.530 it should be fixed.
// The error message says: API version "5.4.530" does not match the Worker version "4.10.38".
// This means the installed package is 5.4.530, but the hardcoded URL is 4.10.38.
// I need to find the correct CDN URL for 5.4.530.
// Trying to stick to the plan: Update to 5.4.530.
(pdfjsLib as any).GlobalWorkerOptions.workerSrc = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@5.4.530/build/pdf.worker.min.mjs';

export interface PdfField {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  page: number;
  value?: string;
  answer?: string;
}

@Component({
  selector: 'app-pdf-editor',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './pdf-editor.component.html',
  styleUrl: './pdf-editor.component.css'
})
export class PdfEditorComponent implements AfterViewInit {
  @Input() pdfUrl: string = '';
  @Output() fieldCreated = new EventEmitter<PdfField>();
  @ViewChild('pdfContainer') container!: ElementRef<HTMLDivElement>;

  pdfDoc: any = null;
  fields: PdfField[] = [];
  scale = 2.0;

  // Drag state
  isDragging = false;
  dragStart = { x: 0, y: 0 };
  dragEnd = { x: 0, y: 0 };
  currentPage = 1;
  currentCanvas: HTMLCanvasElement | null = null;

  async ngAfterViewInit() {
    if (this.pdfUrl) {
      await this.loadPdf(this.pdfUrl);
    }
  }

  async loadPdf(url: string) {
    const loadingTask = pdfjsLib.getDocument(url);
    this.pdfDoc = await loadingTask.promise;
    await this.renderAllPages();
  }

  async renderAllPages() {
    const numPages = this.pdfDoc.numPages;

    // Clear container
    if (this.container && this.container.nativeElement) {
      this.container.nativeElement.innerHTML = '';
    }

    // Render each page
    for (let pageNum = 1; pageNum <= numPages; pageNum++) {
      await this.renderPage(pageNum);
    }
  }

  async renderPage(pageNum: number) {
    const page = await this.pdfDoc.getPage(pageNum);
    const viewport = page.getViewport({ scale: this.scale });

    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    canvas.height = viewport.height;
    canvas.width = viewport.width;
    canvas.className = 'border shadow-lg mb-4 cursor-crosshair w-full h-auto'; // Responsive width
    canvas.dataset['page'] = pageNum.toString();

    // Check if container exists before appending
    if (this.container && this.container.nativeElement) {
      this.container.nativeElement.appendChild(canvas);

      // Add Drag Listeners for Field Selection
      canvas.addEventListener('mousedown', (e) => this.onMouseDown(e, pageNum, canvas));
      canvas.addEventListener('mousemove', (e) => this.onMouseMove(e, canvas));
      canvas.addEventListener('mouseup', (e) => this.onMouseUp(e, viewport, pageNum));
    }

    await page.render({ canvasContext: context, viewport: viewport }).promise;
  }

  onMouseDown(event: MouseEvent, pageNum: number, canvas: HTMLCanvasElement) {
    this.isDragging = true;
    this.currentPage = pageNum;
    this.currentCanvas = canvas;
    const rect = canvas.getBoundingClientRect();
    this.dragStart = {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top
    };
  }

  onMouseMove(event: MouseEvent, canvas: HTMLCanvasElement) {
    if (!this.isDragging || this.currentCanvas !== canvas) return;

    const rect = canvas.getBoundingClientRect();
    this.dragEnd = {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top
    };

    // Draw selection rectangle (optional visual feedback)
    // You could add a temporary overlay here
  }

  onMouseUp(event: MouseEvent, viewport: any, pageNum: number) {
    if (!this.isDragging) return;

    this.isDragging = false;
    const rect = (event.target as HTMLCanvasElement).getBoundingClientRect();
    this.dragEnd = {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top
    };

    const x = Math.min(this.dragStart.x, this.dragEnd.x);
    const y = Math.min(this.dragStart.y, this.dragEnd.y);
    const w = Math.abs(this.dragEnd.x - this.dragStart.x);
    const h = Math.abs(this.dragEnd.y - this.dragStart.y);

    // Only create field if drag distance is significant
    if (w > 10 && h > 10) {
      const field: PdfField = {
        id: crypto.randomUUID(),
        x, y, w, h,
        page: pageNum,
        answer: ''
      };

      this.fields.push(field);
      this.fieldCreated.emit(field);

      // Draw field on canvas (visual feedback)
      this.drawFieldOnCanvas(this.currentCanvas!, field);
    }
  }

  drawFieldOnCanvas(canvas: HTMLCanvasElement, field: PdfField) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 2;
    ctx.strokeRect(field.x, field.y, field.w, field.h);

    ctx.fillStyle = 'rgba(59, 130, 246, 0.1)';
    ctx.fillRect(field.x, field.y, field.w, field.h);
  }

  scrollToPosition(x: number, y: number, page: number) {
    console.log('scrollToPosition called:', { x, y, page, scale: this.scale });

    // Target the PDF viewer container specifically
    const pdfContainer = document.getElementById('pdfViewerContainer');
    if (!pdfContainer) {
      console.error('PDF container not found');
      return;
    }

    const canvases = pdfContainer.querySelectorAll('canvas');

    console.log('Found canvases:', canvases.length);
    console.log('Looking for page:', page, 'index:', page - 1);
    console.log('Container scroll dimensions:', {
      scrollHeight: pdfContainer.scrollHeight,
      scrollWidth: pdfContainer.scrollWidth,
      clientHeight: pdfContainer.clientHeight,
      clientWidth: pdfContainer.clientWidth
    });

    if (canvases && canvases.length >= page) {
      const targetCanvas = canvases[page - 1] as HTMLElement;
      const canvasTop = targetCanvas.offsetTop;

      const targetX = x * this.scale;
      const targetY = y * this.scale;

      const scrollLeft = Math.max(0, targetX - 100);
      const scrollTop = Math.max(0, canvasTop + targetY - 100);

      console.log('Scrolling to:', { scrollLeft, scrollTop, canvasTop, targetX, targetY });

      pdfContainer.scrollTo({
        left: scrollLeft,
        top: scrollTop,
        behavior: 'smooth'
      });

      // Verify scroll happened
      setTimeout(() => {
        console.log('After scroll:', {
          scrollLeft: pdfContainer.scrollLeft,
          scrollTop: pdfContainer.scrollTop
        });
      }, 500);
    } else {
      console.error('Canvas not found for page:', page);
    }
  }
}
