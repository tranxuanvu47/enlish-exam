import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class SubmissionService {
    private http = inject(HttpClient);
    private apiUrl = 'http://localhost:3000/submissions';

    startExam(examId: string): Observable<any> {
        return this.http.post(`${this.apiUrl}/start/${examId}`, {});
    }

    submitAnswer(submissionId: string, payload: { questionId?: string, pdfFieldId?: string, value: any }): Observable<any> {
        return this.http.post(`${this.apiUrl}/${submissionId}/answer`, payload);
    }

    finishExam(submissionId: string): Observable<any> {
        return this.http.post(`${this.apiUrl}/${submissionId}/submit`, {});
    }
}
