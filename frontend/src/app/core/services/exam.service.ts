import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Exam {
  id: string;
  title: string;
  type: 'READING' | 'LISTENING' | 'SPEAKING' | 'MIXED';
  status: 'DRAFT' | 'PUBLISHED';
  createdAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class ExamService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000/exams';

  getExams(): Observable<Exam[]> {
    return this.http.get<Exam[]>(this.apiUrl);
  }

  createExam(exam: Partial<Exam>): Observable<Exam> {
    return this.http.post<Exam>(this.apiUrl, exam);
  }

  getExam(id: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`);
  }

  createSection(examId: string, section: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/${examId}/sections`, section);
  }

  createQuestion(sectionId: string, question: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/sections/${sectionId}/questions`, question);
  }

  updateExam(id: string, exam: Partial<Exam>): Observable<Exam> {
    return this.http.patch<Exam>(`${this.apiUrl}/${id}`, exam);
  }

  deleteExam(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
