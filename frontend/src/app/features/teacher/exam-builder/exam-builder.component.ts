import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { MatStepperModule } from '@angular/material/stepper';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { MatRadioModule } from '@angular/material/radio';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { ExamService } from '../../../core/services/exam.service';
import { PdfEditorComponent } from './pdf-editor/pdf-editor.component';
import { Question, QuestionType, FillInBlankQuestion, MultipleChoiceQuestion } from '../../../models/question.model';
import { HttpClient } from '@angular/common/http';

import { MatFormFieldModule } from '@angular/material/form-field';
import { MatDialogModule } from '@angular/material/dialog';


@Component({
  selector: 'app-exam-builder',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, MatInputModule, MatButtonModule, MatStepperModule, MatSelectModule, MatIconModule, PdfEditorComponent, MatFormFieldModule, MatRadioModule, MatCardModule, MatCheckboxModule, MatDialogModule],
  templateUrl: './exam-builder.component.html',
  styleUrl: './exam-builder.component.css'
})
export class ExamBuilderComponent implements OnInit {
  private fb = inject(FormBuilder);
  private examService = inject(ExamService);
  private http = inject(HttpClient);
  private route = inject(ActivatedRoute);

  examForm: FormGroup = this.fb.group({
    title: ['', Validators.required],
    type: ['READING', Validators.required]
  });

  createdExamId: string | null = null;
  editExamId: string | null = null; // Track if we're editing
  isEditMode = false;
  pdfUrl: string | null = null;
  pdfFile: File | null = null; // Store the actual file

  questions: Question[] = [];
  selectedQuestionType: QuestionType = QuestionType.FILL_IN_BLANK;
  QuestionType = QuestionType; // Expose enum to template

  // Temporary field for question being created
  pendingField: any = null;
  showQuestionDialog = false;

  @ViewChild(PdfEditorComponent) pdfEditor!: PdfEditorComponent;

  ngOnInit() {
    // Check if we're in edit mode
    this.route.params.subscribe(params => {
      const examId = params['id'];
      if (examId) {
        this.isEditMode = true;
        this.editExamId = examId;
        this.loadExamData(examId);
      }
    });
  }

  loadExamData(examId: string) {
    this.examService.getExam(examId).subscribe({
      next: (exam: any) => {
        // Populate form
        this.examForm.patchValue({
          title: exam.title,
          type: exam.type
        });

        // Load PDF and questions from first section
        if (exam.sections && exam.sections.length > 0) {
          const section = exam.sections[0];
          this.pdfUrl = section.pdfUrl;

          // Convert backend questions to frontend format
          this.questions = section.questions.map((q: any) => {
            const coords = q.config?.pdfCoordinates || {};

            if (q.type === 'FILL_BLANK') {
              return {
                id: q.id,
                type: QuestionType.FILL_IN_BLANK,
                points: q.points,
                order: q.order,
                x: coords.x || 0,
                y: coords.y || 0,
                width: coords.width || 100,
                height: coords.height || 50,
                page: coords.page || 1,
                correctAnswer: q.config?.correctAnswer || '',
                caseSensitive: q.config?.caseSensitive || false
              } as FillInBlankQuestion;
            } else {
              return {
                id: q.id,
                type: QuestionType.MULTIPLE_CHOICE,
                points: q.points,
                order: q.order,
                x: coords.x || 0,
                y: coords.y || 0,
                width: coords.width || 100,
                height: coords.height || 50,
                page: coords.page || 1,
                questionText: q.prompt || '',
                options: q.config?.options || ['Option A', 'Option B', 'Option C', 'Option D'],
                correctAnswers: q.config?.correctAnswers || [],
                allowMultiple: q.config?.allowMultiple || false
              } as MultipleChoiceQuestion;
            }
          });
        }
      },
      error: (err: any) => {
        console.error('Error loading exam:', err);
        alert('Failed to load exam data.');
      }
    });
  }

  onPdfFieldCreated(field: any) {
    // Store field and show dialog to select question type
    this.pendingField = field;
    this.showQuestionDialog = true;
  }

