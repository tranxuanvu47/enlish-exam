import { Component, OnInit, inject, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatInputModule } from '@angular/material/input';
import { MatRadioModule } from '@angular/material/radio';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { ExamService } from '../../../core/services/exam.service';
import * as pdfjsLib from 'pdfjs-dist';

@Component({
  selector: 'app-exam-runner',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatProgressBarModule, MatInputModule, MatRadioModule, MatCheckboxModule, MatIconModule, FormsModule],
  templateUrl: './exam-runner.component.html',
  styleUrl: './exam-runner.component.css'
})
export class ExamRunnerComponent implements OnInit, AfterViewInit {
  private route = inject(ActivatedRoute);
  private examService = inject(ExamService);
  private router = inject(Router);

  @ViewChild('pdfCanvas') pdfCanvas!: ElementRef<HTMLCanvasElement>;

  exam: any = null;
  pdfUrl: string | null = null;
  questions: any[] = [];
  answers: { [questionId: string]: any } = {};

  pdfDoc: any = null;
  currentPage = 1;
  totalPages = 0;
  scale = 0.5; // Smaller scale for compact view
  pageRendering = false;

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadExam(id);
    }
  }

  ngAfterViewInit() {
    // PDF.js worker configuration - use CDN to avoid local file issues
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@5.4.530/build/pdf.worker.min.mjs';
  }

  loadExam(examId: string) {
    this.examService.getExam(examId).subscribe({
      next: (exam: any) => {
        this.exam = exam;

        if (exam.sections && exam.sections.length > 0) {
          const section = exam.sections[0];
          this.pdfUrl = section.pdfUrl;
          this.questions = section.questions.map((q: any) => ({
            ...q,
            coords: q.config?.pdfCoordinates || {}
          }));

          // Initialize answers
          this.questions.forEach(q => {
            this.answers[q.id] = q.type === 'MCQ' ? [] : '';
          });

          // Load PDF
          if (this.pdfUrl) {
            this.loadPdf(this.pdfUrl);
          }
        }
      },
      error: (err: any) => {
        console.error('Error loading exam:', err);
        alert('Failed to load exam.');
      }
    });
  }

  async loadPdf(url: string) {
    try {
      const loadingTask = pdfjsLib.getDocument(url);
      this.pdfDoc = await loadingTask.promise;
      this.totalPages = this.pdfDoc.numPages;
      console.log('PDF loaded, total pages:', this.totalPages);

      // Render first page
      this.renderPage(this.currentPage);
    } catch (error) {
      console.error('Error loading PDF:', error);
    }
  }

  async renderPage(pageNum: number) {
    if (this.pageRendering) return;
    this.pageRendering = true;

    try {
      const page = await this.pdfDoc.getPage(pageNum);
      const viewport = page.getViewport({ scale: this.scale });

      const canvas = this.pdfCanvas.nativeElement;
      const context = canvas.getContext('2d');
      if (!context) {
        this.pageRendering = false;
        return;
      }

      canvas.height = viewport.height;
      canvas.width = viewport.width;

      const renderContext = {
        canvasContext: context,
        viewport: viewport
      };

      await page.render(renderContext).promise;
      this.pageRendering = false;
      console.log(`Page ${pageNum} rendered successfully`);
    } catch (error) {
      console.error('Error rendering page:', error);
      this.pageRendering = false;
    }
  }

  getQuestionsForPage(page: number) {
    return this.questions.filter(q => q.coords?.page === page);
  }

  toggleAnswer(questionId: string, option: string, allowMultiple: boolean) {
    if (allowMultiple) {
      const current = this.answers[questionId] || [];
      const index = current.indexOf(option);
      if (index > -1) {
        current.splice(index, 1);
      } else {
        current.push(option);
      }
      this.answers[questionId] = current;
    } else {
      this.answers[questionId] = [option];
    }
  }

  isSelected(questionId: string, option: string): boolean {
    const answer = this.answers[questionId];
    return Array.isArray(answer) ? answer.includes(option) : answer === option;
  }

  submitExam() {
    // Calculate score
    let correctCount = 0;
    const totalQuestions = this.questions.length;

    console.log('=== GRADING DEBUG ===');
    console.log('Questions:', this.questions);
    console.log('User Answers:', this.answers);

    this.questions.forEach(question => {
      const userAnswer = this.answers[question.id];
      // correctAnswers is stored in config object
      const correctAnswer = question.config?.correctAnswers || question.correctAnswers || question.correctAnswer;

      console.log(`\nQ${question.order}:`, {
        id: question.id,
        type: question.type,
        userAnswer,
        correctAnswer,
        userType: Array.isArray(userAnswer) ? 'array' : typeof userAnswer,
        correctType: Array.isArray(correctAnswer) ? 'array' : typeof correctAnswer
      });

      if (question.type === 'MULTIPLE_CHOICE' || question.type === 'MCQ') {
        // For multiple choice, compare arrays
        if (Array.isArray(userAnswer) && Array.isArray(correctAnswer)) {
          const sortedUser = [...userAnswer].sort();
          const sortedCorrect = [...correctAnswer].sort();
          const match = JSON.stringify(sortedUser) === JSON.stringify(sortedCorrect);
          console.log('Array comparison:', { sortedUser, sortedCorrect, match });
          if (match) {
            correctCount++;
          }
        } else if (userAnswer === correctAnswer) {
          console.log('Direct comparison: MATCH');
          correctCount++;
        } else {
          console.log('Direct comparison: NO MATCH');
        }
      } else if (question.type === 'FILL_IN_BLANK' || question.type === 'FIB') {
        // For fill in blank, case-insensitive comparison
        const userText = (userAnswer || '').toString().trim().toLowerCase();
        const correctText = (correctAnswer || '').toString().trim().toLowerCase();
        if (userText === correctText) {
          correctCount++;
        }
      }
    });

    const score = totalQuestions > 0 ? (correctCount / totalQuestions * 100).toFixed(1) : 0;

    console.log('Exam Results:', {
      correct: correctCount,
      total: totalQuestions,
      score: score + '%',
      answers: this.answers
    });

    alert(`Exam Submitted!\n\nScore: ${score}%\nCorrect: ${correctCount}/${totalQuestions}`);
    this.router.navigate(['/teacher/exams']);
  }

  previousPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.renderPage(this.currentPage);
    }
  }

  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.renderPage(this.currentPage);
    }
  }
}
