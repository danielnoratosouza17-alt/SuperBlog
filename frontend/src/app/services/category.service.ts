import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  parent_id?: string;
  post_count: number;
  created_at: string;
}

@Injectable({
  providedIn: 'root'
})
export class CategoryService {
  private apiUrl = `${environment.apiUrl}/categories`;

  constructor(private http: HttpClient) {}

  getCategories(): Observable<Category[]> {
    return this.http.get<{ data: Category[] }>(this.apiUrl)
      .pipe(map(response => response.data));
  }

  getCategory(slug: string): Observable<Category> {
    return this.http.get<{ data: Category }>(`${this.apiUrl}/${slug}`)
      .pipe(map(response => response.data));
  }
}
