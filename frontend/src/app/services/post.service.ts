import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface Post {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  status: 'draft' | 'published' | 'archived';
  author_id: string;
  category_id: string;
  tags: string[];
  featured_image?: string;
  meta_title?: string;
  meta_description?: string;
  published_at?: string;
  created_at: string;
  updated_at: string;
  views: number;
  reading_time: number;
}

export interface CreatePostRequest {
  title: string;
  content: string;
  excerpt?: string;
  status: 'draft' | 'published' | 'archived';
  category_id: string;
  tags?: string[];
  featured_image?: string;
  meta_title?: string;
  meta_description?: string;
}

export interface UpdatePostRequest {
  title?: string;
  content?: string;
  excerpt?: string;
  status?: 'draft' | 'published' | 'archived';
  category_id?: string;
  tags?: string[];
  featured_image?: string;
  meta_title?: string;
  meta_description?: string;
}

export interface PostListResponse {
  data: Post[];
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
export class PostService {
  private apiUrl = `${environment.apiUrl}/posts`;

  constructor(private http: HttpClient) {}

  getPosts(page: number = 1, limit: number = 10, filters?: any): Observable<PostListResponse> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('limit', limit.toString());

    if (filters) {
      if (filters.status) params = params.set('status', filters.status);
      if (filters.category) params = params.set('category', filters.category);
      if (filters.author) params = params.set('author', filters.author);
      if (filters.search) params = params.set('search', filters.search);
      if (filters.sort) params = params.set('sort', filters.sort);
    }

    return this.http.get<PostListResponse>(this.apiUrl, { params });
  }

  getPost(id: string): Observable<Post> {
    return this.http.get<{ data: Post }>(`${this.apiUrl}/${id}`)
      .pipe(map(response => response.data));
  }

  createPost(post: CreatePostRequest): Observable<Post> {
    return this.http.post<{ data: Post }>(this.apiUrl, post)
      .pipe(map(response => response.data));
  }

  updatePost(id: string, post: UpdatePostRequest): Observable<Post> {
    return this.http.patch<{ data: Post }>(`${this.apiUrl}/${id}`, post)
      .pipe(map(response => response.data));
  }

  deletePost(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  getPostsByCategory(slug: string, page: number = 1, limit: number = 10): Observable<PostListResponse> {
    return this.http.get<PostListResponse>(
      `${environment.apiUrl}/categories/${slug}/posts`,
      { params: { page: page.toString(), limit: limit.toString() } }
    );
  }

  getPostsByUser(userId: string, page: number = 1, limit: number = 10): Observable<PostListResponse> {
    return this.http.get<PostListResponse>(
      `${environment.apiUrl}/users/${userId}/posts`,
      { params: { page: page.toString(), limit: limit.toString() } }
    );
  }
}
