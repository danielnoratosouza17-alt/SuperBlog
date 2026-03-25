import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface Comment {
  id: string;
  post_id: string;
  author_id: string;
  content: string;
  parent_id?: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface CreateCommentRequest {
  post_id: string;
  content: string;
  parent_id?: string;
}

export interface CommentListResponse {
  data: Comment[];
  meta: {
    current_page: number;
    per_page: number;
    total: number;
    total_pages: number;
    has_next_page: boolean;
    has_previous_page: boolean;
  };
}

@Injectable({
  providedIn: 'root'
})
export class CommentService {
  private apiUrl = `${environment.apiUrl}/comments`;

  constructor(private http: HttpClient) {}

  getCommentsByPost(postId: string, page: number = 1, limit: number = 20): Observable<CommentListResponse> {
    return this.http.get<CommentListResponse>(
      `${environment.apiUrl}/posts/${postId}/comments`,
      { params: { page: page.toString(), limit: limit.toString() } }
    );
  }

  createComment(comment: CreateCommentRequest): Observable<Comment> {
    return this.http.post<{ data: Comment }>(this.apiUrl, comment)
      .pipe(map(response => response.data));
  }

  updateComment(id: string, content: string): Observable<Comment> {
    return this.http.patch<{ data: Comment }>(`${this.apiUrl}/${id}`, { content })
      .pipe(map(response => response.data));
  }

  deleteComment(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