  createQuestionFromField(type: QuestionType) {
    if (!this.pendingField) return;

    const baseProps = {
      id: crypto.randomUUID(),
      points: 1,
      order: this.questions.length + 1,
      x: this.pendingField.x,
      y: this.pendingField.y,
      width: this.pendingField.w,
      height: this.pendingField.h,
      page: this.pendingField.page
    };

    if (type === QuestionType.FILL_IN_BLANK) {
      this.questions.push({
        ...baseProps,
        type: QuestionType.FILL_IN_BLANK,
        correctAnswer: '',
        caseSensitive: false
      } as FillInBlankQuestion);
    } else if (type === QuestionType.MULTIPLE_CHOICE) {
      this.questions.push({
        ...baseProps,
        type: QuestionType.MULTIPLE_CHOICE,
        questionText: '',
        options: ['Option A', 'Option B', 'Option C', 'Option D'],
        correctAnswers: [],
        allowMultiple: false
      } as MultipleChoiceQuestion);
    }

    this.pendingField = null;
    this.showQuestionDialog = false;
  }

  cancelQuestionCreation() {
    this.pendingField = null;
    this.showQuestionDialog = false;
  }

  removeQuestion(index: number) {
    this.questions.splice(index, 1);
  }

  getQuestionTypeLabel(type: QuestionType): string {
    const labels = {
      [QuestionType.FILL_IN_BLANK]: 'Fill-in Blank',
      [QuestionType.MULTIPLE_CHOICE]: 'Multiple Choice'
    };
    return labels[type];
  }

  // Helper for template
  String = String;

  scrollToQuestion(question: Question) {
    console.log('scrollToQuestion called with:', question);
    if (this.pdfEditor) {
      console.log('pdfEditor exists, calling scrollToPosition');
      this.pdfEditor.scrollToPosition(question.x, question.y, question.page);
    } else {
      console.error('pdfEditor not found!');
    }
  }

  saveExam() {
    if (this.examForm.invalid || this.questions.length === 0) {
      alert('Please fill in exam details and add at least one question.');
      return;
    }

    // In edit mode, PDF upload is optional (only if user selected a new file)
    if (!this.isEditMode && !this.pdfFile) {
      alert('Please upload a PDF file.');
      return;
    }

    // If new PDF file is selected, upload it first
    if (this.pdfFile) {
      const formData = new FormData();
      formData.append('file', this.pdfFile);

      this.http.post<{ url: string }>('http://localhost:3000/upload', formData).subscribe({
        next: (uploadResponse: { url: string }) => {
          this.pdfUrl = uploadResponse.url;
          this.saveOrUpdateExam();
        },
        error: (err: any) => {
          console.error('Error uploading PDF:', err);
          alert('Failed to upload PDF. Please try again.');
        }
      });
    } else {
      // No new PDF, just save/update with existing pdfUrl
      this.saveOrUpdateExam();
    }
  }

  saveOrUpdateExam() {
    const examData = {
      ...this.examForm.value,
      questions: this.questions,
      pdfUrl: this.pdfUrl
    };

    console.log('saveOrUpdateExam called');
    console.log('isEditMode:', this.isEditMode);
    console.log('editExamId:', this.editExamId);
    console.log('examData:', examData);

    if (this.isEditMode && this.editExamId) {
      // Update existing exam
      console.log('Calling updateExam with ID:', this.editExamId);
      this.examService.updateExam(this.editExamId, examData).subscribe({
        next: (exam: any) => {
          alert('Exam updated successfully!');
          console.log('Exam updated:', exam);
        },
        error: (err: any) => {
          console.error('Error updating exam:', err);
          alert('Failed to update exam. Please try again.');
        }
      });
    } else {
      // Create new exam
      console.log('Calling createExam');
      this.examService.createExam(examData).subscribe({
        next: (exam: any) => {
          this.createdExamId = exam.id;
          alert('Exam saved successfully!');
          console.log('Exam created:', exam);
        },
        error: (err: any) => {
          console.error('Error saving exam:', err);
          alert('Failed to save exam. Please try again.');
        }
      });
    }
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file && file.type === 'application/pdf') {
      this.pdfFile = file; // Store the file
      const fileUrl = URL.createObjectURL(file);
      this.pdfUrl = fileUrl; // For preview only
    } else {
      alert('Please select a valid PDF file');
    }
  }

  onPdfUploaded(url: string) {
    this.pdfUrl = url;
  }
}
